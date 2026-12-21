import { Toaster } from "sonner";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { getAdminUnreadMessageCount } from "@/features/auth/queries";
import { requireAdmin } from "@/lib/supabase/admin-guard";

export const metadata = {
  title: {
    default: "Admin CMS",
    template: "%s | Admin CMS",
  },
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [{ admin }, unreadMessages] = await Promise.all([
    requireAdmin(),
    getAdminUnreadMessageCount(),
  ]);

  return (
    <div className="flex min-h-screen flex-col bg-bg-primary lg:flex-row">
      <AdminSidebar adminEmail={admin.email} unreadMessages={unreadMessages} />
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 lg:px-10">{children}</main>
      <Toaster
        theme="dark"
        position="bottom-right"
        toastOptions={{
          style: {
            background: "#17191D",
            border: "1px solid #303239",
            color: "#F2F0E9",
          },
        }}
      />
    </div>
  );
}