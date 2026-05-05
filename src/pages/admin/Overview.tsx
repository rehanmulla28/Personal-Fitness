import React from 'react';
import { supabase } from '@/src/lib/supabase';
import { cn, formatCurrency } from '@/src/lib/utils';
import { 
  Users, 
  Calendar, 
  TrendingUp, 
  DollarSign, 
  Clock, 
  ArrowUpRight,
  TrendingDown,
  CheckCircle2
} from 'lucide-react';
import type { Appointment, Service } from '@/src/types';
import { format, isToday, isAfter, parseISO } from 'date-fns';

export default function Overview() {
  const [stats, setStats] = React.useState({
    totalRevenue: 0,
    totalAppointments: 0,
    pendingAppts: 0,
    activeServices: 0
  });
  const [upcomingAppts, setUpcomingAppts] = React.useState<Appointment[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    const [appts, svcs] = await Promise.all([
      supabase.from('appointments').select('*, service:services(*)').order('appointment_date', { ascending: true }),
      supabase.from('services').select('*').eq('is_active', true)
    ]);

    if (appts.data && svcs.data) {
      const confirmed = appts.data.filter(a => a.status === 'confirmed' || a.status === 'completed');
      const totalRevenue = confirmed.reduce((sum, a) => sum + (a.service?.price || 0), 0);
      const upcoming = appts.data
        .filter(a => a.status === 'confirmed' && isAfter(parseISO(a.appointment_date), new Date(new Date().setHours(0,0,0,0))))
        .slice(0, 5);

      setStats({
        totalRevenue,
        totalAppointments: appts.data.length,
        pendingAppts: appts.data.filter(a => a.status === 'pending').length,
        activeServices: svcs.data.length
      });
      setUpcomingAppts(upcoming);
    }
    setLoading(false);
  };

  const cards = [
    { label: 'Total Revenue', value: formatCurrency(stats.totalRevenue), icon: <DollarSign size={24} />, color: 'text-primary' },
    { label: 'Total Missions', value: stats.totalAppointments, icon: <TrendingUp size={24} />, color: 'text-blue-400' },
    { label: 'Pending Verification', value: stats.pendingAppts, icon: <Clock size={24} />, color: 'text-amber-400' },
    { label: 'Active Programs', value: stats.activeServices, icon: <CheckCircle2 size={24} />, color: 'text-emerald-400' },
  ];

  if (loading) {
    return <div className="animate-pulse space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array(4).fill(0).map((_, i) => <div key={i} className="h-32 bg-surface-brighter rounded-2xl" />)}
      </div>
      <div className="h-96 bg-surface-brighter rounded-2xl" />
    </div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black italic tracking-tight mb-2">MISSION OVERVIEW</h1>
        <p className="text-white/40 font-bold uppercase text-[10px] tracking-[0.3em]">Operational Readiness Report</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card, i) => (
          <div key={i} className="premium-card p-8 group hover:border-primary/20 transition-all duration-300">
            <div className="flex justify-between items-start mb-6">
              <div className={cn("p-3 rounded-xl bg-surface transition-colors group-hover:bg-primary/5", card.color)}>
                {card.icon}
              </div>
              <ArrowUpRight size={16} className="text-white/10 group-hover:text-primary transition-colors" />
            </div>
            <div className="text-3xl font-black mb-1">{card.value}</div>
            <div className="text-xs font-bold uppercase tracking-widest text-white/40">{card.label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upcoming Appointments */}
        <div className="premium-card overflow-hidden">
          <div className="p-8 border-b border-white/5 flex items-center justify-between">
            <h3 className="text-xl font-bold italic tracking-tight">UPCOMING DEPLOYMENTS</h3>
            <a href="#/admin/appointments" className="text-primary text-xs font-bold uppercase tracking-widest hover:underline">View Log</a>
          </div>
          <div className="divide-y divide-white/5">
            {upcomingAppts.length > 0 ? (
              upcomingAppts.map(appt => (
                <div key={appt.id} className="p-6 flex items-center justify-between hover:bg-white/[0.02] transition-colors">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-surface rounded-full flex items-center justify-center font-black text-xs text-primary border border-white/5">
                      {appt.full_name.split(' ').map(n => n[0]).join('')}
                    </div>
                    <div>
                      <div className="font-bold">{appt.full_name}</div>
                      <div className="text-xs text-white/40 truncate w-32 md:w-auto">{appt.service?.name}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-black text-sm">{format(parseISO(appt.appointment_date), 'MMM d, yyyy')}</div>
                    <div className="text-[10px] uppercase font-bold text-primary">{appt.start_time.slice(0, 5)} - {appt.end_time.slice(0, 5)}</div>
                  </div>
                </div>
              ))
            ) : (
              <div className="p-20 text-center text-white/20 italic font-bold uppercase tracking-widest">No segments loaded</div>
            )}
          </div>
        </div>

        {/* Activity or Chart placeholder */}
        <div className="premium-card p-8 flex flex-col items-center justify-center text-center">
          <div className="w-20 h-20 bg-primary/5 rounded-full flex items-center justify-center text-primary mb-6 border border-primary/20">
            <TrendingUp size={40} />
          </div>
          <h3 className="text-2xl font-black italic mb-4">TRAINEE RETENTION</h3>
          <p className="text-white/40 max-w-sm mb-8 leading-relaxed italic">
            Visualizing high-performance trends and cohort engagement. Operational efficiency is up 12% this cycle.
          </p>
          <div className="w-full h-32 flex items-end gap-2 px-8">
            {[40, 70, 45, 90, 65, 85, 100].map((h, i) => (
              <div 
                key={i} 
                className="flex-grow bg-primary/20 rounded-t-lg hover:bg-primary transition-colors cursor-help"
                style={{ height: `${h}%` }}
                title={`${h}% Performance`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
