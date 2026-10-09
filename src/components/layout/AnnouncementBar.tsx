"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const ROTATE_INTERVAL_MS = 4500;

export const AnnouncementBar = () => {
    const [messages, setMessages] = useState<string[]>([]);
    const [enabled, setEnabled] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const res = await fetch("/api/settings");
                if (!res.ok) return;
                const data = await res.json();

                let parsedMessages: string[] = [];
                if (typeof data?.announcementBarMessages === "string" && data.announcementBarMessages.trim()) {
                    try {
                        const parsed = JSON.parse(data.announcementBarMessages);
                        if (Array.isArray(parsed)) {
                            parsedMessages = parsed.filter((m: any) => typeof m === "string" && m.trim().length > 0);
                        }
                    } catch {
                        // ignore malformed JSON
                    }
                }

                setMessages(parsedMessages);
                setEnabled(!!data?.announcementBarEnabled);
            } catch (error) {
                console.error("Failed to fetch settings for announcement bar", error);
            }
        };
        fetchSettings();

        const handleSettingsUpdated = () => fetchSettings();
        window.addEventListener("settings-updated", handleSettingsUpdated);
        return () => window.removeEventListener("settings-updated", handleSettingsUpdated);
    }, []);

    useEffect(() => {
        if (messages.length < 2) return;
        const timer = setInterval(() => {
            setActiveIndex((prev) => (prev + 1) % messages.length);
        }, ROTATE_INTERVAL_MS);
        return () => clearInterval(timer);
    }, [messages.length]);

    useEffect(() => {
        if (activeIndex >= messages.length) setActiveIndex(0);
    }, [messages.length, activeIndex]);

    if (!enabled || messages.length === 0) return null;

    return (
        <div className="bg-primary-dark text-white font-montserrat relative z-[70] overflow-hidden">
            <div className="max-w-7xl mx-auto px-4 lg:px-8 h-9 flex items-center justify-center">
                <AnimatePresence mode="wait">
                    <motion.p
                        key={activeIndex}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.4 }}
                        className="text-[11px] md:text-[12px] font-medium tracking-wide text-center truncate"
                    >
                        {messages[activeIndex]}
                    </motion.p>
                </AnimatePresence>
            </div>
        </div>
    );
};
