import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import AdminModerationPanel from '../components/AdminModerationPanel';

/**
 * AdminPage — Clean Slate & Red Admin Control Center route wrapper.
 * Protected by <ProtectedRoute allowedRoles={['ADMIN']}> and secondary role guard here.
 */
export default function AdminPage() {
  const { user } = useAuth();

  if (!user || user.role !== 'ADMIN') return null;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <main className="flex-1 w-full max-w-[1200px] mx-auto px-4 sm:px-6 py-6">
        <AdminModerationPanel />
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-xs text-slate-500">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex flex-wrap justify-between gap-2">
          <span>
            <strong className="text-slate-700">NearBuzz Admin Control Center</strong> — Campus
            Moderation &amp; Trust Console
          </span>
          <span>All actions are recorded in the Moderation Audit Log</span>
        </div>
      </footer>
    </div>
  );
}
