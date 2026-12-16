"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { ownAccountStatus } from "@/lib/account-status";
import { usePublicLanguage } from "@/legal/usePublicLanguage";
import { verifiedLegalRelease, type LegalRelease } from "@/legal/acceptance";
export default function AcceptTerms() {
  const { t, language, setLanguage } = usePublicLanguage();
  const [release, setRelease] = useState<LegalRelease | null>(null);
  const [age, setAge] = useState(false);
  const [documents, setDocuments] = useState(false);
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);
  const check = useCallback(async (signal?: AbortSignal) => {
    try {
      const { data: sessionData, error: authError } =
        await supabaseBrowser.auth.getSession();
      if (signal?.aborted) return;
      setError(false);
      setRelease(null);
      setAge(false);
      setDocuments(false);
      if (authError) throw authError;
      if (!sessionData.session) {
        window.location.replace("/login");
        return;
      }
      const status = await ownAccountStatus(
        sessionData.session.access_token,
        signal,
      );
      if (signal?.aborted) return;
      if (status.status !== "legal_required") {
        window.location.replace(
          status.status === "active" ? "/" : "/account-restricted",
        );
        return;
      }
      const { data, error: failure } = await supabaseBrowser.rpc(
        "get_legal_release_v1",
      );
      if (failure) throw failure;
      if (!signal?.aborted) setRelease(verifiedLegalRelease(data));
    } catch {
      if (!signal?.aborted) setError(true);
    }
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    const task = window.setTimeout(() => {
      void check(controller.signal);
    }, 0);
    return () => {
      window.clearTimeout(task);
      controller.abort();
    };
  }, [check]);
  async function accept() {
    if (submitting.current || !release || !age || !documents) return;
    submitting.current = true;
    setBusy(true);
    setError(false);
    try {
      const { data, error: failure } = await supabaseBrowser.rpc(
        "accept_legal_terms_v1",
        {
          p_release: release.release_id,
          p_document_versions: release.document_versions,
          p_age_confirmed: age,
          p_documents_accepted: documents,
        },
      );
      if (
        failure ||
        data?.accepted !== true ||
        data.release_id !== release.release_id
      )
        throw failure ?? Error("LEGAL_ACCEPTANCE_NOT_CONFIRMED");
      const { data: sessionData } = await supabaseBrowser.auth.getSession();
      if (!sessionData.session) throw Error("SESSION_REQUIRED");
      const status = await ownAccountStatus(sessionData.session.access_token);
      if (status.status === "legal_required")
        throw Error("LEGAL_RELEASE_CHANGED");
      window.location.replace(
        status.status === "active" ? "/" : "/account-restricted",
      );
    } catch {
      setError(true);
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }
  return (
    <main className="min-h-screen bg-[#202328] px-6 py-12 text-[#B7C9E3]">
      <div className="mx-auto max-w-xl space-y-6">
        <div className="flex gap-4">
          <button
            onClick={() => setLanguage("nb")}
            aria-pressed={language === "nb"}
          >
            Norsk
          </button>
          <button
            onClick={() => setLanguage("en")}
            aria-pressed={language === "en"}
          >
            English
          </button>
        </div>
        <h1 className="text-3xl text-[#E6C477]">
          {t("legalAcceptance.title")}
        </h1>
        <p>{t("legalAcceptance.body")}</p>
        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            checked={age}
            disabled={busy || !release}
            onChange={(e) => setAge(e.target.checked)}
            className="mt-1 accent-[#E6C477]"
          />
          <span>{t("legalAcceptance.age")}</span>
        </label>
        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            checked={documents}
            disabled={busy || !release}
            onChange={(e) => setDocuments(e.target.checked)}
            className="mt-1 accent-[#E6C477]"
          />
          <span>{t("legalAcceptance.documents")}</span>
        </label>
        <div className="flex flex-wrap gap-4 text-[#E6C477] underline">
          {(
            [
              ["terms", "/terms"],
              ["community", "/community-guidelines"],
              ["privacy", "/privacy"],
            ] as const
          ).map(([id, href]) => (
            <Link key={id} href={href}>
              {t("legal.labels." + id)}
            </Link>
          ))}
        </div>
        {!release && !error && <p>{t("legalAcceptance.loading")}</p>}
        {error && (
          <div role="alert">
            <p>{t("legalAcceptance.error")}</p>
            <button
              className="mt-3 text-[#E6C477]"
              disabled={busy}
              onClick={() => void check()}
            >
              {t("legalAcceptance.retry")}
            </button>
          </div>
        )}
        <button
          className="w-full rounded-2xl bg-[#E6C477] p-4 font-bold text-[#202328] disabled:opacity-40"
          disabled={busy || !release || !age || !documents}
          onClick={() => void accept()}
        >
          {t("legalAcceptance.accept")}
        </button>
        <nav className="flex flex-wrap gap-5 text-[#E6C477]">
          <a href="mailto:support@parplay.no">{t("legalAcceptance.support")}</a>
          <Link href="/delete-account">{t("legalAcceptance.delete")}</Link>
          <button
            disabled={busy}
            onClick={() => {
              void supabaseBrowser.auth
                .signOut({ scope: "local" })
                .then(({ error: failure }) => {
                  if (failure) setError(true);
                  else window.location.replace("/login");
                });
            }}
          >
            {t("legalAcceptance.logout")}
          </button>
        </nav>
      </div>
    </main>
  );
}
