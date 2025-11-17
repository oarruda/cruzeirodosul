import AdminHeader from "@/components/admin/AdminHeader";
import { getSession } from "@/lib/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  return (
    <div className="min-h-screen bg-muted/40">
      <AdminHeader user={session} />
      <main className="container mx-auto p-4 sm:p-8">{children}</main>
    </div>
  );
}
