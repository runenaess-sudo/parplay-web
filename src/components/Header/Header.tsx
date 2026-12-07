// src/components/Header/Header.tsx
"use client";

import { getUserAccess } from "@/lib/access";
import { supabaseBrowser } from "@/lib/supabase-browser";
import type { Session } from "@supabase/supabase-js";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MenuItem } from "../Header/MenuItem"; // juster path hvis MenuItem ligger et annet sted

type AccessInfo = {
    membership: string;
    membershipRecheckMs?: number | null;
    avatarUrl: string | null;
    fullName: string | null;
    username: string | null;
    limits: Record<string, unknown> | null;
    hasCourseManagerAssignments: boolean;
};

type ActiveCourseInvitation = { invitation_id: string; course_name: string };

export default function Header() {
    const pathname = usePathname();
    const router = useRouter();

    const [session, setSession] = useState<Session | null>(null);
    const [access, setAccess] = useState<AccessInfo | null>(null);
    const [invitations, setInvitations] = useState<ActiveCourseInvitation[]>([]);
    const [showInvitations, setShowInvitations] = useState(false);

    const [authStatus, setAuthStatus] = useState<"restoring" | "ready" | "unavailable">("restoring");
    const sessionRef = useRef<Session | null>(null);
    const authRevision = useRef(0);

    useEffect(() => {
        let active = true, checking = false;
        const apply = (next: Session | null) => {
            if (sessionRef.current?.user.id !== next?.user.id) {
                setAccess(null); setInvitations([]); setShowInvitations(false);
            }
            sessionRef.current = next;
            setSession(next);
            setAuthStatus("ready");
        };
        const restore = async () => {
            if (!active || checking || document.visibilityState === "hidden") return;
            checking = true;
            const revision = ++authRevision.current;
            if (!sessionRef.current) setAuthStatus("restoring");
            try {
                const { data, error } = await supabaseBrowser.auth.getSession();
                if (!active || revision !== authRevision.current) return;
                if (error) { setAuthStatus("unavailable"); return; }
                apply(data.session);
            } catch {
                if (active && revision === authRevision.current) setAuthStatus("unavailable");
            } finally { checking = false; }
        };
        // Keep this callback synchronous: nested Auth requests can deadlock the SDK.
        const { data: authSub } = supabaseBrowser.auth.onAuthStateChange((event, nextSession) => {
            if (!active || (event === "INITIAL_SESSION" && !nextSession)) return;
            ++authRevision.current;
            apply(nextSession);
        });
        const resume = () => { void restore(); };
        void restore();
        window.addEventListener("online", resume);
        window.addEventListener("focus", resume);
        document.addEventListener("visibilitychange", resume);
        return () => {
            active = false;
            authSub.subscription.unsubscribe();
            window.removeEventListener("online", resume);
            window.removeEventListener("focus", resume);
            document.removeEventListener("visibilitychange", resume);
        };
    }, []);

    useEffect(() => {
        if (!session?.user) return;
        let active = true, request = 0;
        const owner = session.user.id, revision = authRevision.current;
        let expiryTimer: ReturnType<typeof setTimeout> | undefined;
        const loadAccess = async () => {
            const attempt = ++request;
            try {
                const [nextAccess, response] = await Promise.all([
                    getUserAccess(), fetch("/api/course-invitations", { cache: "no-store" }),
                ]);
                const body = response.ok ? await response.json() as { invitations?: ActiveCourseInvitation[] } : null;
                if (!active || attempt !== request || revision !== authRevision.current || sessionRef.current?.user.id !== owner) return;
                setAccess(nextAccess);
                if (expiryTimer) clearTimeout(expiryTimer);
                if ('membershipRecheckMs' in nextAccess && typeof nextAccess.membershipRecheckMs === 'number') {
                    expiryTimer = setTimeout(() => { setAccess(null); void loadAccess(); }, Math.min(nextAccess.membershipRecheckMs + 25, 2147483647));
                }
                if (body) setInvitations(body.invitations ?? []);
            } catch {
                // A metadata/network failure must not clear an authenticated session.
            }
        };
        // Leave the Auth notification/lock before querying Auth-backed metadata.
        const timer = window.setTimeout(() => { void loadAccess(); }, 0);
        const changed = () => { setShowInvitations(false); void loadAccess(); };
        window.addEventListener("course-invitations-changed", changed);
        const resumeAccess = () => { if (document.visibilityState === 'visible') void loadAccess(); };
        document.addEventListener('visibilitychange', resumeAccess);
        let profileKey: string | null = null;
        const channel = supabaseBrowser.channel('web-membership-' + owner)
            .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'profiles', filter: 'id=eq.' + owner }, payload => {
                const row = payload.new;
                const key = JSON.stringify([row.membership,row.role,row.membership_status,row.membership_expires_at,row.membership_origin,row.membership_campaign_id]);
                if (key !== profileKey) { profileKey = key; void loadAccess(); }
            })
            .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'membership_registration_settings' }, () => { void loadAccess(); })
            .subscribe();
        return () => { active = false; window.clearTimeout(timer); if (expiryTimer) clearTimeout(expiryTimer);
            window.removeEventListener('course-invitations-changed', changed);
            document.removeEventListener('visibilitychange', resumeAccess); void supabaseBrowser.removeChannel(channel); };
    }, [session]);

    const isLoggedIn = !!session?.user;
    const canCreateCourse =
        access?.membership === "admin" || access?.hasCourseManagerAssignments || access?.limits?.can_create_course !== false;
    const profileLabel = access?.fullName || access?.username || session?.user.email || "Profile";
    const profileInitials = profileLabel
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join("") || "P";

    async function handleLogout() {
        await supabaseBrowser.auth.signOut();
        router.push("/");
        router.refresh();
    }

    return (
        <header className="parplay-header">
            <Link href="/" className="parplay-brand" aria-label="ParPlay home">ParPlay</Link>

            {isLoggedIn ? (
                <nav className="menu" aria-label="Main navigation">
                    {invitations.length > 0 && <div className="header-notifications relative">
                        <button type="button" aria-label={`${invitations.length} course invitation${invitations.length === 1 ? "" : "s"}`} aria-expanded={showInvitations} onClick={() => setShowInvitations((visible) => !visible)} className="relative rounded-full p-2 text-white hover:bg-white/10">
                            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5 fill-none stroke-current" strokeWidth="1.8"><path strokeLinecap="round" strokeLinejoin="round" d="M15 17H9m9-6a6 6 0 0 0-12 0c0 7-3 7-3 7h18s-3 0-3-7M13.73 21a2 2 0 0 1-3.46 0" /></svg>
                            <span className="absolute -right-1 -top-1 min-w-4 rounded-full bg-red-500 px-1 text-center text-[10px] font-bold leading-4">{invitations.length}</span>
                        </button>
                        {showInvitations && <div className="header-invitations absolute left-0 top-full z-50 mt-2 w-72 rounded-xl border border-white/10 bg-black/95 p-3 text-white shadow-xl backdrop-blur-md">
                            <p className="text-sm font-semibold">Course invitations</p>
                            {invitations.map((invitation) => <div key={invitation.invitation_id} className="mt-3 border-t border-white/10 pt-3">
                                <p className="text-sm text-gray-300">You have a course ready to manage</p><p className="mt-1 font-semibold">{invitation.course_name}</p>
                                <Link onClick={() => setShowInvitations(false)} className="mt-2 inline-block text-sm text-blue-300" href={`/course-invitations/${invitation.invitation_id}`}>Open invitation</Link>
                            </div>)}
                        </div>}
                    </div>}
                    <MenuItem href="/community" active={pathname.startsWith("/community")}>COMMUNITY</MenuItem>

                    {access?.membership === "admin" && (
                        <MenuItem href="/admin" active={pathname.startsWith("/admin")}>Admin</MenuItem>
                    )}

                    <div className="header-courses relative group">
                        <button type="button" className="menu-item" aria-label="Courses menu">Courses <span aria-hidden="true" className="text-xs text-slate-400">&#9662;</span></button>

                        <div className="header-courses-dropdown absolute left-0 top-full hidden group-hover:block group-focus-within:block bg-black/80 text-white shadow-xl rounded-md backdrop-blur-md z-50">
                            <Link href="/courses" className="dropdown-item block whitespace-nowrap hover:bg-white/10">View Courses</Link>

                            {canCreateCourse && (
                                <Link href="/create-course/new" className="dropdown-item block whitespace-nowrap hover:bg-white/10">Create Course</Link>
                            )}
                            <Link href="/create-course/edit" className="dropdown-item block whitespace-nowrap hover:bg-white/10">My Course Builds</Link>
                        </div>
                    </div>

                    <MenuItem href="/tournaments" active={pathname.startsWith("/tournaments")}>Tournaments</MenuItem>
                    <MenuItem href="/status-updates" active={pathname.startsWith("/status-updates")}>Status Updates</MenuItem>
                </nav>
            ) : (
                <nav className="menu" aria-label="Main navigation"><MenuItem href="/community" active={pathname.startsWith("/community")}>COMMUNITY</MenuItem><MenuItem href="/status-updates" active={pathname.startsWith("/status-updates")}>Status Updates</MenuItem></nav>
            )}

            <nav className="header-account" aria-label="Account navigation">
                {!isLoggedIn && authStatus !== "ready" ? (
                    <span role="status" className="text-sm text-white">{authStatus === "restoring" ? "Restoring session..." : "Session check unavailable. Reconnect to try again."}</span>
                ) : isLoggedIn ? (
                    <div className="relative group">
                        <Link
                            href="/profile"
                            aria-label={`Open profile for ${profileLabel}`}
                            className={`flex h-10 w-10 items-center justify-center overflow-hidden rounded-full border bg-white/10 text-sm font-bold text-white transition hover:border-white/40 ${pathname.startsWith("/profile") ? "border-blue-400" : "border-white/20"}`}
                        >
                            {access?.avatarUrl
                                ? <span aria-hidden="true" className="h-full w-full bg-cover bg-center" style={{ backgroundImage: `url(${access.avatarUrl})` }} />
                                : <span aria-hidden="true">{profileInitials}</span>}
                        </Link>

                        <div className="absolute right-0 top-full z-50 hidden min-w-44 max-w-[calc(100vw-1rem)] rounded-md bg-black/80 text-white shadow-xl backdrop-blur-md group-hover:block group-focus-within:block">
                            <Link href="/profile" className="dropdown-item block whitespace-nowrap hover:bg-white/10">Profile</Link>

                            {(access?.hasCourseManagerAssignments || access?.membership === "admin") && (
                                <Link href="/club-manager" className="dropdown-item block whitespace-nowrap hover:bg-white/10">Club Manager</Link>
                            )}

                            <button
                                className="dropdown-item text-left block whitespace-nowrap hover:bg-white/10"
                                onClick={handleLogout}
                            >
                                Logout
                            </button>
                        </div>
                    </div>
                ) : (
                    <MenuItem href="/login" active={pathname === "/login"}>Login</MenuItem>
                )}
            </nav>
        </header>
    );
}
