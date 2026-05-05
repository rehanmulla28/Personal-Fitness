import React from 'react';
import { supabase } from '@/src/lib/supabase';
import { Dumbbell, Lock, Mail } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminLogin() {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    try {
      const { data: { user }, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;
      if (!user) throw new Error('No user returned');

      // AuthContext will handle the admin check and redirection
      toast.success('Analyzing credentials...');
    } catch (err: any) {
      toast.error(err.message || 'Authentication failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface flex items-center justify-center p-6 relative overflow-hidden">
      {/* Background visual accents */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 blur-[120px] rounded-full -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-96 h-96 bg-accent/5 blur-[120px] rounded-full translate-y-1/2 -translate-x-1/2" />
      
      <div className="max-w-md w-full relative z-10">
        <div className="text-center mb-12">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-[0_0_40px_rgba(190,242,39,0.2)]">
            <Dumbbell size={32} className="text-surface" />
          </div>
          <h1 className="text-3xl font-black italic tracking-tight mb-2 uppercase">COMMAND CENTER</h1>
          <p className="text-white/40 font-bold uppercase text-[10px] tracking-[0.3em]">Vanguard Management Protocol</p>
        </div>

        <form onSubmit={handleLogin} className="premium-card p-10 space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-white/40 block ml-2">Secure Identifier</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
              <input 
                type="email" 
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="admin@vanguard.fit"
                className="w-full bg-surface border border-white/10 rounded-xl pl-12 pr-6 py-4 focus:outline-none focus:border-primary transition-colors"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-black uppercase tracking-widest text-white/40 block ml-2">Access Key</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
              <input 
                type="password" 
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-surface border border-white/10 rounded-xl pl-12 pr-6 py-4 focus:outline-none focus:border-primary transition-colors"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={isSubmitting}
            className="premium-button-primary w-full py-4 text-sm tracking-widest"
          >
            {isSubmitting ? 'VERIFYING...' : 'INITIATE ACCESS'}
          </button>

          <div className="text-center pt-4">
            <a href="#/" className="text-xs font-bold text-white/20 hover:text-white transition-colors uppercase tracking-widest">
              Return to Public Grid
            </a>
          </div>
        </form>
      </div>
    </div>
  );
}
