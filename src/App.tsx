import React from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { isSupabaseConfigured } from './lib/supabase';
import { Toaster } from 'react-hot-toast';
import { ShieldAlert, Database, ArrowRight } from 'lucide-react';
import PublicLayout from './components/public/PublicLayout';
import AdminLayout from './components/admin/AdminLayout';
import AdminLogin from './components/admin/AdminLogin';

function ConfigRequired() {
  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-6 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-surface to-surface">
      <div className="max-w-2xl w-full premium-card p-12 text-center relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-primary/20" />
        <div className="w-20 h-20 bg-primary/10 rounded-3xl flex items-center justify-center mx-auto mb-10 border border-primary/20">
          <Database size={40} className="text-primary" />
        </div>
        
        <h1 className="text-4xl font-black italic tracking-tight mb-6">CONFIGURATION <span className="text-primary italic">REQUIRED</span></h1>
        
        <p className="text-white/60 mb-10 text-lg leading-relaxed">
          Vanguard Fitness requires a connection to <span className="text-white font-bold">Supabase</span> for real-time bookings, trainee management, and secure authentication.
        </p>

        <div className="bg-surface-muted rounded-2xl p-8 mb-10 text-left border border-white/5 space-y-6">
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-black shrink-0">1</div>
            <div>
              <p className="font-bold text-white mb-1">Create a Supabase Project</p>
              <p className="text-white/40 text-sm">Head to <a href="https://supabase.com" target="_blank" className="text-primary underline">supabase.com</a> and create a new project.</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-black shrink-0">2</div>
            <div>
              <p className="font-bold text-white mb-1">Copy API Keys</p>
              <p className="text-white/40 text-sm">Go to Project Settings → API and copy your Project URL and Anon Key.</p>
            </div>
          </div>
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-primary/20 text-primary flex items-center justify-center font-black shrink-0">3</div>
            <div>
              <p className="font-bold text-white mb-1">Configure Secrets</p>
              <p className="text-white/40 text-sm italic">Open the <span className="text-white font-medium italic">Settings</span> menu in the bottom-left sidebar of AI Studio and add:</p>
              <ul className="mt-2 space-y-1">
                <li className="text-xs text-primary font-mono select-all">VITE_SUPABASE_URL</li>
                <li className="text-xs text-primary font-mono select-all">VITE_SUPABASE_ANON_KEY</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-4 text-white/30 text-sm italic">
          <ShieldAlert size={16} />
          <span>Refreshing the page after setting secrets will activate the grid.</span>
        </div>
      </div>
    </div>
  );
}

function AppContent() {
  const { user, isAdmin, loading } = useAuth();
  const [currentPath, setCurrentPath] = React.useState(window.location.hash || '#/');

  React.useEffect(() => {
    const handleHashChange = () => {
      setCurrentPath(window.location.hash || '#/');
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  if (!isSupabaseConfigured) {
    return <ConfigRequired />;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="text-white/60 font-medium animate-pulse">Initializing Vanguard... </p>
        </div>
      </div>
    );
  }

  // Simple Router logic
  const isAdminPath = currentPath.startsWith('#/admin');

  if (isAdminPath) {
    if (!user) {
      return <AdminLogin />;
    }
    if (!isAdmin) {
      return (
        <div className="min-h-screen bg-surface flex items-center justify-center p-6 text-center">
          <div className="max-w-md">
            <h1 className="text-3xl font-bold text-white mb-4">Unauthorized Access</h1>
            <p className="text-white/60 mb-8">
              You are signed in, but you do not have administrative privileges for Vanguard Fitness.
            </p>
            <button 
              onClick={() => window.location.hash = '#/'}
              className="premium-button-primary"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }
    return <AdminLayout currentPath={currentPath} />;
  }

  return <PublicLayout currentPath={currentPath} />;
}

export default function App() {
  return (
    <AuthProvider>
      <Toaster position="top-right" toastOptions={{
        style: {
          background: '#1e1e1e',
          color: '#fff',
          border: '1px border white/5',
        }
      }} />
      <AppContent />
    </AuthProvider>
  );
}
