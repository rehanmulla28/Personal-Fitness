import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { 
  BarChart3, 
  Calendar, 
  Clock, 
  Dumbbell, 
  LogOut, 
  Settings, 
  ShieldAlert, 
  User,
  LayoutDashboard,
  Menu,
  X
} from 'lucide-react';
import { cn } from '@/src/lib/utils';

// Lazy import pages
import Overview from '../../pages/admin/Overview';
import Appointments from '../../pages/admin/Appointments';
import Services from '../../pages/admin/Services';
import BusinessHours from '../../pages/admin/BusinessHours';
import BlockedDates from '../../pages/admin/BlockedDates';
import TrainerSettings from '../../pages/admin/TrainerSettings';

export default function AdminLayout({ currentPath }: { currentPath: string }) {
  const { signOut, user } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = React.useState(true);

  const menuItems = [
    { label: 'Overview', icon: <LayoutDashboard size={20} />, path: '#/admin' },
    { label: 'Appointments', icon: <Calendar size={20} />, path: '#/admin/appointments' },
    { label: 'Services', icon: <Dumbbell size={20} />, path: '#/admin/services' },
    { label: 'Business Hours', icon: <Clock size={20} />, path: '#/admin/hours' },
    { label: 'Blocked Dates', icon: <ShieldAlert size={20} />, path: '#/admin/blocked' },
    { label: 'Trainer Settings', icon: <Settings size={20} />, path: '#/admin/settings' },
  ];

  const renderContent = () => {
    switch (currentPath) {
      case '#/admin/appointments': return <Appointments />;
      case '#/admin/services': return <Services />;
      case '#/admin/hours': return <BusinessHours />;
      case '#/admin/blocked': return <BlockedDates />;
      case '#/admin/settings': return <TrainerSettings />;
      default: return <Overview />;
    }
  };

  return (
    <div className="min-h-screen bg-surface flex">
      {/* Sidebar */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 bg-surface-brighter border-r border-white/5 transition-all duration-300 flex flex-col",
        isSidebarOpen ? "w-64" : "w-20"
      )}>
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shrink-0">
            <Dumbbell size={24} className="text-surface" />
          </div>
          {isSidebarOpen && <span className="text-xl font-black italic tracking-tight">VANGUARD</span>}
        </div>

        <nav className="flex-grow px-4 mt-8 space-y-2">
          {menuItems.map(item => (
            <a
              key={item.label}
              href={item.path}
              className={cn(
                "flex items-center gap-4 px-4 py-3 rounded-xl transition-all font-bold text-sm group",
                currentPath === item.path 
                  ? "bg-primary text-surface" 
                  : "text-white/50 hover:bg-white/5 hover:text-white"
              )}
            >
              <span className="shrink-0">{item.icon}</span>
              {isSidebarOpen && <span>{item.label}</span>}
            </a>
          ))}
        </nav>

        <div className="p-4 border-t border-white/5">
          <button 
            onClick={signOut}
            className="w-full flex items-center gap-4 px-4 py-3 rounded-xl text-white/50 hover:bg-red-500/10 hover:text-red-400 font-bold text-sm transition-all"
          >
            <LogOut size={20} />
            {isSidebarOpen && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className={cn(
        "flex-grow transition-all duration-300",
        isSidebarOpen ? "ml-64" : "ml-20"
      )}>
        <header className="h-20 border-b border-white/5 flex items-center justify-between px-8 bg-surface/50 backdrop-blur-md sticky top-0 z-40">
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-white/5 rounded-lg text-white/50"
          >
            <Menu size={24} />
          </button>

          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <div className="text-sm font-bold">{user?.email}</div>
              <div className="text-[10px] text-primary uppercase tracking-widest font-bold">Admin Protocol Verified</div>
            </div>
            <div className="w-10 h-10 bg-surface-muted rounded-full border border-white/10 flex items-center justify-center">
              <User size={20} className="text-white/40" />
            </div>
          </div>
        </header>

        <div className="p-8">
          {renderContent()}
        </div>
      </main>
    </div>
  );
}
