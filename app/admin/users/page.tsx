import { requireServerAdmin, AdminAuthError } from "@/lib/admin-auth";
import ModerationUsers from "@/components/admin/ModerationUsers";
export default async function AdminWorkspacePage() {
  try {
    await requireServerAdmin();
  } catch (error) {
    if (error instanceof AdminAuthError)
      return <p>You do not have access to this area.</p>;
    throw error;
  }
  return (
    <main className="min-w-0 space-y-5">
      <header className="rounded-2xl border border-white/10 bg-white/5 p-5">
        <h1 className="text-2xl font-semibold">User Administration</h1>
      </header>
      <section className="rounded-2xl border border-white/10 bg-black/20 p-5 shadow-xl backdrop-blur sm:p-6">
        <ModerationUsers />
      </section>
    </main>
  );
}
