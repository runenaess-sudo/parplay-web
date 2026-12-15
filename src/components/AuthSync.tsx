// src/components/AuthSync.tsx
"use client";

import { supabaseBrowser } from "@/lib/supabase-browser";
import { useEffect } from "react";

export default function AuthSync() {
    useEffect(() => {
        (async () => {
            await supabaseBrowser.auth.getSession();
        })();

        const { data: sub } = supabaseBrowser.auth.onAuthStateChange(() => {
        });

        return () => sub?.subscription?.unsubscribe?.();
    }, []);

    return null;
}
