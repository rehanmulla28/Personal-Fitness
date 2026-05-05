import React from 'react';
import { motion } from 'motion/react';
import { supabase } from '@/src/lib/supabase';
import { cn, formatCurrency } from '@/src/lib/utils';
import type { Service } from '@/src/types';
import { 
  Plus, 
  Edit2, 
  Trash2, 
  Dumbbell, 
  Clock, 
  DollarSign, 
  X,
  Save,
  Zap,
  Eye,
  EyeOff
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function Services() {
  const [services, setServices] = React.useState<Service[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingService, setEditingService] = React.useState<Partial<Service> | null>(null);

  React.useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    setLoading(true);
    const { data } = await supabase.from('services').select('*').order('created_at', { ascending: false });
    if (data) setServices(data);
    setLoading(false);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;

    try {
      if (editingService.id) {
        const { error } = await supabase
          .from('services')
          .update({
            name: editingService.name,
            description: editingService.description,
            duration_minutes: editingService.duration_minutes,
            price: editingService.price,
            is_active: editingService.is_active
          })
          .eq('id', editingService.id);
        if (error) throw error;
        toast.success('Discipline protocol updated');
      } else {
        const { error } = await supabase
          .from('services')
          .insert({
            name: editingService.name,
            description: editingService.description,
            duration_minutes: editingService.duration_minutes || 60,
            price: editingService.price || 0,
            is_active: true
          });
        if (error) throw error;
        toast.success('New discipline added to grid');
      }
      setIsModalOpen(false);
      fetchServices();
    } catch (err: any) {
      toast.error('Operation failed: ' + err.message);
    }
  };

  const toggleActive = async (id: string, current: boolean) => {
    const { error } = await supabase.from('services').update({ is_active: !current }).eq('id', id);
    if (!error) {
      toast.success(!current ? 'Program Activated' : 'Program Stealth Mode');
      fetchServices();
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-black italic tracking-tight mb-2 uppercase">TRAINING DISCIPLINES</h1>
          <p className="text-white/40 font-bold uppercase text-[10px] tracking-[0.3em]">Operational Program Management</p>
        </div>
        <button 
          onClick={() => {
            setEditingService({ name: '', description: '', duration_minutes: 60, price: 100 });
            setIsModalOpen(true);
          }}
          className="premium-button-primary flex items-center gap-2"
        >
          <Plus size={20} /> NEW PROGRAM
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          Array(3).fill(0).map((_, i) => <div key={i} className="h-64 bg-surface-brighter rounded-2xl animate-pulse" />)
        ) : services.map(service => (
          <div key={service.id} className={cn(
            "premium-card p-8 group relative overflow-hidden transition-all duration-300",
            !service.is_active && "opacity-50 grayscale"
          )}>
            {!service.is_active && (
              <div className="absolute top-4 left-4 bg-red-500/20 text-red-500 px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest border border-red-500/20 z-10 flex items-center gap-2">
                <EyeOff size={12} /> Inactive
              </div>
            )}
            
            <div className="flex justify-between items-start mb-8">
              <div className="w-14 h-14 bg-surface rounded-2xl flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                <Zap size={28} />
              </div>
              <div className="text-right">
                <div className="text-2xl font-black">{formatCurrency(service.price)}</div>
                <div className="text-[10px] uppercase font-bold text-white/40 tracking-widest">{service.duration_minutes} MINS</div>
              </div>
            </div>

            <h3 className="text-xl font-bold mb-3">{service.name}</h3>
            <p className="text-white/40 text-sm leading-relaxed mb-8 line-clamp-2">{service.description}</p>

            <div className="flex items-center gap-3 pt-6 border-t border-white/5">
              <button 
                onClick={() => {
                  setEditingService(service);
                  setIsModalOpen(true);
                }}
                className="flex-grow flex items-center justify-center gap-2 py-3 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold text-sm transition-all"
              >
                <Edit2 size={16} /> EDIT
              </button>
              <button 
                onClick={() => toggleActive(service.id, service.is_active)}
                className={cn(
                  "w-12 h-12 flex items-center justify-center rounded-xl transition-all",
                  service.is_active ? "bg-primary/10 text-primary hover:bg-primary hover:text-surface" : "bg-white/10 text-white/40 hover:bg-white/20"
                )}
                title={service.is_active ? 'Deactivate' : 'Activate'}
              >
                {service.is_active ? <Eye size={20} /> : <EyeOff size={20} />}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal / Panel */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-6">
          <div className="absolute inset-0 bg-surface/80 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="w-full max-w-xl bg-surface-brighter border border-white/5 rounded-3xl shadow-2xl relative z-10 overflow-hidden"
          >
            <div className="p-8 border-b border-white/5 flex items-center justify-between">
              <h2 className="text-2xl font-black italic tracking-tight">{editingService?.id ? 'UPGRADE PROTOCOL' : 'INITIALIZE PROGRAM'}</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-white/20 hover:text-white"><X size={24} /></button>
            </div>
            
            <form onSubmit={handleSave} className="p-8 space-y-6">
              <div className="grid grid-cols-1 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-2">Protocol Name</label>
                  <input 
                    type="text" 
                    required
                    value={editingService?.name || ''}
                    onChange={e => setEditingService({ ...editingService, name: e.target.value })}
                    className="w-full bg-surface border border-white/10 rounded-xl px-5 py-3 focus:border-primary focus:outline-none transition-colors"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-2">Mission Brief (Description)</label>
                  <textarea 
                    rows={3}
                    value={editingService?.description || ''}
                    onChange={e => setEditingService({ ...editingService, description: e.target.value })}
                    className="w-full bg-surface border border-white/10 rounded-xl px-5 py-3 focus:border-primary focus:outline-none transition-colors"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-2">Duration (Mins)</label>
                    <input 
                      type="number" 
                      required
                      value={editingService?.duration_minutes || 60}
                      onChange={e => setEditingService({ ...editingService, duration_minutes: parseInt(e.target.value) })}
                      className="w-full bg-surface border border-white/10 rounded-xl px-5 py-3 focus:border-primary focus:outline-none transition-colors"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-white/40 ml-2">Investment (Price)</label>
                    <input 
                      type="number" 
                      required
                      value={editingService?.price || 0}
                      onChange={e => setEditingService({ ...editingService, price: parseInt(e.target.value) })}
                      className="w-full bg-surface border border-white/10 rounded-xl px-5 py-3 focus:border-primary focus:outline-none transition-colors"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-6 border-t border-white/5 flex gap-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-grow py-4 rounded-xl border border-white/10 font-bold hover:bg-white/5">CANCEL</button>
                <button type="submit" className="flex-grow py-4 rounded-xl bg-primary text-surface font-black shadow-lg shadow-primary/20 flex items-center justify-center gap-2">
                  <Save size={18} /> DEPLOY UPDATE
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
