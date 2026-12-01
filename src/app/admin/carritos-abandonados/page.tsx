"use client";

import { useState, useEffect } from "react";

import {
    ShoppingBag,
    User,
    Calendar,
    Filter,
    Search,
    Mail,
    Download,
    ChevronDown,
    Trash2,
    CheckCircle2,
    XCircle,
    Copy,
    ExternalLink,
    MessageCircle
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";
import { useAdminUtils } from "@/components/admin/AdminUtilsProvider";
import { useAuthStore } from "@/store/useAuthStore";

export default function AbandonedCartsPage() {
    const { confirm, showToast } = useAdminUtils();
    const { user } = useAuthStore();
    const [carts, setCarts] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [filterType, setFilterType] = useState("all"); // all, registered, guest, anonymous
    const [minTotal, setMinTotal] = useState("");
    const [sendingId, setSendingId] = useState<string | null>(null);

    const fetchCarts = async () => {
        setIsLoading(true);
        try {
            const params = new URLSearchParams();
            if (filterType !== "all") params.append("type", filterType);
            if (minTotal) params.append("minTotal", minTotal);

            const res = await fetch(`/api/admin/abandoned-carts?${params.toString()}`);
            const data = await res.json();
            setCarts(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error("Error fetching carts:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchCarts();
    }, [filterType, minTotal]);

    const copyEmails = () => {
        const emails = carts
            .map(c => c.email || c.user?.email)
            .filter(Boolean)
            .join(", ");

        if (!emails) {
            showToast("No hay correos para copiar", "error");
            return;
        }

        navigator.clipboard.writeText(emails);
        showToast("Correos copiados al portapapeles");
    };

    const markReminded = async (cartId: string, channel?: "whatsapp") => {
        const res = await fetch("/api/admin/abandoned-carts", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id: cartId, adminId: user?.id, ...(channel && { channel }) }),
        });
        const data = await res.json();
        if (res.ok) {
            setCarts(prev => prev.map(c => c.id === cartId ? { ...c, remindedAt: data.cart.remindedAt } : c));
        }
        return { ok: res.ok, data };
    };

    const sendReminder = async (cart: any) => {
        const email = cart.email || cart.user?.email;
        if (!email) {
            showToast("Este carrito no tiene un email asociado", "error");
            return;
        }
        setSendingId(cart.id);
        try {
            const { ok, data } = await markReminded(cart.id);
            if (ok) {
                showToast("Recordatorio enviado");
            } else {
                showToast(data.error || "Error al enviar el recordatorio", "error");
            }
        } catch {
            showToast("Error de conexión", "error");
        } finally {
            setSendingId(null);
        }
    };

    const sendWhatsAppReminder = async (cart: any) => {
        if (!cart.phone) {
            showToast("Este carrito no tiene un teléfono asociado", "error");
            return;
        }
        const displayName = cart.user ? `${cart.user.name || ""}`.trim() : (cart.name || "");
        let parsedItems: any[] = [];
        try { parsedItems = JSON.parse(cart.items || "[]"); } catch { /* ignore */ }
        const itemsList = parsedItems.map((i: any) => `${i.quantity}x ${i.name}`).join(", ");

        const message = `Hola${displayName ? ` ${displayName}` : ""}! Vimos que dejaste ${itemsList ? `(${itemsList}) ` : ""}en tu carrito de Araí Yerba Mate. ¿Te ayudamos a completar tu compra? https://app.yerbamatearai.com.ar/carrito`;

        const cleanPhone = String(cart.phone).replace(/\D/g, "");
        const fullPhone = cleanPhone.startsWith("54") ? cleanPhone : `54${cleanPhone}`;
        window.open(`https://wa.me/${fullPhone}?text=${encodeURIComponent(message)}`, "_blank");

        try {
            await markReminded(cart.id, "whatsapp");
        } catch { /* the wa.me tab already opened either way */ }
    };

    const exportCsv = () => {
        if (carts.length === 0) {
            showToast("No hay carritos para exportar", "error");
            return;
        }
        const rows = carts.map(cart => {
            const displayName = cart.user ? `${cart.user.name || ""} ${cart.user.lastName || ""}`.trim() : (cart.name || "");
            const displayEmail = cart.email || cart.user?.email || "";
            let parsedItems: any[] = [];
            try { parsedItems = JSON.parse(cart.items || "[]"); } catch { /* ignore */ }
            const itemsSummary = parsedItems.map((i: any) => `${i.quantity}x ${i.name}`).join(" | ");
            return [displayName, displayEmail, cart.phone || "", cart.total, itemsSummary, new Date(cart.lastActive).toISOString()];
        });
        const header = ["Nombre", "Email", "Teléfono", "Total", "Productos", "Última actividad"];
        const csv = [header, ...rows]
            .map(row => row.map(val => `"${String(val).replace(/"/g, '""')}"`).join(","))
            .join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `carritos-abandonados-${new Date().toISOString().slice(0, 10)}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const deleteCart = async (id: string) => {
        const ok = await confirm({
            title: "¿Eliminar carrito?",
            message: "¿Estás seguro de que deseas eliminar este registro de carrito abandonado?",
            confirmText: "Eliminar",
            type: "danger"
        });

        if (!ok) return;

        try {
            const res = await fetch(`/api/admin/abandoned-carts?id=${id}`, { method: 'DELETE' });
            if (res.ok) {
                setCarts(carts.filter(c => c.id !== id));
                showToast("Registro eliminado");
            }
        } catch (error) {
            showToast("Error al eliminar", "error");
        }
    };

    const getStatusLabel = (cart: any) => {
        if (cart.userId) return { label: "Registrado", class: "bg-blue-400/10 text-blue-700" };
        if (cart.email) return { label: "Invitado", class: "bg-purple-400/10 text-purple-700" };
        return { label: "Anónimo", class: "bg-slate-50 text-slate-600" };
    };

    return (
        <>
            <div className="space-y-8 animate-in fade-in duration-700">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex flex-col gap-1">
                        <h1 className="text-2xl font-light text-slate-900 font-montserrat tracking-tight">carritos abandonados</h1>
                        <p className="text-slate-600 text-[11px] uppercase tracking-widest">seguimiento de ventas potenciales</p>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={copyEmails}
                            className="bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-xl text-[11px] font-medium flex items-center gap-2 transition-all"
                        >
                            <Mail className="h-4 w-4" />
                            Copiar Emails
                        </button>
                        <button
                            onClick={exportCsv}
                            className="bg-slate-50 hover:bg-slate-50 text-slate-600 px-4 py-2 rounded-xl text-[11px] font-medium flex items-center gap-2 transition-all border border-slate-200"
                        >
                            <Download className="h-4 w-4" />
                            Exportar CSV
                        </button>
                    </div>
                </div>

                {/* Filtros */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex gap-4">
                        <div className="flex-1">
                            <p className="text-[10px] text-slate-600 uppercase tracking-widest mb-2 font-bold">Tipo de Usuario</p>
                            <select
                                value={filterType}
                                onChange={(e) => setFilterType(e.target.value)}
                                className="w-full bg-transparent text-slate-900 text-[12px] border-none focus:ring-0 p-0"
                            >
                                <option value="all">Todos los tipos</option>
                                <option value="registered">Registrados</option>
                                <option value="guest">Invitados (con Email)</option>
                                <option value="anonymous">Anónimos</option>
                            </select>
                        </div>
                    </div>
                    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex gap-4">
                        <div className="flex-1">
                            <p className="text-[10px] text-slate-600 uppercase tracking-widest mb-2 font-bold">Precio Mínimo (AR$)</p>
                            <input
                                type="number"
                                placeholder="0"
                                value={minTotal}
                                onChange={(e) => setMinTotal(e.target.value)}
                                className="w-full bg-transparent text-slate-900 text-[12px] border-none focus:ring-0 p-0"
                            />
                        </div>
                    </div>
                    <div className="bg-primary/10 border border-primary/20 rounded-2xl p-4 flex items-center justify-between">
                        <div>
                            <p className="text-[10px] text-primary uppercase tracking-widest font-bold">Total Capturado</p>
                            <p className="text-xl font-light text-slate-900 font-montserrat">$ {(Array.isArray(carts) ? carts : []).reduce((acc, c) => acc + (c.total || 0), 0).toLocaleString('es-AR')}</p>
                        </div>
                        <ShoppingBag className="text-primary h-8 w-8 opacity-50" />
                    </div>
                </div>

                {/* Tabla */}
                <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden backdrop-blur-sm">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-slate-200">
                                    <th className="px-6 py-4 text-[10px] font-medium text-slate-600 uppercase tracking-widest">Información de Contacto</th>
                                    <th className="px-6 py-4 text-[10px] font-medium text-slate-600 uppercase tracking-widest">Última Actividad</th>
                                    <th className="px-6 py-4 text-[10px] font-medium text-slate-600 uppercase tracking-widest">Productos</th>
                                    <th className="px-6 py-4 text-[10px] font-medium text-slate-600 uppercase tracking-widest">Total</th>
                                    <th className="px-6 py-4 text-[10px] font-medium text-slate-600 uppercase tracking-widest text-right">Acciones</th>
                                </tr>
                            </thead>
                            <tbody>
                                {isLoading ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center text-slate-500 text-[11px] uppercase tracking-widest animate-pulse">
                                            Cargando carritos abandonados...
                                        </td>
                                    </tr>
                                ) : carts.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-12 text-center text-slate-500 text-[11px] uppercase tracking-widest">
                                            No se encontraron carritos abandonados
                                        </td>
                                    </tr>
                                ) : (
                                    carts.map((cart) => {
                                        const status = getStatusLabel(cart);
                                        const displayName = cart.user ? `${cart.user.name} ${cart.user.lastName}` : (cart.name || "Usuario Anónimo");
                                        const displayEmail = cart.email || cart.user?.email || "-";
                                        const parsedItems = JSON.parse(cart.items || "[]");
                                        const itemsCount = parsedItems.length;

                                        return (
                                            <tr key={cart.id} className="border-b border-slate-200 hover:bg-slate-50 transition-colors group">
                                                <td className="px-6 py-5">
                                                    <div className="flex flex-col gap-0.5">
                                                        <div className="flex items-center gap-2">
                                                            <span className="text-[12px] text-slate-900 font-medium">{displayName}</span>
                                                            <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full uppercase tracking-tighter ${status.class}`}>
                                                                {status.label}
                                                            </span>
                                                        </div>
                                                        <span className="text-[10px] text-slate-600 lowercase">{displayEmail}</span>
                                                        {cart.phone && <span className="text-[10px] text-slate-600">{cart.phone}</span>}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-5">
                                                    <div className="flex flex-col">
                                                        <span className="text-[11px] text-slate-600">
                                                            {format(new Date(cart.lastActive), "d 'de' MMMM", { locale: es })}
                                                        </span>
                                                        <span className="text-[10px] text-slate-500 lowercase">
                                                            {format(new Date(cart.lastActive), "HH:mm 'hs'", { locale: es })}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-5">
                                                    <div className="flex items-start gap-2">
                                                        <div className="p-2 rounded-xl bg-slate-50 group-hover:bg-primary/20 transition-colors mt-0.5">
                                                            <ShoppingBag className="h-3.5 w-3.5 text-slate-600 group-hover:text-primary transition-colors" />
                                                        </div>
                                                        <div className="flex flex-col gap-0.5">
                                                            {parsedItems.map((item: any, i: number) => (
                                                                <span key={i} className="text-[11px] text-slate-600">
                                                                    {item.quantity > 1 && <span className="text-primary/80 font-medium mr-1">{item.quantity}x</span>}
                                                                    {item.name}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-5">
                                                    <span className="text-[12px] text-slate-900 font-medium font-montserrat">
                                                        $ {cart.total.toLocaleString('es-AR')}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-5 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        {cart.remindedAt ? (
                                                            <span className="text-[9px] font-bold uppercase tracking-widest text-emerald-700 flex items-center gap-1">
                                                                <CheckCircle2 className="h-3 w-3" /> Enviado
                                                            </span>
                                                        ) : (
                                                            <>
                                                                {cart.phone && (
                                                                    <button
                                                                        onClick={() => sendWhatsAppReminder(cart)}
                                                                        className="px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366]/20 transition-all flex items-center gap-1.5"
                                                                    >
                                                                        <MessageCircle className="h-3 w-3" />
                                                                        WhatsApp
                                                                    </button>
                                                                )}
                                                                {(cart.email || cart.user?.email) && (
                                                                    <button
                                                                        disabled={sendingId === cart.id}
                                                                        onClick={() => sendReminder(cart)}
                                                                        className="px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest bg-primary/10 text-primary hover:bg-primary/20 transition-all disabled:opacity-50 flex items-center gap-1.5"
                                                                    >
                                                                        <Mail className="h-3 w-3" />
                                                                        {sendingId === cart.id ? "Enviando..." : "Recordar"}
                                                                    </button>
                                                                )}
                                                            </>
                                                        )}
                                                        <button
                                                            onClick={() => deleteCart(cart.id)}
                                                            className="p-2 hover:bg-red-500/10 rounded-lg text-slate-500 hover:text-red-700 transition-all opacity-0 group-hover:opacity-100"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Los toasts de notificación ahora se gestionan globalmente */}
            </div>
        </>
    );
}
