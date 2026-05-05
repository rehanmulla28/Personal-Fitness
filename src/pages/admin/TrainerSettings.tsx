import React from 'react';
import { supabase } from '@/src/lib/supabase';
import { cn } from '@/src/lib/utils';
import type { TrainerSettings as ITrainerSettings } from '@/src/types';
import { Save, User, Mail, Phone, MapPin, Clock, Zap } from 'lucide-react';
import toast from 'react-hot-toast';

export default function TrainerSettings() {
  const [settings, setSettings] = React.useState<Partial<ITrainerSettings>>({});
  const [loading, setLoading] = React.useState(true);
  const [isSaving, setIsSaving] = React.useState(false);

  React.useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    const { data } = await supabase.from('trainer_settings').select('*').single();
    if (data) setSettings(data);
    setLoading(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const { error } = await supabase.from('trainer_settings').upsert({
        ...settings,
        id: settings.id || undefined
      });
      if (error) throw error;
      toast.success('Core parameters synchronized');
      fetchSettings();
    } catch (err: any) {
      toast.error('Sync failed: ' + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  if (loading) {
    return <div className="max-w-4xl space-y-8 animate-pulse">
      <div className="h-10 bg-surface-brighter rounded w-1/3" />
      <div className="grid grid-cols-2 gap-8">
        <div className="h-64 bg-surface-brighter rounded-2xl" />
        <div className="h-64 bg-surface-brighter rounded-2xl" />
      </div>
    </div>;
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-black italic tracking-tight mb-2 uppercase">CORE PARAMETERS</h1>
          <p className="text-white/40 font-bold uppercase text-[10px] tracking-[0.3em]">Trainer Identity & Global Constants</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className="premium-button-primary flex items-center gap-2"
        >
          <Save size={20} /> {isSaving ? 'SYNCING...' : 'SYNC CHANGES'}
        </button>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="premium-card p-8 space-y-6">
          <h3 className="text-lg font-bold italic border-b border-white/5 pb-4">IDENTITY & COMMS</h3>
          
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-white/20 ml-2">Trainer Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={16} />
                <input 
                  type="text" 
                  value={settings.trainer_name || ''}
                  onChange={e => setSettings({...settings, trainer_name: e.target.value})}
                  className="w-full bg-surface border border-white/10 rounded-xl pl-12 pr-6 py-3 text-sm focus:border-primary focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-white/20 ml-2">Secure Email</label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={16} />
                <input 
                  type="email" 
                  value={settings.trainer_email || ''}
                  onChange={e => setSettings({...settings, trainer_email: e.target.value})}
                  className="w-full bg-surface border border-white/10 rounded-xl pl-12 pr-6 py-3 text-sm focus:border-primary focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-white/20 ml-2">Direct Link (Phone)</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={16} />
                <input 
                  type="tel" 
                  value={settings.trainer_phone || ''}
                  onChange={e => setSettings({...settings, trainer_phone: e.target.value})}
                  className="w-full bg-surface border border-white/10 rounded-xl pl-12 pr-6 py-3 text-sm focus:border-primary focus:outline-none transition-colors"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-2">Deployment Base (Address)</label>
              <div className="relative">
                <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={16} />
                <input 
                  type="text" 
                  value={settings.trainer_address || ''}
                  onChange={e => setSettings({...settings, trainer_address: e.target.value})}
                  className="w-full bg-surface border border-white/10 rounded-xl pl-12 pr-6 py-3 text-sm focus:border-primary focus:outline-none transition-colors"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="premium-card p-8 space-y-6">
          <h3 className="text-lg font-bold italic border-b border-white/5 pb-4">SCHEDULING PROTOCOLS</h3>
          
          <div className="space-y-6">
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center text-primary shrink-0">
                  <Zap size={20} />
                </div>
                <div className="flex-grow">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/20 ml-2">Slot Interval (Mins)</label>
                  <input 
                    type="number" 
                    value={settings.slot_interval_minutes || 30}
                    onChange={e => setSettings({...settings, slot_interval_minutes: parseInt(e.target.value)})}
                    className="w-full mt-1 bg-surface border border-white/10 rounded-xl px-6 py-3 text-sm focus:border-primary focus:outline-none transition-colors"
                  />
                  <p className="px-2 mt-1 text-[10px] text-white/30 italic">Determines the density of available start times.</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-accent/10 rounded-lg flex items-center justify-center text-accent shrink-0">
                  <Clock size={20} />
                </div>
                <div className="flex-grow">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/20 ml-2">Booking Notice (Hours)</label>
                  <input 
                    type="number" 
                    value={settings.booking_notice_hours || 24}
                    onChange={e => setSettings({...settings, booking_notice_hours: parseInt(e.target.value)})}
                    className="w-full mt-1 bg-surface border border-white/10 rounded-xl px-6 py-3 text-sm focus:border-primary focus:outline-none transition-colors"
                  />
                  <p className="px-2 mt-1 text-[10px] text-white/30 italic">Ensures operational readiness before deployment.</p>
                </div>
              </div>
            </div>

            <div className="bg-surface p-6 rounded-2xl border border-white/5">
              <h4 className="text-xs font-bold text-white/60 mb-2 uppercase tracking-widest">Protocol Insight</h4>
              <p className="text-[11px] text-white/30 leading-relaxed italic">
                These settings directly influence the temporal availability grid. Modifications cause immediate impacts to the public booking interface.
              </p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
