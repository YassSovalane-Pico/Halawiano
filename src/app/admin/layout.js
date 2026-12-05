import AdminSidebar from '@/components/admin/AdminSidebar';
import styles from './admin.module.css';

export const metadata = {
  title: 'لوحة تحكم الأدمن | حلويانو',
};

export default function AdminLayout({ children }) {
  return (
    <div className={styles.shell}>
      <AdminSidebar />
      <main className={styles.main}>{children}</main>
    </div>
  );
}
