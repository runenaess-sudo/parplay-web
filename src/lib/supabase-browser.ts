"use client";

import { authorizePlayTVResponse } from "./playtv-media";
import { createBrowserClient } from "@supabase/ssr";

export const supabaseBrowser = createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { global: { fetch: async (input, init) => {
        const response = await fetch(input, init);
        if (response.status === 403 && typeof window !== "undefined") void response.clone().json().then(body => {
            if (body?.message?.includes("ACCOUNT_UNAVAILABLE")) window.dispatchEvent(new Event("parplay-account-unavailable"));
        }).catch(() => {});
        return authorizePlayTVResponse(response, input, init);
    } } }
);
