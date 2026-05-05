import React from 'react';
import { supabase } from '@/src/lib/supabase';
import { cn } from '@/src/lib/utils';
import type { BusinessHour } from '@/src/types';
import { Clock, Save, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function BusinessHours() {
  const [hours, setHours] = React.useState<BusinessHour[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [isSaving, setIsSaving] = React.useState(false);

  React.useEffect(() => {
    fetchHours();
  }, []);

  const fetchHours = async () => {
    setLoading(true);
    const { data } = await supabase.from('business_hours').select('*').order('weekday', { ascending: true });
    if (data) setHours(data);
    setLoading(false);
  };

  const handleUpdate = (id: string, field: keyof BusinessHour, value: any) => {
    setHours(prev => prev.map(h => h.id === id ? { ...h, [field]: value } : h));
  };

  const saveAll = async () => {
    setIsSaving(true);
    try {
      const { error } = await supabase.from('business_hours').upsert(hours);
      if (error) throw error;
      toast.success('Operational timeframes synchronized');
    } catch (err: any) {
      toast.error('Sync failed: ' + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-black italic tracking-tight mb-2 uppercase">AVAILABILITY GRID</h1>
          <p className="text-white/40 font-bold uppercase text-[10px] tracking-[0.3em]">Temporal Window Management</p>
        </div>
        <button 
          onClick={saveAll}
          disabled={isSaving}
          className="premium-button-primary flex items-center gap-2"
        >
          <Save size={20} /> {isSaving ? 'SYNCING...' : 'SYNC CHANGES'}
        </button>
      </div>

      <div className="space-y-4">
        {loading ? (
          Array(7).fill(0).map((_, i) => <div key={i} className="h-20 bg-surface-brighter rounded-2xl animate-pulse" />)
        ) : hours.length > 0 ? (
          hours.map(hour => (
            <div key={hour.id} className={cn(
              "premium-card p-6 flex flex-col md:flex-row items-center gap-6 transition-all duration-300",
              !hour.is_open && "opacity-40 grayscale border-red-500/10"
            )}>
              <div className="md:w-32">
                <div className="text-sm font-black uppercase tracking-widest">{DAYS[hour.weekday]}</div>
                {!hour.is_open && <div className="text-[10px] text-red-400 font-bold uppercase">Locked</div>}
              </div>

              <div className="flex items-center gap-4">
                <button 
                  onClick={() => handleUpdate(hour.id, 'is_open', !hour.is_open)}
                  className={cn(
                    "px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest flex items-center gap-2 transition-all border",
                    hour.is_open ? "bg-primary/10 text-primary border-primary/20" : "bg-red-500/10 text-red-400 border-red-500/20"
                  )}
                >
                  {hour.is_open ? <><Eye size={12}/> Open</> : <><EyeOff size={12}/> Closed</>}
                </button>
              </div>

              {hour.is_open && (
                <div className="flex-grow flex items-center gap-8">
                  <div className="flex items-center gap-4">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/20">Start</label>
                    <input 
                      type="time" 
                      value={hour.start_time.slice(0, 5)}
                      onChange={e => handleUpdate(hour.id, 'start_time', e.target.value)}
                      className="bg-surface border border-white/5 rounded-xl px-4 py-2 text-sm focus:border-primary focus:outline-none transition-colors"
                    />
                  </div>
                  <div className="flex items-center gap-4">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/20">End</label>
                    <input 
                      type="time" 
                      value={hour.end_time.slice(0, 5)}
                      onChange={e => handleUpdate(hour.id, 'end_time', e.target.value)}
                      className="bg-surface border border-white/5 rounded-xl px-4 py-2 text-sm focus:border-primary focus:outline-none transition-colors"
                    />
                  </div>
                </div>
              )}
            </div>
          ))
        ) : (
           <div className="p-20 text-center text-white/20 italic font-black uppercase tracking-[0.2em]">
            Time grid uninitialized • Please seed database
          </div>
        )}
      </div>
    </div>
  );
}
