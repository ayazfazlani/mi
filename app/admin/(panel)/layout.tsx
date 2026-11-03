import { requireAdmin } from '@/lib/auth';
import { AdminSidebar } from '@/components/admin/AdminSidebar';
import { AdminTopbar } from '@/components/admin/AdminTopbar';

export default async function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  const session = await requireAdmin();
  return (
    <div className="admin-layout" style={{ fontFamily: 'Inter, sans-serif' }}>
      <AdminSidebar />
      <div className="admin-main">
        <AdminTopbar user={session.user} />
        <div className="admin-content">
          {children}
        </div>
      </div>
    </div>
  );
}
