import React from 'react';
import { supabase } from '@/src/lib/supabase';
import { cn } from '@/src/lib/utils';
import type { BlockedDate } from '@/src/types';
import { format, parseISO } from 'date-fns';
import { ShieldAlert, Plus, Trash2, Calendar, Lock } from 'lucide-react';
import toast from 'react-hot-toast';

export default function BlockedDates() {
  const [dates, setDates] = React.useState<BlockedDate[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [newDate, setNewDate] = React.useState({ date: '', reason: '' });

  React.useEffect(() => {
    fetchDates();
  }, []);

  const fetchDates = async () => {
    setLoading(true);
    const { data } = await supabase.from('blocked_dates').select('*').order('blocked_date', { ascending: true });
    if (data) setDates(data);
    setLoading(false);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDate.date) return;

    try {
      const { error } = await supabase.from('blocked_dates').insert({
        blocked_date: newDate.date,
        reason: newDate.reason || 'Rest & Recovery'
      });
      if (error) throw error;
      toast.success('Grid segment locked');
      setNewDate({ date: '', reason: '' });
      fetchDates();
    } catch (err: any) {
      toast.error('Lock failed: ' + err.message);
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase.from('blocked_dates').delete().eq('id', id);
    if (!error) {
      toast.success('Grid segment unlocked');
      fetchDates();
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div>
        <h1 className="text-3xl font-black italic tracking-tight mb-2 uppercase">GHOST PROTOCOLS</h1>
        <p className="text-white/40 font-bold uppercase text-[10px] tracking-[0.3em]">Blocked Dates & Grid Lockdowns</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <form onSubmit={handleAdd} className="premium-card p-8 space-y-6">
            <h3 className="text-lg font-bold italic mb-2">INITIATE LOCKDOWN</h3>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-2">Lockdown Date</label>
              <div className="relative">
                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
                <input 
                  type="date" 
                  required
                  value={newDate.date}
                  onChange={e => setNewDate({...newDate, date: e.target.value})}
                  className="w-full bg-surface border border-white/10 rounded-xl pl-12 pr-6 py-3 text-sm focus:border-primary focus:outline-none transition-colors"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-2">Lockdown Reason</label>
              <input 
                type="text" 
                placeholder="R&R / Seminar / Retreat"
                value={newDate.reason}
                onChange={e => setNewDate({...newDate, reason: e.target.value})}
                className="w-full bg-surface border border-white/10 rounded-xl px-6 py-3 text-sm focus:border-primary focus:outline-none transition-colors"
              />
            </div>
            <button type="submit" className="premium-button-primary w-full flex items-center justify-center gap-2">
              <Lock size={18} /> DEPLOY LOCK
            </button>
          </form>
        </div>

        <div className="lg:col-span-2">
          <div className="premium-card overflow-hidden">
            <div className="divide-y divide-white/5">
              {loading ? (
                Array(3).fill(0).map((_, i) => <div key={i} className="h-20 bg-surface-brighter animate-pulse p-6" />)
              ) : dates.length > 0 ? (
                dates.map(date => (
                  <div key={date.id} className="p-6 flex items-center justify-between hover:bg-white/[0.02] transition-colors group">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-red-500/10 text-red-400 rounded-xl flex items-center justify-center border border-red-500/20">
                        <ShieldAlert size={24} />
                      </div>
                      <div>
                        <div className="font-bold">{format(parseISO(date.blocked_date), 'MMMM do, yyyy')}</div>
                        <div className="text-xs text-white/40 font-medium italic">{date.reason}</div>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleDelete(date.id)}
                      className="w-10 h-10 rounded-lg bg-surface-muted text-white/20 hover:bg-red-500/10 hover:text-red-400 flex items-center justify-center transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))
              ) : (
                <div className="p-20 text-center text-white/20 italic font-black uppercase tracking-[0.2em]">
                  No active lockdowns • Grid operational 24/7
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
