import { acceptanceManifest } from "./acceptanceManifest";
export type LegalRelease = {
  release_id: string;
  document_versions: typeof acceptanceManifest;
  draft: boolean;
  enforced: boolean;
  effective_at: string | null;
};
export function verifiedLegalRelease(value: unknown): LegalRelease {
  const release = value as LegalRelease | null;
  if (
    !release ||
    typeof release.release_id !== "string" ||
    typeof release.draft !== "boolean" ||
    typeof release.enforced !== "boolean"
  )
    throw Error("LEGAL_RELEASE_UNAVAILABLE");
  for (const id of ["privacy", "terms", "community"] as const) {
    if (
      release.document_versions?.[id]?.version !==
        acceptanceManifest[id].version ||
      release.document_versions?.[id]?.sha256 !== acceptanceManifest[id].sha256
    )
      throw Error("LEGAL_RELEASE_CHANGED");
  }
  return release;
}
