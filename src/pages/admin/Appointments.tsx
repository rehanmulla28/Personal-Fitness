import React from 'react';
import { supabase } from '@/src/lib/supabase';
import { cn } from '@/src/lib/utils';
import type { Appointment, AppointmentStatus } from '@/src/types';
import { format, parseISO } from 'date-fns';
import { 
  Check, 
  X, 
  Clock, 
  Search, 
  Filter, 
  MoreVertical,
  Mail,
  Phone,
  MessageSquare,
  ChevronDown
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function Appointments() {
  const [appointments, setAppointments] = React.useState<Appointment[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [filter, setFilter] = React.useState<AppointmentStatus | 'all'>('all');
  const [search, setSearch] = React.useState('');

  React.useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('appointments')
      .select('*, service:services(*)')
      .order('appointment_date', { ascending: false });
    
    if (data) setAppointments(data);
    setLoading(false);
  };

  const updateStatus = async (id: string, status: AppointmentStatus) => {
    try {
      const { error } = await supabase
        .from('appointments')
        .update({ status })
        .eq('id', id);
      
      if (error) throw error;
      toast.success(`Protocol updated to ${status}`);
      fetchAppointments();
    } catch (err: any) {
      toast.error('Update failed: ' + err.message);
    }
  };

  const filtered = appointments.filter(a => {
    const matchesFilter = filter === 'all' || a.status === filter;
    const matchesSearch = a.full_name.toLowerCase().includes(search.toLowerCase()) || 
                          a.email.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStatusStyle = (status: AppointmentStatus) => {
    switch (status) {
      case 'confirmed': return 'bg-primary/20 text-primary border-primary/20';
      case 'cancelled': return 'bg-red-500/20 text-red-400 border-red-500/20';
      case 'completed': return 'bg-blue-500/20 text-blue-400 border-blue-500/20';
      default: return 'bg-amber-500/20 text-amber-500 border-amber-500/20';
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black italic tracking-tight mb-2 uppercase">MISSION LOGS</h1>
          <p className="text-white/40 font-bold uppercase text-[10px] tracking-[0.3em]">Deployment Schedule & Client Registry</p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
            <input 
              type="text" 
              placeholder="Search trainees..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="bg-surface-brighter border border-white/5 rounded-xl pl-12 pr-6 py-3 text-sm focus:outline-none focus:border-primary transition-colors min-w-[280px]"
            />
          </div>
          <div className="flex bg-surface-brighter border border-white/5 p-1 rounded-xl">
            {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f as any)}
                className={cn(
                  "px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all",
                  filter === f ? "bg-primary text-surface" : "text-white/40 hover:text-white"
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="premium-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-surface border-b border-white/5">
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-white/30">Client / Protocol</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-white/30">Deployment Window</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-white/30">Operational Data</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-white/30 text-center">Status</th>
                <th className="px-8 py-5 text-[10px] font-black uppercase tracking-widest text-white/30 text-right">Directives</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={5} className="px-8 py-10"><div className="h-4 bg-white/5 rounded w-full" /></td>
                  </tr>
                ))
              ) : filtered.length > 0 ? (
                filtered.map(appt => (
                  <tr key={appt.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-surface-muted border border-white/5 flex items-center justify-center font-black text-xs group-hover:border-primary/30 group-hover:text-primary transition-all">
                          {appt.full_name.slice(0, 1)}
                        </div>
                        <div>
                          <div className="font-bold">{appt.full_name}</div>
                          <div className="text-xs text-white/40 flex items-center gap-2">
                             <span className="text-primary tracking-tighter">●</span> {appt.service?.name}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="font-bold text-sm tracking-tight">{format(parseISO(appt.appointment_date), 'MMMM d, yyyy')}</div>
                      <div className="text-[10px] uppercase font-black text-white/40 mt-1">
                        {appt.start_time.slice(0, 5)} - {appt.end_time.slice(0, 5)}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-xs text-white/60 hover:text-primary cursor-help" title={appt.email}>
                          <Mail size={12} /> {appt.email}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-white/60">
                          <Phone size={12} /> {appt.phone}
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex justify-center">
                        <div className={cn(
                          "px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border",
                          getStatusStyle(appt.status)
                        )}>
                          {appt.status}
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        {appt.status === 'pending' && (
                          <button 
                            onClick={() => updateStatus(appt.id, 'confirmed')}
                            className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center hover:bg-primary hover:text-surface transition-all"
                            title="Confirm Deployment"
                          >
                            <Check size={18} />
                          </button>
                        )}
                        {appt.status === 'confirmed' && (
                          <button 
                            onClick={() => updateStatus(appt.id, 'completed')}
                            className="w-10 h-10 rounded-lg bg-blue-500/10 text-blue-400 flex items-center justify-center hover:bg-blue-500 hover:text-white transition-all"
                            title="Complete Mission"
                          >
                            <Check size={18} />
                          </button>
                        )}
                        {appt.status !== 'cancelled' && (
                          <button 
                            onClick={() => updateStatus(appt.id, 'cancelled')}
                            className="w-10 h-10 rounded-lg bg-red-500/10 text-red-400 flex items-center justify-center hover:bg-red-500 hover:text-white transition-all"
                            title="Abort Protocol"
                          >
                            <X size={18} />
                          </button>
                        )}
                        <button className="w-10 h-10 rounded-lg bg-surface-muted text-white/40 flex items-center justify-center hover:bg-white/10 hover:text-white transition-all">
                          <MessageSquare size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-8 py-20 text-center text-white/20 italic font-black uppercase tracking-[0.2em]">
                    Registry scan negative • No mission logs found
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
