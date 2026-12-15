"use client";
import Link from "next/link";
import ModerationUsers from "@/components/admin/ModerationUsers";
export default function AdminPage() {
    return (
        <main className="space-y-6">
            <section className="rounded-2xl border border-white/10 bg-white/5 p-5 shadow-xl backdrop-blur sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue-300">Admin console</p>
                        <h1 className="mt-2 text-2xl font-semibold sm:text-3xl">Overview</h1>
                        <p className="mt-2 max-w-2xl text-sm text-gray-300">Review course claims and communicate with ParPlay users.</p>
                    </div>
                    <div className="w-fit rounded-full border border-emerald-400/30 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-300">Admin access enabled</div>
                </div>
            </section>

            <div className="grid gap-4 sm:grid-cols-2">
                <Link href="/admin/course-claims" className="rounded-2xl border border-white/10 bg-black/20 p-5 shadow-xl transition hover:border-blue-400/40 hover:bg-white/5">
                    <p className="text-lg font-semibold">Course Claims</p>
                    <p className="mt-2 text-sm text-gray-400">Review pending and completed ownership claims.</p>
                </Link>
                <Link href="/admin/messages" className="rounded-2xl border border-white/10 bg-black/20 p-5 shadow-xl transition hover:border-blue-400/40 hover:bg-white/5">
                    <p className="text-lg font-semibold">Messages</p>
                    <p className="mt-2 text-sm text-gray-400">Send system messages to all or selected users.</p>
                </Link>
            </div>

            <section className="rounded-2xl border border-white/10 bg-black/20 p-5 shadow-xl backdrop-blur sm:p-6"><ModerationUsers /></section>
        </main>
    );
}
