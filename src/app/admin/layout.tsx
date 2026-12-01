import { getAuthenticatedAdmin } from '@/lib/admin-auth';
import { AdminShell } from '@/components/admin/AdminShell';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getAuthenticatedAdmin();

  return <AdminShell adminEmail={user?.email}>{children}</AdminShell>;
}
