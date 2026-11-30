import { requireAdmin } from '@/lib/cms/auth';
import { allStatuses, customNames, hiddenPageIds, navFrom } from '@/lib/cms/admin';
import AdminShell from '@/components/cms/admin/AdminShell';

export const dynamic = 'force-dynamic';

export default async function AdminAppLayout({ children }: { children: React.ReactNode }) {
  const [admin, statuses, hidden, names] = await Promise.all([requireAdmin(), allStatuses().catch(() => []), hiddenPageIds(), customNames()]);
  const nav = navFrom(statuses, names);
  return (
    <AdminShell nav={nav} email={admin.email} hiddenPages={hidden}>
      {children}
    </AdminShell>
  );
}
