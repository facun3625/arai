"use client";

import { useState, useEffect } from "react";

import { useAuthStore } from "@/store/useAuthStore";
import { Plus, Trash2, Edit2, CheckCircle2, XCircle, Save, Percent, DollarSign, Tag, Monitor, Image as ImageIcon, Loader2, Coins, Gift, Settings2, Sparkles, Truck, Instagram, Facebook, Twitter, Mail, Send, ExternalLink, Users, Megaphone } from "lucide-react";
import { TikTokIcon } from "@/components/icons/TikTokIcon";

export default function MarketingPage() {
    const [activeTab, setActiveTab] = useState<"settings" | "coupons" | "popups" | "points" | "user-coupons" | "email-marketing">("settings");
    const [searchQuery, setSearchQuery] = useState("");
    const { user } = useAuthStore();

    // Configuración Global
    const [settings, setSettings] = useState({
        freeShippingThreshold: 0,
        freeShippingEnabled: true,
        bankTransferDiscount: 15,
        pointsEnabled: false,
        pointsRatio: 0.01,
        maintenanceMode: false,
        maintenanceTitle: "",
        maintenanceMessage: "",
        maintenanceLinkLabel: "",
        maintenanceLinkUrl: "",
        announcementBarEnabled: false,
        announcementBarMessages: [""] as string[]
    });
    const [isSavingSettings, setIsSavingSettings] = useState(false);

    // Toast Notification State
    const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

    const showToast = (message: string, type: "success" | "error" = "success") => {
        setToast({ message, type });
        setTimeout(() => setToast(null), 3500);
    };

    // Cupones
    const [coupons, setCoupons] = useState<any[]>([]);
    const [isLoadingCoupons, setIsLoadingCoupons] = useState(true);
    const [isSubmittingCoupon, setIsSubmittingCoupon] = useState(false);

    const [couponForm, setCouponForm] = useState({
        code: "",
        discountType: "PERCENTAGE",
        discountValue: "",
        minPurchaseAmount: "",
        isActive: true,
        expiresAt: "",
        usageLimit: "",
        usageLimitPerUser: ""
    });

    // Pop-ups
    const [popups, setPopups] = useState<any[]>([]);
    const [editingPopups, setEditingPopups] = useState<Record<string, any>>({});
    const [isLoadingPopups, setIsLoadingPopups] = useState(false);
    const [isSavingPopup, setIsSavingPopup] = useState<string | null>(null);
    const [lastSavedPopup, setLastSavedPopup] = useState<string | null>(null);

    // Puntos y Recompensas
    const [rewards, setRewards] = useState<any[]>([]);
    const [isLoadingRewards, setIsLoadingRewards] = useState(false);
    const [isSavingReward, setIsSavingReward] = useState(false);
    const [rewardForm, setRewardForm] = useState({
        id: "",
        title: "",
        pointsRequired: "",
        discountValue: "",
        discountType: "FIXED",
        isActive: true
    });

    // Estado para confirmación de eliminación en línea
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

    // Email Marketing
    const [subscribersCount, setSubscribersCount] = useState(0);
    const [isSendingEmail, setIsSendingEmail] = useState(false);
    const [audienceStats, setAudienceStats] = useState<any>({});
    const [emailForm, setEmailForm] = useState({
        subject: "",
        content: "",
        buttonText: "",
        buttonUrl: "",
        audience: "ALL"
    });
    const [campaigns, setCampaigns] = useState<any[]>([]);
    const [isLoadingCampaigns, setIsLoadingCampaigns] = useState(false);
    
    // Confirmation Modal State
    const [showConfirmModal, setShowConfirmModal] = useState(false);

    useEffect(() => {
        fetchSettings();
        fetchCoupons();
        fetchPopups();
        fetchRewards();
        fetchAudienceStats();
        fetchCampaigns();
    }, []);

    const fetchCampaigns = async () => {
        setIsLoadingCampaigns(true);
        try {
            const res = await fetch(`/api/admin/marketing/campaigns?adminId=${user?.id}`);
            const data = await res.json();
            if (data.campaigns) {
                setCampaigns(data.campaigns);
            }
        } catch (error) {
            console.error("Error fetching campaigns:", error);
        } finally {
            setIsLoadingCampaigns(false);
        }
    };

    const fetchAudienceStats = async () => {
        try {
            const res = await fetch(`/api/admin/marketing/audience-stats?adminId=${user?.id}`);
            const data = await res.json();
            if (data.stats) {
                setAudienceStats(data.stats);
                setSubscribersCount(data.stats.ALL || 0);
            }
        } catch (error) {
            console.error("Error fetching audience stats:", error);
        }
    };

    const fetchSettings = async () => {
        try {
            const res = await fetch("/api/settings");
            const data = await res.json();
            if (data && !data.error) {
                let announcementBarMessages: string[] = [];
                if (typeof data.announcementBarMessages === "string" && data.announcementBarMessages.trim()) {
                    try {
                        const parsed = JSON.parse(data.announcementBarMessages);
                        if (Array.isArray(parsed)) announcementBarMessages = parsed;
                    } catch {
                        // ignore malformed JSON
                    }
                }

                setSettings({
                    freeShippingThreshold: data.freeShippingThreshold || 0,
                    freeShippingEnabled: data.freeShippingEnabled !== false,
                    bankTransferDiscount: data.bankTransferDiscount || 15,
                    pointsEnabled: data.pointsEnabled || false,
                    pointsRatio: data.pointsRatio || 0.01,
                    maintenanceMode: data.maintenanceMode || false,
                    maintenanceTitle: data.maintenanceTitle || "",
                    maintenanceMessage: data.maintenanceMessage || "",
                    maintenanceLinkLabel: data.maintenanceLinkLabel || "",
                    maintenanceLinkUrl: data.maintenanceLinkUrl || "",
                    announcementBarEnabled: data.announcementBarEnabled || false,
                    announcementBarMessages: announcementBarMessages.length > 0 ? announcementBarMessages : [""]
                });
            }
        } catch (error) {
            console.error("Error fetching settings:", error);
        }
    };

    const fetchCoupons = async () => {
        try {
            const res = await fetch("/api/coupons");
            const data = await res.json();
            if (Array.isArray(data)) {
                setCoupons(data);
            }
        } catch (error) {
            console.error("Error fetching coupons:", error);
        } finally {
            setIsLoadingCoupons(false);
        }
    };
    const fetchRewards = async () => {
        setIsLoadingRewards(true);
        try {
            const res = await fetch("/api/admin/rewards");
            const data = await res.json();
            if (Array.isArray(data)) {
                setRewards(data);
            }
        } catch (error) {
            console.error("Error fetching rewards:", error);
        } finally {
            setIsLoadingRewards(false);
        }
    };

    const handleSaveReward = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSavingReward(true);
        try {
            const res = await fetch("/api/admin/rewards", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...rewardForm, adminId: user?.id })
            });
            if (res.ok) {
                showToast(rewardForm.id ? "Recompensa actualizada ✨" : "Recompensa creada ✨", "success");
                setRewardForm({ id: "", title: "", pointsRequired: "", discountValue: "", discountType: "FIXED", isActive: true });
                fetchRewards();
            } else {
                showToast("Error al guardar recompensa", "error");
            }
        } catch (error) {
            showToast("Error de conexión", "error");
        } finally {
            setIsSavingReward(false);
        }
    };

    const handleDeleteReward = async (id: string) => {
        try {
            const res = await fetch(`/api/admin/rewards?id=${id}&adminId=${user?.id}`, { method: "DELETE" });
            if (res.ok) {
                showToast("Recompensa eliminada 🗑️", "success");
                fetchRewards();
            }
        } catch (error) {
            showToast("Error al eliminar", "error");
        } finally {
            setConfirmDeleteId(null);
        }
    };

    const fetchPopups = async () => {
        setIsLoadingPopups(true);
        try {
            const res = await fetch("/api/admin/popups");
            const data = await res.json();
            if (Array.isArray(data)) {
                setPopups(data);
                // Reset editing state after fetch
                setEditingPopups({});
            }
        } catch (error) {
            console.error("Error fetching popups:", error);
        } finally {
            setIsLoadingPopups(false);
        }
    };

    const handleLocalPopupUpdate = (location: string, updates: Partial<any>) => {
        const currentPopup = popups.find(p => p.location === location) || { location, type: "IMAGE", imageUrl: "", title: "", description: "", isActive: false, displayFrequency: "SESSION" };
        const baseEditing = editingPopups[location] || currentPopup;
        
        setEditingPopups({
            ...editingPopups,
            [location]: { ...baseEditing, ...updates }
        });
        
        // Remove "success" state when user starts editing again
        if (lastSavedPopup === location) setLastSavedPopup(null);
    };

    const handleSavePopup = async (location: string) => {
        const popupToSave = editingPopups[location];
        if (!popupToSave) return;

        setIsSavingPopup(location);
        try {
            const res = await fetch("/api/admin/popups", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    adminId: user?.id,
                    ...popupToSave
                })
            });

            if (res.ok) {
                setLastSavedPopup(location);
                // Clear the success message after 3 seconds
                setTimeout(() => setLastSavedPopup(null), 3000);
                
                await fetchPopups();
            } else {
                const errorData = await res.json();
                showToast(errorData.error || "Error al guardar pop-up", "error");
            }
        } catch (error) {
            showToast("Error de conexión", "error");
        } finally {
            setIsSavingPopup(null);
        }
    };

    const handleSaveSettings = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSavingSettings(true);
        try {
            const res = await fetch("/api/settings", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(settings)
            });
            if (res.ok) {
                showToast("Configuración guardada súper rápido 🚀", "success");
                window.dispatchEvent(new Event("settings-updated"));
            } else {
                showToast("Hubo un error al guardar", "error");
            }
        } catch (error) {
            showToast("Error de conexión", "error");
        } finally {
            setIsSavingSettings(false);
        }
    };

    const handleCreateCoupon = async (e: React.FormEvent) => {
        e.preventDefault();
        const isFreeShipping = couponForm.discountType === "FREE_SHIPPING";
        if (!couponForm.code || (!isFreeShipping && !couponForm.discountValue)) return;

        setIsSubmittingCoupon(true);
        try {
            const res = await fetch("/api/coupons", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...couponForm, discountValue: isFreeShipping ? "0" : couponForm.discountValue })
            });
            const data = await res.json();

            if (res.ok) {
                setCouponForm({ code: "", discountType: "PERCENTAGE", discountValue: "", minPurchaseAmount: "", isActive: true, expiresAt: "", usageLimit: "", usageLimitPerUser: "" });
                showToast("¡Cupón mágico creado! ✨", "success");
                fetchCoupons();
            } else {
                showToast(data.error || "No pudimos crear el cupón", "error");
            }
        } catch (error) {
            showToast("Error de conexión al crear cupón", "error");
        } finally {
            setIsSubmittingCoupon(false);
        }
    };

    const handleToggleCoupon = async (id: string, currentStatus: boolean) => {
        try {
            const res = await fetch(`/api/coupons/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ isActive: !currentStatus })
            });
            if (res.ok) {
                showToast(currentStatus ? "Cupón desactivado 😴" : "Cupón activado ⚡️", "success");
                fetchCoupons();
            }
        } catch (error) {
            console.error("Error toggling coupon:", error);
            showToast("Error al cambiar estado", "error");
        }
    };

    const handleDeleteClick = (id: string) => {
        setConfirmDeleteId(id);
    };

    const confirmDeleteCoupon = async (id: string) => {
        try {
            const res = await fetch(`/api/coupons/${id}`, { method: "DELETE" });
            if (res.ok) {
                showToast("Cupón eliminado 🗑️", "success");
                fetchCoupons();
            }
        } catch (error) {
            console.error("Error deleting coupon:", error);
            showToast("No pudimos eliminarlo", "error");
        } finally {
            setConfirmDeleteId(null);
        }
    };

    const handleSendEmail = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!emailForm.subject || !emailForm.content) {
            showToast("Asunto y contenido son obligatorios", "error");
            return;
        }

        setShowConfirmModal(true);
    };

    const confirmAndSendEmail = async () => {
        setShowConfirmModal(false);
        setIsSendingEmail(true);
        try {
            const res = await fetch("/api/admin/marketing/send-mass-email", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...emailForm,
                    adminId: user?.id
                })
            });

            const data = await res.json();
            if (res.ok) {
                showToast(`¡Campaña enviada con éxito! 🚀`, "success");
                setEmailForm({ subject: "", content: "", buttonText: "", buttonUrl: "", audience: "ALL", customEmailsRaw: "", customEmails: [] } as any);
                fetchCampaigns();
            } else {
                showToast(data.error || "Error al enviar el correo", "error");
            }
        } catch (error) {
            showToast("Error de conexión al enviar correo", "error");
        } finally {
            setIsSendingEmail(false);
        }
    };

    return (
        <>
            <div className="space-y-8 animate-in fade-in duration-700">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div className="flex flex-col gap-1">
                        <h1 className="text-2xl font-light text-slate-900 font-montserrat tracking-tight">marketing & configs</h1>
                        <p className="text-slate-600 text-[11px] uppercase tracking-widest">envío gratis, cupones y pop-ups</p>
                    </div>
                </div>

                {/* TABS */}
                <div className="flex items-center gap-4 border-b border-slate-200 pb-4">
                    <button
                        onClick={() => setActiveTab("settings")}
                        className={`text-[12px] font-medium tracking-wide pb-2 px-1 border-b-2 transition-all ${activeTab === 'settings' ? 'text-primary border-primary' : 'text-slate-600 border-transparent hover:text-slate-600'}`}
                    >
                        Configuración Global
                    </button>
                    <button
                        onClick={() => setActiveTab("popups")}
                        className={`text-[12px] font-medium tracking-wide pb-2 px-1 border-b-2 transition-all ${activeTab === 'popups' ? 'text-primary border-primary' : 'text-slate-600 border-transparent hover:text-slate-600'}`}
                    >
                        Pop-ups Publicitarios
                    </button>
                    <button
                        onClick={() => setActiveTab("points")}
                        className={`text-[12px] font-medium tracking-wide pb-2 px-1 border-b-2 transition-all ${activeTab === 'points' ? 'text-primary border-primary' : 'text-slate-600 border-transparent hover:text-slate-600'}`}
                    >
                        Sistema de Puntos
                    </button>
                    <button
                        onClick={() => setActiveTab("coupons")}
                        className={`text-[12px] font-medium tracking-wide pb-2 px-1 border-b-2 transition-all ${activeTab === 'coupons' ? 'text-primary border-primary' : 'text-slate-600 border-transparent hover:text-slate-600'}`}
                    >
                        Cupones de Descuento
                    </button>
                    <button
                        onClick={() => setActiveTab("user-coupons")}
                        className={`text-[12px] font-medium tracking-wide pb-2 px-1 border-b-2 transition-all ${activeTab === 'user-coupons' ? 'text-primary border-primary' : 'text-slate-600 border-transparent hover:text-slate-600'}`}
                    >
                        Canjes de Usuarios
                    </button>
                    <button
                        onClick={() => setActiveTab("email-marketing")}
                        className={`text-[12px] font-medium tracking-wide pb-2 px-1 border-b-2 transition-all ${activeTab === 'email-marketing' ? 'text-primary border-primary' : 'text-slate-600 border-transparent hover:text-slate-600'}`}
                    >
                        Email Marketing
                    </button>
                </div>

                {/* TAB 1: SETTINGS */}
                {activeTab === "settings" && (
                    <div className="w-full bg-white border border-slate-200 rounded-3xl p-8">
                        <form onSubmit={handleSaveSettings} className="space-y-8">

                            <div className="space-y-4">
                                <div className="flex items-center justify-between gap-4">
                                    <div>
                                        <h2 className="text-slate-900 text-lg font-medium tracking-tight mb-1 flex items-center gap-2">
                                            <Truck className="h-5 w-5 text-primary" /> Umbral de Envío Gratis
                                        </h2>
                                        <p className="text-[12px] text-slate-600">Si el subtotal del cliente supera este monto, el envío se vuelve gratuito.</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setSettings({ ...settings, freeShippingEnabled: !settings.freeShippingEnabled })}
                                        className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${settings.freeShippingEnabled ? "bg-primary" : "bg-slate-300"}`}
                                    >
                                        <span className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${settings.freeShippingEnabled ? "translate-x-5" : "translate-x-0"}`} />
                                    </button>
                                </div>
                                <div className={`relative transition-opacity ${!settings.freeShippingEnabled ? "opacity-40 pointer-events-none" : ""}`}>
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600">$</span>
                                    <input
                                        type="number"
                                        disabled={!settings.freeShippingEnabled}
                                        value={settings.freeShippingThreshold}
                                        onChange={(e) => setSettings({ ...settings, freeShippingThreshold: Number(e.target.value) })}
                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-4 py-4 text-[14px] text-slate-900 focus:outline-none focus:border-primary transition-colors font-mono"
                                    />
                                </div>
                            </div>

                            <hr className="border-slate-200" />

                            <div className="space-y-4">
                                <div className="flex items-center justify-between gap-4">
                                    <div>
                                        <h2 className="text-slate-900 text-lg font-medium tracking-tight mb-1 flex items-center gap-2">
                                            <Megaphone className="h-5 w-5 text-primary" /> Barra de Anuncios
                                        </h2>
                                        <p className="text-[12px] text-slate-600">Mensajes rotativos arriba de todo, en todas las páginas del sitio.</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setSettings({ ...settings, announcementBarEnabled: !settings.announcementBarEnabled })}
                                        className={`relative w-12 h-7 rounded-full transition-colors shrink-0 ${settings.announcementBarEnabled ? "bg-primary" : "bg-slate-300"}`}
                                    >
                                        <span className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${settings.announcementBarEnabled ? "translate-x-5" : "translate-x-0"}`} />
                                    </button>
                                </div>
                                <div className={`space-y-3 transition-opacity ${!settings.announcementBarEnabled ? "opacity-40 pointer-events-none" : ""}`}>
                                    {settings.announcementBarMessages.map((msg, idx) => (
                                        <div key={idx} className="flex items-center gap-2">
                                            <input
                                                type="text"
                                                value={msg}
                                                onChange={(e) => {
                                                    const next = [...settings.announcementBarMessages];
                                                    next[idx] = e.target.value;
                                                    setSettings({ ...settings, announcementBarMessages: next });
                                                }}
                                                placeholder={`Mensaje ${idx + 1} (ej: Envío gratis desde $X a todo el país 🚚)`}
                                                className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[13px] text-slate-900 focus:outline-none focus:border-primary transition-colors"
                                            />
                                            {settings.announcementBarMessages.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const next = settings.announcementBarMessages.filter((_, i) => i !== idx);
                                                        setSettings({ ...settings, announcementBarMessages: next });
                                                    }}
                                                    className="p-3 text-red-700/60 hover:text-red-700 hover:bg-red-500/5 rounded-xl transition-colors"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            )}
                                        </div>
                                    ))}
                                    <button
                                        type="button"
                                        onClick={() => setSettings({ ...settings, announcementBarMessages: [...settings.announcementBarMessages, ""] })}
                                        className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-primary hover:text-primary-dark transition-colors"
                                    >
                                        <Plus className="h-3.5 w-3.5" /> Agregar mensaje
                                    </button>
                                </div>
                            </div>

                            <hr className="border-slate-200" />

                            <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h2 className="text-slate-900 text-lg font-medium tracking-tight mb-1 flex items-center gap-2">
                                            <Monitor className="h-5 w-5 text-red-500" /> Modo Mantenimiento
                                        </h2>
                                        <p className="text-[12px] text-slate-600 italic">Bloquea el acceso al sitio para todos excepto administradores. Mientras esté activo, solo los administradores pueden iniciar sesión.</p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setSettings({ ...settings, maintenanceMode: !settings.maintenanceMode })}
                                        className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase tracking-widest transition-all ${settings.maintenanceMode 
                                            ? 'bg-red-500/20 text-red-500 border border-red-500/30' 
                                            : 'bg-slate-50 text-slate-600 border border-slate-200 hover:border-slate-200'}`}
                                    >
                                        {settings.maintenanceMode ? 'ACTIVO (SITIO CERRADO)' : 'DESACTIVADO (SITIO PÚBLICO)'}
                                    </button>
                                </div>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-600 mb-2">Título</label>
                                        <input
                                            type="text"
                                            value={settings.maintenanceTitle}
                                            onChange={(e) => setSettings({ ...settings, maintenanceTitle: e.target.value })}
                                            placeholder="Estamos renovando tu experiencia Araí"
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[13px] text-slate-900 focus:outline-none focus:border-primary transition-colors"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-600 mb-2">Texto</label>
                                        <textarea
                                            rows={3}
                                            value={settings.maintenanceMessage}
                                            onChange={(e) => setSettings({ ...settings, maintenanceMessage: e.target.value })}
                                            placeholder="Estamos realizando mejoras técnicas en nuestra tienda online para ofrecerte lo mejor. Volveremos muy pronto."
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[13px] text-slate-900 focus:outline-none focus:border-primary transition-colors"
                                        />
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-600 mb-2">Texto del botón</label>
                                            <input
                                                type="text"
                                                value={settings.maintenanceLinkLabel}
                                                onChange={(e) => setSettings({ ...settings, maintenanceLinkLabel: e.target.value })}
                                                placeholder="Ir al sitio"
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[13px] text-slate-900 focus:outline-none focus:border-primary transition-colors"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[11px] font-bold uppercase tracking-widest text-slate-600 mb-2">Link del botón</label>
                                            <input
                                                type="text"
                                                inputMode="url"
                                                value={settings.maintenanceLinkUrl}
                                                onChange={(e) => setSettings({ ...settings, maintenanceLinkUrl: e.target.value })}
                                                placeholder="https://yerbamatearai.com.ar"
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[13px] text-slate-900 focus:outline-none focus:border-primary transition-colors"
                                            />
                                        </div>
                                    </div>
                                    <p className="text-[11px] text-slate-500 italic">Si dejás el título o el texto vacíos se muestra el mensaje por defecto. El botón solo aparece si cargás un link.</p>
                                </div>
                                {settings.maintenanceMode && (
                                    <div className="p-4 bg-red-500/5 border border-red-500/10 rounded-2xl animate-in fade-in slide-in-from-top-2 duration-300">
                                        <p className="text-[11px] text-red-700 leading-relaxed italic">
                                            ⚠️ <strong>Atención:</strong> El sitio mostrará un cartel de "En Mantenimiento" a todos los visitantes. 
                                            Como administrador, tu acceso sigue habilitado para que puedas realizar pruebas.
                                        </p>
                                    </div>
                                )}
                            </div>

                            <button
                                type="submit"
                                disabled={isSavingSettings}
                                className="w-full bg-primary hover:bg-primary-dark text-white py-4 rounded-xl text-[13px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-2 shadow-lg hover:-translate-y-0.5"
                            >
                                {isSavingSettings ? <Save className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                Guardar Configuraciones
                            </button>
                        </form>
                    </div>
                )}

                {/* TAB: EMAIL MARKETING */}
                {activeTab === "email-marketing" && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 w-full">
                        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                            <div className="bg-primary/5 border border-primary/20 rounded-3xl p-6 flex items-center gap-6">
                                <div className="h-14 w-14 rounded-2xl bg-primary/20 flex items-center justify-center">
                                    <Users className="h-7 w-7 text-primary" />
                                </div>
                                <div>
                                    <h2 className="text-slate-900 text-lg font-medium tracking-tight">Audiencia Alcanzada</h2>
                                    <p className="text-2xl font-bold text-primary">
                                        {emailForm.audience === 'CUSTOM_LIST'
                                            ? ((emailForm as any).customEmails || []).length
                                            : (audienceStats[emailForm.audience] || 0)}
                                        <span className="text-[10px] text-slate-600 uppercase font-light tracking-widest ml-2">
                                            {emailForm.audience === 'ALL' && 'Total de Reach'}
                                            {emailForm.audience === 'ABANDONED_CART' && 'Carritos Abandonados'}
                                            {emailForm.audience === 'CUSTOMERS' && 'Clientes que Compraron'}
                                            {emailForm.audience === 'REGISTERED' && 'Usuarios Registrados'}
                                            {emailForm.audience === 'CUSTOM_LIST' && 'Correos Manuales'}
                                        </span>
                                    </p>
                                </div>
                            </div>

                            <div className="bg-white border border-slate-200 rounded-3xl p-8 space-y-6">
                                <div className="flex items-center gap-3 mb-2">
                                    <Mail className="h-5 w-5 text-primary" />
                                    <h2 className="text-slate-900 font-medium tracking-tight">Redactar Nueva Campaña</h2>
                                </div>

                                <form onSubmit={handleSendEmail} className="space-y-6">
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] uppercase tracking-widest text-slate-600 ml-1">Seleccionar Audiencia</label>
                                        <div className="grid grid-cols-2 gap-3">
                                            {[
                                                { id: 'ALL', label: 'Todos', info: 'Susc. + Clientes' },
                                                { id: 'ABANDONED_CART', label: 'Carritos Abr.', info: 'Emails capturados' },
                                                { id: 'CUSTOMERS', label: 'Compradores', info: 'Tienen pedidos' },
                                                { id: 'REGISTERED', label: 'Registrados', info: 'Todos los usuarios' },
                                                { id: 'CUSTOM_LIST', label: 'Lista Manual', info: 'Pegar correos' }
                                            ].map((group) => (
                                                <button
                                                    key={group.id}
                                                    type="button"
                                                    onClick={() => setEmailForm({ ...emailForm, audience: group.id })}
                                                    className={`p-3 rounded-xl border text-left transition-all ${emailForm.audience === group.id
                                                        ? 'bg-primary/20 border-primary text-primary'
                                                        : 'bg-slate-50 border-slate-200 text-slate-600 hover:border-slate-200'}`}
                                                >
                                                    <p className="text-[12px] font-bold">{group.label}</p>
                                                    <p className="text-[9px] uppercase tracking-wider opacity-60">
                                                        {group.id === 'CUSTOM_LIST'
                                                            ? 'Ingresa los mails'
                                                            : `${group.info} (${audienceStats[group.id] || 0})`}
                                                    </p>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {emailForm.audience === 'CUSTOM_LIST' && (
                                        <div className="space-y-1.5 animate-in fade-in slide-in-from-top-2 duration-300">
                                            <label className="text-[10px] uppercase tracking-widest text-slate-600 ml-1">Correos (uno por línea o separados por coma)</label>
                                            <textarea
                                                value={(emailForm as any).customEmailsRaw || ""}
                                                onChange={(e) => {
                                                    const raw = e.target.value;
                                                    const emails = raw.split(/[\n,]+/).map(em => em.trim()).filter(em => em.includes("@"));
                                                    setEmailForm({
                                                        ...emailForm,
                                                        ...({ customEmailsRaw: raw, customEmails: emails } as any)
                                                    });
                                                }}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[13px] text-slate-900 focus:outline-none focus:border-primary transition-colors min-h-[100px] font-mono"
                                                placeholder="mate@tienda.com&#10;yerba@tienda.com"
                                            />
                                            <p className="text-[10px] text-primary mt-1">
                                                Detectados: {((emailForm as any).customEmails || []).length} correos válidos.
                                            </p>
                                        </div>
                                    )}

                                    <div className="space-y-1.5">
                                        <label className="text-[10px] uppercase tracking-widest text-slate-600 ml-1">Asunto del Correo</label>
                                        <input
                                            type="text"
                                            value={emailForm.subject}
                                            onChange={(e) => setEmailForm({ ...emailForm, subject: e.target.value })}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[14px] text-slate-900 focus:outline-none focus:border-primary transition-colors"
                                            placeholder="Ej: ¡Nuevos ingresos de mates premium! 🧉"
                                            required
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-[10px] uppercase tracking-widest text-slate-600 ml-1">Cuerpo del Mensaje</label>
                                        <textarea
                                            value={emailForm.content}
                                            onChange={(e) => setEmailForm({ ...emailForm, content: e.target.value })}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[14px] text-slate-900 focus:outline-none focus:border-primary transition-colors min-h-[200px] resize-none"
                                            placeholder="Escribí el contenido de tu correo aquí..."
                                            required
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] uppercase tracking-widest text-slate-600 ml-1">Texto del Botón (Opcional)</label>
                                            <input
                                                type="text"
                                                value={emailForm.buttonText}
                                                onChange={(e) => setEmailForm({ ...emailForm, buttonText: e.target.value })}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[13px] text-slate-900 focus:outline-none focus:border-primary transition-colors"
                                                placeholder="Ver Tienda"
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] uppercase tracking-widest text-slate-600 ml-1">URL del Botón (Opcional)</label>
                                            <input
                                                type="text"
                                                value={emailForm.buttonUrl}
                                                onChange={(e) => setEmailForm({ ...emailForm, buttonUrl: e.target.value })}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[13px] text-slate-900 focus:outline-none focus:border-primary transition-colors"
                                                placeholder="https://arai-yerba.com/tienda"
                                            />
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={isSendingEmail || (emailForm.audience === 'CUSTOM_LIST' ? ((emailForm as any).customEmails || []).length === 0 : (audienceStats[emailForm.audience] || 0) === 0)}
                                        className="w-full bg-primary hover:bg-primary-dark disabled:bg-slate-50 disabled:text-slate-500 text-white py-4 rounded-xl text-[13px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-3 shadow-xl shadow-primary/10 hover:-translate-y-0.5"
                                    >
                                        {isSendingEmail ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
                                        {isSendingEmail ? 'Enviando...' : `Preparar Campaña para ${emailForm.audience === 'CUSTOM_LIST' ? ((emailForm as any).customEmails || []).length : (audienceStats[emailForm.audience] || 0)} personas`}
                                    </button>
                                </form>
                            </div>
                        </div>

                        {/* Vista Previa Simplificada */}
                        <div className="hidden lg:block space-y-4 animate-in fade-in slide-in-from-right-4 duration-700">
                            <label className="text-[10px] uppercase tracking-widest text-slate-600 ml-1">Vista Previa (Sugerida)</label>
                            <div className="bg-white rounded-3xl overflow-hidden shadow-2xl shadow-black/20 animate-in fade-in slide-in-from-right-4 duration-500">
                                <div className="bg-[#1a432e] py-8 flex flex-col items-center justify-center">
                                    <img
                                        src="/arai_logo.png"
                                        alt="Araí"
                                        className="h-12 w-auto"
                                    />
                                </div>
                                <div className="p-10 space-y-8 min-h-[400px]">
                                    <div className="space-y-4">
                                        <h3 className="text-[#1a1a1a] text-3xl font-bold text-center leading-tight">
                                            {emailForm.subject || "Tu Asunto Aquí"}
                                        </h3>
                                        <div className="w-12 h-1 bg-primary/20 mx-auto rounded-full" />
                                    </div>
                                    <div className="text-[#444444] text-[15px] leading-relaxed whitespace-pre-wrap text-center">
                                        {emailForm.content || "Escribí algo arriba para verlo reflejado acá..."}
                                    </div>

                                    {emailForm.buttonText && (
                                        <div className="flex justify-center pt-4">
                                            <div className="bg-white text-slate-900 px-8 py-4 rounded-xl text-[13px] font-bold uppercase tracking-widest shadow-lg">
                                                {emailForm.buttonText}
                                            </div>
                                        </div>
                                    )}

                                    <div className="pt-12 border-t border-gray-100 mt-auto">
                                        <p className="text-[#aaaaaa] text-[10px] text-center uppercase tracking-[0.2em]">
                                            Araí Yerba Mate · {new Date().getFullYear()}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Historial de Campañas */}
                        <div className="lg:col-span-2 space-y-6 mt-12">
                            <div className="flex items-center gap-3">
                                <Mail className="h-5 w-5 text-primary" />
                                <h2 className="text-slate-900 font-medium tracking-tight">Historial de Campañas</h2>
                            </div>

                            {isLoadingCampaigns ? (
                                <div className="flex items-center justify-center p-12 bg-white border border-slate-200 rounded-3xl">
                                    <Loader2 className="h-8 w-8 text-primary animate-spin" />
                                </div>
                            ) : campaigns.length === 0 ? (
                                <div className="p-12 text-center bg-white border border-slate-200 rounded-3xl">
                                    <p className="text-slate-600 text-[13px] italic">Todavía no enviaste ninguna campaña masiva.</p>
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                    {campaigns.map((camp) => (
                                        <div key={camp.id} className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 hover:border-slate-200 transition-colors">
                                            <div className="flex justify-between items-start">
                                                <div className="px-2 py-1 rounded bg-primary/10 text-primary text-[9px] font-bold uppercase tracking-widest">
                                                    {camp.audience === 'ALL' && 'Todos'}
                                                    {camp.audience === 'ABANDONED_CART' && 'Carritos Abr.'}
                                                    {camp.audience === 'CUSTOMERS' && 'Compradores'}
                                                    {camp.audience === 'REGISTERED' && 'Registrados'}
                                                    {camp.audience === 'CUSTOM_LIST' && 'Lista Manual'}
                                                </div>
                                                <span className="text-slate-500 text-[10px] font-mono">
                                                    {new Date(camp.createdAt).toLocaleDateString()}
                                                </span>
                                            </div>
                                            <div>
                                                <h3 className="text-slate-900 text-[14px] font-medium line-clamp-1">{camp.subject}</h3>
                                                <p className="text-slate-600 text-[11px] line-clamp-2 mt-1">{camp.content}</p>
                                            </div>
                                            <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <Users className="h-3.5 w-3.5 text-slate-600" />
                                                    <span className="text-slate-600 text-[11px] font-bold">{camp.sentCount} <span className="text-[9px] font-light">destinatarios</span></span>
                                                </div>
                                                <button 
                                                    onClick={() => setEmailForm({
                                                        subject: camp.subject,
                                                        content: camp.content,
                                                        buttonText: "",
                                                        buttonUrl: "",
                                                        audience: camp.audience
                                                    })}
                                                    className="text-[10px] text-primary hover:underline font-bold uppercase tracking-tight"
                                                >
                                                    Reutilizar
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === "points" && (
                    <div className="space-y-12">
                        {/* Configuración del Sistema */}
                        <div className="bg-white border border-slate-200 rounded-3xl p-8 w-full">
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                                        <Coins className="h-5 w-5 text-primary" />
                                    </div>
                                    <div>
                                        <h2 className="text-slate-900 font-medium tracking-tight">Configuración del Programa</h2>
                                        <p className="text-[11px] text-slate-600 uppercase tracking-widest">Estado y ratio de puntos</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => handleSaveSettings({ preventDefault: () => { } } as any).then(() => {
                                        setSettings(prev => ({ ...prev, pointsEnabled: !prev.pointsEnabled }));
                                        // Update in DB too
                                        fetch("/api/settings", {
                                            method: "POST",
                                            headers: { "Content-Type": "application/json" },
                                            body: JSON.stringify({ ...settings, pointsEnabled: !settings.pointsEnabled })
                                        }).then(() => fetchSettings());
                                    })}
                                    className={`px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all ${settings.pointsEnabled ? 'bg-primary/20 text-primary border border-primary/30' : 'bg-slate-50 text-slate-600 border border-slate-200'}`}
                                >
                                    {settings.pointsEnabled ? 'Sistema Activo' : 'Sistema Inactivo'}
                                </button>
                            </div>

                            <div className="space-y-6">
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-[12px] text-slate-600 font-medium mb-1 block">Ratio de puntos (Puntos por cada $1)</label>
                                        <p className="text-[11px] text-slate-500 mb-3">Ejemplo: 0.01 significa que el cliente recibe 1 punto por cada $100 gastados.</p>
                                        <div className="relative">
                                            <input
                                                type="number"
                                                step="0.001"
                                                value={settings.pointsRatio}
                                                onChange={(e) => setSettings({ ...settings, pointsRatio: Number(e.target.value) })}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-4 text-[14px] text-slate-900 focus:outline-none focus:border-primary transition-colors font-mono"
                                            />
                                        </div>
                                    </div>

                                    {settings.pointsRatio > 0 && (
                                        <div className="bg-primary/5 border border-primary/10 rounded-2xl p-4 animate-in fade-in slide-in-from-top-2 duration-300">
                                            <p className="text-[12px] text-primary/90 flex items-center gap-2">
                                                <Sparkles className="h-3.5 w-3.5" />
                                                <span>
                                                    Por cada <span className="font-bold">$1.000</span> gastados, el cliente recibirá <span className="font-bold underline decoration-2">{(1000 * settings.pointsRatio).toFixed(2).replace(/\.?0+$/, "")} puntos</span>.
                                                </span>
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <button
                                    onClick={handleSaveSettings}
                                    disabled={isSavingSettings}
                                    className="w-full py-4 bg-primary text-white rounded-xl text-[12px] font-bold uppercase tracking-widest transition-all hover:bg-primary-dark shadow-lg shadow-primary/10 flex items-center justify-center gap-3"
                                >
                                    {isSavingSettings ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                    Guardar Configuración de Puntos
                                </button>
                            </div>
                        </div>

                        {/* Gestión de Recompensas */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            <div className="lg:col-span-1">
                                <form onSubmit={handleSaveReward} className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4">
                                    <h2 className="text-[14px] text-slate-900 font-medium mb-4 flex items-center gap-2">
                                        <Gift className="h-4 w-4 text-primary" /> {rewardForm.id ? 'Editar Recompensa' : 'Nueva Recompensa'}
                                    </h2>

                                    <div className="space-y-1.5">
                                        <label className="text-[10px] uppercase tracking-widest text-slate-600 ml-1">Título (Ej: Cupón $1000 OFF)</label>
                                        <input
                                            type="text"
                                            value={rewardForm.title}
                                            onChange={(e) => setRewardForm({ ...rewardForm, title: e.target.value })}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[13px] text-slate-900 focus:outline-none focus:border-primary transition-colors"
                                            required
                                        />
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-[10px] uppercase tracking-widest text-slate-600 ml-1">Puntos Requeridos</label>
                                        <input
                                            type="number"
                                            value={rewardForm.pointsRequired}
                                            onChange={(e) => setRewardForm({ ...rewardForm, pointsRequired: e.target.value })}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[13px] text-slate-900 focus:outline-none focus:border-primary transition-colors"
                                            required
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] uppercase tracking-widest text-slate-600 ml-1">Tipo Descuento</label>
                                            <select
                                                value={rewardForm.discountType}
                                                onChange={(e) => setRewardForm({ ...rewardForm, discountType: e.target.value })}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[13px] text-slate-900 focus:outline-none focus:border-primary transition-colors appearance-none"
                                            >
                                                <option value="FIXED">Monto Fijo ($)</option>
                                                <option value="PERCENTAGE">Porcentaje (%)</option>
                                            </select>
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] uppercase tracking-widest text-slate-600 ml-1">Valor</label>
                                            <input
                                                type="number"
                                                value={rewardForm.discountValue}
                                                onChange={(e) => setRewardForm({ ...rewardForm, discountValue: e.target.value })}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[13px] text-slate-900 focus:outline-none focus:border-primary transition-colors"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="flex gap-2 mt-4">
                                        <button
                                            type="submit"
                                            disabled={isSavingReward}
                                            className="flex-1 bg-primary hover:bg-primary-dark text-white py-3 rounded-xl text-[12px] font-medium transition-all flex items-center justify-center gap-2"
                                        >
                                            {isSavingReward ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                                            {rewardForm.id ? 'Actualizar' : 'Crear'}
                                        </button>
                                        {rewardForm.id && (
                                            <button
                                                type="button"
                                                onClick={() => setRewardForm({ id: "", title: "", pointsRequired: "", discountValue: "", discountType: "FIXED", isActive: true })}
                                                className="px-4 bg-slate-50 hover:bg-slate-50 text-slate-600 rounded-xl text-[12px] transition-all"
                                            >
                                                Cancelar
                                            </button>
                                        )}
                                    </div>
                                </form>
                            </div>

                            <div className="lg:col-span-2">
                                <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden">
                                    <table className="w-full text-left border-collapse">
                                        <thead>
                                            <tr className="border-b border-slate-200 bg-slate-50">
                                                <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-slate-600 font-medium">Recompensa</th>
                                                <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-slate-600 font-medium text-center">Puntos</th>
                                                <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-slate-600 font-medium">Beneficio</th>
                                                <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-slate-600 font-medium text-right">Acciones</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-200">
                                            {isLoadingRewards ? (
                                                <tr>
                                                    <td colSpan={4} className="px-6 py-12 text-center text-slate-500 text-[11px] uppercase tracking-widest">Cargando recompensas...</td>
                                                </tr>
                                            ) : rewards.length === 0 ? (
                                                <tr>
                                                    <td colSpan={4} className="px-6 py-12 text-center text-slate-500 text-[11px] uppercase tracking-widest">No hay recompensas creadas.</td>
                                                </tr>
                                            ) : rewards.map((r) => (
                                                <tr key={r.id} className="hover:bg-slate-50 transition-colors group">
                                                    <td className="px-6 py-4">
                                                        <p className="text-[13px] font-medium text-slate-900">{r.title}</p>
                                                        {!r.isActive && <span className="text-[9px] text-red-700 uppercase font-bold tracking-widest">Inactiva</span>}
                                                    </td>
                                                    <td className="px-6 py-4 text-center">
                                                        <span className="text-[13px] font-bold text-primary bg-primary/10 px-3 py-1 rounded-full">{r.pointsRequired} pts</span>
                                                    </td>
                                                    <td className="px-6 py-4 text-[13px] text-slate-600">
                                                        {r.discountType === 'FIXED' ? `$${r.discountValue}` : `${r.discountValue}%`} OFF
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex items-center justify-end gap-3 transition-opacity">
                                                            {confirmDeleteId === r.id ? (
                                                                <div className="flex items-center gap-2">
                                                                    <button onClick={() => handleDeleteReward(r.id)} className="text-[10px] bg-red-500 text-white px-2 py-1 rounded">Borrar</button>
                                                                    <button onClick={() => setConfirmDeleteId(null)} className="text-[10px] text-slate-600">No</button>
                                                                </div>
                                                            ) : (
                                                                <>
                                                                    <button onClick={() => setRewardForm({ ...r, pointsRequired: r.pointsRequired.toString(), discountValue: r.discountValue.toString() })} className="text-slate-600 hover:text-slate-900"><Edit2 className="h-4 w-4" /></button>
                                                                    <button onClick={() => setConfirmDeleteId(r.id)} className="text-red-700/60 hover:text-red-700"><Trash2 className="h-4 w-4" /></button>
                                                                </>
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 2: COUPONS */}
                {activeTab === "coupons" && (
                    <div className="space-y-12">
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {/* Formulario */}
                            <div className="lg:col-span-1 space-y-6">
                                <form onSubmit={handleCreateCoupon} className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4">
                                    <h2 className="text-[14px] text-slate-900 font-medium mb-4 flex items-center gap-2">
                                        <Tag className="h-4 w-4 text-primary" /> Crear Cupón de Campaña
                                    </h2>

                                    <div className="space-y-1.5">
                                        <label className="text-[10px] uppercase tracking-widest text-slate-600 ml-1">Código (Ej: VERANO20)</label>
                                        <input
                                            type="text"
                                            value={couponForm.code}
                                            onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[13px] text-slate-900 focus:outline-none focus:border-primary transition-colors uppercase font-mono"
                                            required
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] uppercase tracking-widest text-slate-600 ml-1">Tipo</label>
                                            <select
                                                value={couponForm.discountType}
                                                onChange={(e) => setCouponForm({ ...couponForm, discountType: e.target.value, discountValue: e.target.value === "FREE_SHIPPING" ? "0" : couponForm.discountValue })}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[13px] text-slate-900 focus:outline-none focus:border-primary transition-colors appearance-none"
                                            >
                                                <option value="PERCENTAGE">Porcentaje (%)</option>
                                                <option value="FIXED">Monto Fijo ($)</option>
                                                <option value="FREE_SHIPPING">Envío Gratis</option>
                                            </select>
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-[10px] uppercase tracking-widest text-slate-600 ml-1">Valor</label>
                                            {couponForm.discountType === "FREE_SHIPPING" ? (
                                                <div className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[13px] text-slate-500 italic">
                                                    No aplica
                                                </div>
                                            ) : (
                                                <input
                                                    type="number"
                                                    value={couponForm.discountValue}
                                                    onChange={(e) => setCouponForm({ ...couponForm, discountValue: e.target.value })}
                                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[13px] text-slate-900 focus:outline-none focus:border-primary transition-colors"
                                                    required
                                                />
                                            )}
                                        </div>
                                    </div>

                                    <div className="space-y-1.5">
                                        <label className="text-[10px] uppercase tracking-widest text-slate-600 ml-1">Monto de Compra Mínima (Opcional)</label>
                                        <div className="relative">
                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-600">$</span>
                                            <input
                                                type="number"
                                                value={couponForm.minPurchaseAmount}
                                                onChange={(e) => setCouponForm({ ...couponForm, minPurchaseAmount: e.target.value })}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-7 pr-3 py-3 text-[13px] text-slate-900 focus:outline-none focus:border-primary transition-colors"
                                                placeholder="0"
                                            />
                                        </div>
                                    </div>

                                    <div className="border-t border-slate-200 pt-4 space-y-3">
                                        <p className="text-[10px] uppercase tracking-widest text-slate-500 ml-1">Restricciones opcionales</p>

                                        <div className="space-y-1.5">
                                            <label className="text-[10px] uppercase tracking-widest text-slate-600 ml-1">Fecha de expiración</label>
                                            <input
                                                type="date"
                                                value={couponForm.expiresAt}
                                                onChange={(e) => setCouponForm({ ...couponForm, expiresAt: e.target.value })}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[13px] text-slate-900 focus:outline-none focus:border-primary transition-colors"
                                            />
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            <div className="space-y-1.5">
                                                <label className="text-[10px] uppercase tracking-widest text-slate-600 ml-1 leading-tight">Usos totales</label>
                                                <input
                                                    type="number"
                                                    min="1"
                                                    value={couponForm.usageLimit}
                                                    onChange={(e) => setCouponForm({ ...couponForm, usageLimit: e.target.value })}
                                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[13px] text-slate-900 focus:outline-none focus:border-primary transition-colors"
                                                    placeholder="∞"
                                                />
                                            </div>
                                            <div className="space-y-1.5">
                                                <label className="text-[10px] uppercase tracking-widest text-slate-600 ml-1 leading-tight">Por usuario</label>
                                                <input
                                                    type="number"
                                                    min="1"
                                                    value={couponForm.usageLimitPerUser}
                                                    onChange={(e) => setCouponForm({ ...couponForm, usageLimitPerUser: e.target.value })}
                                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[13px] text-slate-900 focus:outline-none focus:border-primary transition-colors"
                                                    placeholder="∞"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={isSubmittingCoupon}
                                        className="w-full bg-primary hover:bg-primary-dark text-white py-3 rounded-xl text-[12px] font-medium transition-all flex items-center justify-center gap-2 mt-4 shadow-lg shadow-primary/10"
                                    >
                                        {isSubmittingCoupon ? <Plus className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                                        Crear Cupón de Campaña
                                    </button>

                                    <div className="bg-primary/5 border border-primary/10 p-4 rounded-2xl">
                                        <p className="text-[11px] text-primary/70 italic flex items-center gap-2">
                                            <Sparkles className="h-3.5 w-3.5" />
                                            Estos cupones son para tus promociones manuales.
                                        </p>
                                    </div>
                                </form>
                            </div>

                            {/* Listado de Cupones de Administración */}
                            <div className="lg:col-span-2 space-y-4">
                                <div className="flex items-center justify-between px-2">
                                    <div>
                                        <h2 className="text-slate-900 font-medium tracking-tight">Cupones de Campaña</h2>
                                        <p className="text-[11px] text-slate-600 uppercase tracking-widest">Creados manualmente</p>
                                    </div>
                                    <span className="text-[10px] bg-slate-50 border border-slate-200 px-3 py-1 rounded-full text-slate-600 font-bold uppercase tracking-widest">
                                        {coupons.filter(c => !c.userId).length} Activos
                                    </span>
                                </div>

                                <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden">
                                    <div className="overflow-x-auto">
                                        <table className="w-full text-left border-collapse">
                                            <thead>
                                                <tr className="border-b border-slate-200 bg-slate-50">
                                                    <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-slate-600 font-medium">Código</th>
                                                    <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-slate-600 font-medium">Descuento</th>
                                                    <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-slate-600 font-medium">Condiciones</th>
                                                    <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-slate-600 font-medium">Usos</th>
                                                    <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-slate-600 font-medium">Expira</th>
                                                    <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-slate-600 font-medium text-right">Acciones</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-200">
                                                {isLoadingCoupons ? (
                                                    <tr>
                                                        <td colSpan={6} className="px-6 py-12 text-center text-slate-500 text-[11px] uppercase tracking-widest">
                                                            Cargando cupones...
                                                        </td>
                                                    </tr>
                                                ) : coupons.filter(c => !c.userId).length === 0 ? (
                                                    <tr>
                                                        <td colSpan={6} className="px-6 py-12 text-center text-slate-500 text-[11px] uppercase tracking-widest">
                                                            No hay cupones de campaña.
                                                        </td>
                                                    </tr>
                                                ) : coupons.filter(c => !c.userId).map((c) => (
                                                    <tr key={c.id} className={`hover:bg-slate-50 transition-colors group ${!c.isActive ? 'opacity-50 grayscale' : ''}`}>
                                                        <td className="px-6 py-4">
                                                            <span className="text-[13px] font-bold text-primary font-mono bg-primary/10 px-2 py-1 rounded">
                                                                {c.code}
                                                            </span>
                                                            {!c.isActive && <span className="ml-2 text-[9px] text-red-700 border border-red-400/20 px-1.5 py-0.5 rounded uppercase font-bold tracking-widest">Inactivo</span>}
                                                        </td>
                                                        <td className="px-6 py-4 text-[13px] text-slate-900">
                                                            {c.discountType === 'PERCENTAGE' ? `${c.discountValue}% OFF` : c.discountType === 'FREE_SHIPPING' ? 'Envío gratis' : `$${c.discountValue.toLocaleString('es-AR')} OFF`}
                                                        </td>
                                                        <td className="px-6 py-4 text-[11px] text-slate-600 space-y-0.5">
                                                            {c.minPurchaseAmount ? <div>Mín. ${c.minPurchaseAmount.toLocaleString('es-AR')}</div> : null}
                                                            {c.usageLimitPerUser ? <div>Máx. {c.usageLimitPerUser} por usuario</div> : null}
                                                            {!c.minPurchaseAmount && !c.usageLimitPerUser && <span className="text-slate-500">—</span>}
                                                        </td>
                                                        <td className="px-6 py-4 text-[11px] text-slate-600">
                                                            <span className={c.usageLimit && c.usageCount >= c.usageLimit ? "text-red-700" : ""}>
                                                                {c.usageCount}{c.usageLimit ? `/${c.usageLimit}` : ""}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 text-[11px]">
                                                            {c.expiresAt ? (
                                                                <span className={new Date(c.expiresAt) < new Date() ? "text-red-700" : "text-slate-600"}>
                                                                    {new Date(c.expiresAt).toLocaleDateString('es-AR')}
                                                                </span>
                                                            ) : <span className="text-slate-500">—</span>}
                                                        </td>
                                                        <td className="px-6 py-4">
                                                            <div className="flex items-center justify-end gap-3 transition-opacity">
                                                                {confirmDeleteId === c.id ? (
                                                                    <div className="flex items-center gap-2 animate-in fade-in slide-in-from-right-2 duration-300">
                                                                        <button
                                                                            onClick={() => confirmDeleteCoupon(c.id)}
                                                                            className="text-[10px] bg-red-500/20 text-red-500 border border-red-500/30 px-2 py-1 rounded hover:bg-red-500 hover:text-slate-900 transition-all font-bold uppercase tracking-tight"
                                                                        >
                                                                            Borrar
                                                                        </button>
                                                                        <button
                                                                            onClick={() => setConfirmDeleteId(null)}
                                                                            className="text-[10px] text-slate-600 hover:text-slate-900 transition-colors uppercase font-medium"
                                                                        >
                                                                            No
                                                                        </button>
                                                                    </div>
                                                                ) : (
                                                                    <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
                                                                        <button
                                                                            onClick={() => handleToggleCoupon(c.id, c.isActive)}
                                                                            title={c.isActive ? "Desactivar" : "Activar"}
                                                                            className="text-slate-600 hover:text-slate-900"
                                                                        >
                                                                            {c.isActive ? <XCircle className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                                                                        </button>
                                                                        <button
                                                                            onClick={() => handleDeleteClick(c.id)}
                                                                            title="Eliminar"
                                                                            className="text-red-700/60 hover:text-red-700"
                                                                        >
                                                                            <Trash2 className="h-4 w-4" />
                                                                        </button>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        </div>

                    </div>
                )}

                {/* TAB 3: USER COUPONS (REDEMPTIONS) */}
                {activeTab === "user-coupons" && (
                    <div className="space-y-6">
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-2">
                            <div>
                                <h2 className="text-slate-900 font-medium tracking-tight text-lg">Canjes de Usuarios</h2>
                                <p className="text-[11px] text-slate-600 uppercase tracking-widest">Cupones generados automáticamente por el sistema de puntos</p>
                            </div>

                            <div className="relative w-full md:w-80">
                                <Tag className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                                <input
                                    type="text"
                                    placeholder="Buscar por usuario, email o código..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 pl-11 pr-4 text-[13px] text-slate-900 focus:outline-none focus:border-primary transition-all placeholder:text-slate-500"
                                />
                            </div>
                        </div>

                        <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-2xl">
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-slate-200 bg-slate-50">
                                            <th className="px-6 py-5 text-[10px] uppercase tracking-widest text-slate-600 font-medium">Socio / Usuario</th>
                                            <th className="px-6 py-5 text-[10px] uppercase tracking-widest text-slate-600 font-medium">Código</th>
                                            <th className="px-6 py-5 text-[10px] uppercase tracking-widest text-slate-600 font-medium">Beneficio</th>
                                            <th className="px-6 py-5 text-[10px] uppercase tracking-widest text-slate-600 font-medium">Fecha</th>
                                            <th className="px-6 py-5 text-[10px] uppercase tracking-widest text-slate-600 font-medium">Estado</th>
                                            <th className="px-6 py-5 text-[10px] uppercase tracking-widest text-slate-600 font-medium text-right">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200">
                                        {isLoadingCoupons ? (
                                            <tr>
                                                <td colSpan={6} className="px-6 py-12 text-center text-slate-500 text-[11px] uppercase tracking-widest">
                                                    Cargando historial de canjes...
                                                </td>
                                            </tr>
                                        ) : coupons.filter(c => {
                                            if (!c.userId) return false;
                                            const query = searchQuery.toLowerCase();
                                            return (
                                                c.user?.name?.toLowerCase().includes(query) ||
                                                c.user?.email?.toLowerCase().includes(query) ||
                                                c.code.toLowerCase().includes(query)
                                            );
                                        }).length === 0 ? (
                                            <tr>
                                                <td colSpan={6} className="px-6 py-12 text-center text-slate-500 text-[11px] uppercase tracking-widest">
                                                    {searchQuery ? "No se encontraron canjes para tu búsqueda." : "Aún no hay canjes registrados."}
                                                </td>
                                            </tr>
                                        ) : coupons.filter(c => {
                                            if (!c.userId) return false;
                                            const query = searchQuery.toLowerCase();
                                            return (
                                                c.user?.name?.toLowerCase().includes(query) ||
                                                c.user?.email?.toLowerCase().includes(query) ||
                                                c.code.toLowerCase().includes(query)
                                            );
                                        }).map((c) => (
                                            <tr key={c.id} className="hover:bg-slate-50 transition-all group">
                                                <td className="px-6 py-4">
                                                    <div className="flex flex-col">
                                                        <span className="text-[13px] font-medium text-slate-900">{c.user?.name || "Usuario Desconocido"}</span>
                                                        <span className="text-[11px] text-slate-600">{c.user?.email || "Sin email"}</span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <code className="text-[12px] font-bold text-primary font-mono bg-primary/10 px-2 py-1 rounded border border-primary/20">
                                                        {c.code}
                                                    </code>
                                                </td>
                                                <td className="px-6 py-4 text-[13px] text-slate-900">
                                                    {c.discountType === 'PERCENTAGE' ? `${c.discountValue}% OFF` : `$${c.discountValue.toLocaleString('es-AR')} OFF`}
                                                </td>
                                                <td className="px-6 py-4 text-[11px] text-slate-600">
                                                    {new Date(c.createdAt).toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' })}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-widest ${c.isActive
                                                        ? 'bg-green-500/10 text-green-700 border border-green-500/20'
                                                        : 'bg-red-500/10 text-red-700 border border-red-500/20 opacity-50'
                                                        }`}>
                                                        {c.isActive ? 'Disponible' : 'Utilizado'}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    {confirmDeleteId === c.id ? (
                                                        <div className="flex items-center justify-end gap-2">
                                                            <button onClick={() => confirmDeleteCoupon(c.id)} className="text-[9px] bg-red-500 text-white px-2 py-1 rounded font-bold uppercase">Borrar</button>
                                                            <button onClick={() => setConfirmDeleteId(null)} className="text-[9px] text-slate-600 uppercase">No</button>
                                                        </div>
                                                    ) : (
                                                        <button
                                                            onClick={() => setConfirmDeleteId(c.id)}
                                                            className="text-slate-500 hover:text-red-700 transition-colors"
                                                            title="Eliminar canje"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === "popups" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {["HOME", "SHOP"].map((loc) => {
                            const originalPopup = popups.find(p => p.location === loc) || { location: loc, type: "IMAGE", imageUrl: "", title: "", description: "", isActive: false, displayFrequency: "SESSION" };
                            const popup = editingPopups[loc] || originalPopup;
                            const hasChanges = JSON.stringify(popup) !== JSON.stringify(originalPopup);
                            const isSaved = lastSavedPopup === loc;

                            return (
                                <div key={loc} className="bg-white border border-slate-200 rounded-3xl p-8 space-y-6 relative group transition-all duration-500 hover:border-slate-200">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                                                <Monitor className="h-5 w-5 text-primary" />
                                            </div>
                                            <div>
                                                <h3 className="text-slate-900 font-medium tracking-tight">Pop-up {loc === 'HOME' ? 'Inicio' : 'Tienda'}</h3>
                                                <p className="text-[11px] text-slate-600 uppercase tracking-widest">Configuración visual</p>
                                            </div>
                                        </div>
                                        {/* Status Switch for Popups */}
                                        <div className="flex items-center gap-3 bg-slate-50 px-4 py-2 rounded-2xl border border-slate-200">
                                            <span className={`text-[9px] font-bold uppercase tracking-widest ${popup.isActive ? 'text-primary' : 'text-slate-500'}`}>
                                                {popup.isActive ? 'Activo' : 'Inactivo'}
                                            </span>
                                            <button
                                                onClick={() => handleLocalPopupUpdate(loc, { isActive: !popup.isActive })}
                                                className={`relative w-11 h-5 rounded-full transition-all duration-300 ${popup.isActive ? 'bg-primary' : 'bg-slate-50'}`}
                                            >
                                                <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-all duration-300 ${popup.isActive ? 'translate-x-6' : 'translate-x-0'}`} />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="space-y-4">
                                        {/* Popup type selector */}
                                        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3">
                                            <label className="text-[11px] text-slate-600 font-medium">Tipo de pop-up</label>
                                            <div className="grid grid-cols-2 gap-2">
                                                <button
                                                    onClick={() => handleLocalPopupUpdate(loc, { type: "IMAGE" })}
                                                    className={`py-2 px-3 rounded-lg text-[10px] font-bold uppercase tracking-tight transition-all border ${popup.type !== 'NEWSLETTER' ? 'bg-primary/10 border-primary/40 text-primary' : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-600'}`}
                                                >
                                                    Imagen
                                                </button>
                                                <button
                                                    onClick={() => handleLocalPopupUpdate(loc, { type: "NEWSLETTER" })}
                                                    className={`py-2 px-3 rounded-lg text-[10px] font-bold uppercase tracking-tight transition-all border ${popup.type === 'NEWSLETTER' ? 'bg-primary/10 border-primary/40 text-primary' : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-600'}`}
                                                >
                                                    Newsletter
                                                </button>
                                            </div>
                                        </div>

                                        {/* Newsletter texts */}
                                        {popup.type === 'NEWSLETTER' && (
                                            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3">
                                                <div className="space-y-1.5">
                                                    <label className="text-[11px] text-slate-600 font-medium">Título</label>
                                                    <input
                                                        type="text"
                                                        value={popup.title || ""}
                                                        onChange={(e) => handleLocalPopupUpdate(loc, { title: e.target.value })}
                                                        placeholder="Suscribite a nuestro newsletter"
                                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-[13px] text-slate-900 focus:outline-none focus:border-primary transition-colors placeholder:text-slate-500"
                                                    />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label className="text-[11px] text-slate-600 font-medium">Descripción</label>
                                                    <textarea
                                                        rows={2}
                                                        value={popup.description || ""}
                                                        onChange={(e) => handleLocalPopupUpdate(loc, { description: e.target.value })}
                                                        placeholder="Enterate primero de nuestras novedades y promociones."
                                                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-[13px] text-slate-900 focus:outline-none focus:border-primary transition-colors resize-none placeholder:text-slate-500"
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200">
                                            <div className="flex items-center justify-between mb-4">
                                                <span className="text-[11px] text-slate-600 font-medium">{popup.type === 'NEWSLETTER' ? 'Imagen (opcional)' : 'Imagen del Pop-up'}</span>
                                                <span className="text-[10px] text-primary/60 font-mono italic">Tamaño flexible</span>
                                            </div>

                                            {popup.imageUrl ? (
                                                <div className="relative min-h-[200px] max-h-[400px] w-full rounded-xl overflow-hidden border border-slate-200 group mb-4 bg-black/40 flex items-center justify-center">
                                                    <img src={popup.imageUrl} alt="Popup Preview" className="max-w-full max-h-[400px] object-contain" />
                                                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                                                        <input
                                                            type="file"
                                                            id={`file-${loc}`}
                                                            className="hidden"
                                                            onChange={async (e) => {
                                                                const file = e.target.files?.[0];
                                                                if (!file) return;
                                                                const formData = new FormData();
                                                                formData.append('file', file);
                                                                const res = await fetch('/api/upload', { method: 'POST', body: formData });
                                                                const data = await res.json();
                                                                if (data.url) {
                                                                    handleLocalPopupUpdate(loc, { imageUrl: data.url });
                                                                }
                                                            }}
                                                        />
                                                        <button
                                                            onClick={() => document.getElementById(`file-${loc}`)?.click()}
                                                            className="p-3 bg-slate-50 hover:bg-slate-50 rounded-full text-slate-900 transition-all backdrop-blur-md"
                                                        >
                                                            <Edit2 className="h-5 w-5" />
                                                        </button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="aspect-[4/5] w-full rounded-xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center gap-3 hover:bg-slate-50 transition-all cursor-pointer group"
                                                    onClick={() => document.getElementById(`file-${loc}`)?.click()}>
                                                    <input
                                                        type="file"
                                                        id={`file-${loc}`}
                                                        className="hidden"
                                                        onChange={async (e) => {
                                                            const file = e.target.files?.[0];
                                                            if (!file) return;
                                                            const formData = new FormData();
                                                            formData.append('file', file);
                                                            const res = await fetch('/api/upload', { method: 'POST', body: formData });
                                                            const data = await res.json();
                                                            if (data.url) {
                                                                handleLocalPopupUpdate(loc, { imageUrl: data.url });
                                                            }
                                                        }}
                                                    />
                                                    <div className="h-12 w-12 rounded-full bg-slate-50 flex items-center justify-center group-hover:scale-110 transition-transform">
                                                        <ImageIcon className="h-6 w-6 text-slate-500" />
                                                    </div>
                                                    <p className="text-[12px] text-slate-600">Subir imagen</p>
                                                </div>
                                            )}
                                        </div>

                                        <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 space-y-3">
                                            <label className="text-[11px] text-slate-600 font-medium">Frecuencia de aparición</label>
                                            <div className="grid grid-cols-2 gap-2">
                                                <button
                                                    onClick={() => handleLocalPopupUpdate(loc, { displayFrequency: "SESSION" })}
                                                    className={`py-2 px-3 rounded-lg text-[10px] font-bold uppercase tracking-tight transition-all border ${popup.displayFrequency === 'SESSION' ? 'bg-primary/10 border-primary/40 text-primary' : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-600'}`}
                                                >
                                                    Una vez por sesión
                                                </button>
                                                <button
                                                    onClick={() => handleLocalPopupUpdate(loc, { displayFrequency: "ALWAYS" })}
                                                    className={`py-2 px-3 rounded-lg text-[10px] font-bold uppercase tracking-tight transition-all border ${popup.displayFrequency === 'ALWAYS' ? 'bg-primary/10 border-primary/40 text-primary' : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-600'}`}
                                                >
                                                    Siempre que ingresen
                                                </button>
                                            </div>
                                        </div>

                                        <div className="bg-primary/5 border border-primary/10 rounded-2xl p-4">
                                            <p className="text-[11px] text-primary/80 leading-relaxed italic">
                                                "Este pop-up se mostrará automáticamente a los visitantes en la página de {loc === 'HOME' ? 'Inicio' : 'Tienda'} cuando esté activo."
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        disabled={isSavingPopup === loc || (!hasChanges && !isSaved)}
                                        onClick={() => handleSavePopup(loc)}
                                        className={`w-full py-4 rounded-xl text-[12px] font-bold uppercase tracking-widest transition-all flex items-center justify-center gap-3 shadow-xl active:scale-[0.97] active:brightness-110 disabled:opacity-50 ${
                                            isSavingPopup === loc 
                                                ? 'bg-primary/20 text-primary border border-primary/20' 
                                                : isSaved
                                                    ? 'bg-green-500/10 text-green-700 border border-green-500/20'
                                                    : hasChanges
                                                        ? 'bg-primary hover:bg-primary-dark border border-primary text-white shadow-[0_0_20px_rgba(var(--primary-rgb),0.3)]'
                                                        : 'bg-slate-50 border border-slate-200 text-slate-500'
                                        }`}
                                    >
                                        {isSavingPopup === loc ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                                        {!isSavingPopup && !isSaved && !hasChanges && <CheckCircle2 className="h-4 w-4 opacity-40" />}
                                        {!isSavingPopup && isSaved && <CheckCircle2 className="h-4 w-4" />}
                                        {!isSavingPopup && hasChanges && <Save className="h-4 w-4" />}
                                        
                                        {isSavingPopup === loc ? 'Actualizando...' : isSaved ? '¡Actualizado! ✨' : hasChanges ? 'Actualizar Pop-up' : 'Actualizado'}
                                    </button>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* SLEEK TOAST NOTIFICATION OVERLAY */}
            {toast && (
                <div className="fixed bottom-24 right-8 z-[100] animate-in slide-in-from-bottom-5 fade-in duration-300">
                    <div className={`flex items-center gap-3 px-6 py-4 rounded-2xl shadow-2xl border backdrop-blur-md ${toast.type === 'success'
                        ? 'bg-[#1a3f2d]/90 border-primary text-white'
                        : 'bg-red-950/90 border-red-500/50 text-red-200'
                        }`}>
                        {toast.type === 'success' ? (
                            <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center">
                                <CheckCircle2 className="h-5 w-5 text-green-700" />
                            </div>
                        ) : (
                            <div className="h-8 w-8 rounded-full bg-red-500/20 flex items-center justify-center">
                                <XCircle className="h-5 w-5 text-red-700" />
                            </div>
                        )}
                        <div>
                            <p className="text-sm font-semibold tracking-wide">
                                {toast.type === 'success' ? '¡Todo listo!' : '¡Ups! Algo falló'}
                            </p>
                            <p className="text-xs opacity-80 mt-0.5">{toast.message}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* CUSTOM CONFIRMATION MODAL */}
            {showConfirmModal && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
                    <div className="bg-white border border-slate-200 rounded-[32px] p-8 max-w-md w-full shadow-2xl animate-in zoom-in-95 duration-300 space-y-6">
                        <div className="h-16 w-16 bg-primary/20 rounded-2xl flex items-center justify-center mx-auto mb-2">
                            <Send className="h-8 w-8 text-primary" />
                        </div>
                        <div className="text-center space-y-2">
                            <h3 className="text-xl font-medium text-slate-900 tracking-tight">¿Lanzamos la campaña?</h3>
                            <p className="text-slate-600 text-[13px] leading-relaxed">
                                Estás por enviar este correo a <span className="text-primary font-bold">
                                    {emailForm.audience === 'CUSTOM_LIST' 
                                        ? ((emailForm as any).customEmails || []).length 
                                        : (audienceStats[emailForm.audience] || 0)} personas
                                </span>. Esta acción no se puede deshacer.
                            </p>
                        </div>
                        <div className="flex flex-col gap-3">
                            <button
                                onClick={confirmAndSendEmail}
                                className="w-full bg-primary hover:bg-primary-dark text-white py-4 rounded-2xl text-[13px] font-bold uppercase tracking-widest transition-all shadow-lg shadow-primary/10"
                            >
                                Sí, enviar ahora 🚀
                            </button>
                            <button
                                onClick={() => setShowConfirmModal(false)}
                                className="w-full bg-slate-50 hover:bg-slate-50 text-slate-600 py-4 rounded-2xl text-[13px] font-bold uppercase tracking-widest transition-all"
                            >
                                No, revisar de nuevo
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
