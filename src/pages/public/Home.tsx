import React from 'react';
import { motion } from 'motion/react';
import { supabase } from '@/src/lib/supabase';
import type { Service, TrainerSettings } from '@/src/types';
import { formatCurrency } from '@/src/lib/utils';
import { ArrowRight, CheckCircle2, ShieldCheck, Target, Zap } from 'lucide-react';

const IMAGES = {
  hero: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&q=80&w=2070',
  coaching: 'https://images.unsplash.com/photo-1571019613531-fbea97794452?auto=format&fit=crop&q=80&w=1920',
  service1: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&q=80&w=800',
  service2: 'https://images.unsplash.com/photo-1601422407692-ec4eeec1d9b3?auto=format&fit=crop&q=80&w=800',
  service3: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=800',
};

export default function Home({ settings }: { settings: TrainerSettings | null }) {
  const [services, setServices] = React.useState<Service[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    supabase
      .from('services')
      .select('*')
      .eq('is_active', true)
      .then(({ data }) => {
        setServices(data || []);
        setLoading(false);
      });
  }, []);

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center pt-24 pb-20">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/80 to-transparent z-10" />
          <img 
            src={IMAGES.hero} 
            alt="Elite Training" 
            className="w-full h-full object-cover"
          />
        </div>

        <div className="container mx-auto px-6 relative z-20">
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-2 mb-8">
              <Zap className="text-primary w-4 h-4" />
              <span className="text-primary font-bold text-xs uppercase tracking-widest">Master Your Mechanics</span>
            </div>
            
            <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter leading-none mb-8">
              ELITE COACHING <br />
              <span className="text-primary">NO EXCUSES.</span>
            </h1>
            
            <p className="text-xl text-white/70 mb-10 leading-relaxed max-w-xl">
              High-performance coaching designed for those who demand more from themselves. 
              Led by <span className="text-white font-bold">{settings?.trainer_name || 'Coach Vanguard'}</span>.
            </p>

            <div className="flex flex-col sm:flex-row gap-6">
              <a href="#/book" className="premium-button-primary px-10 py-5 text-lg flex items-center justify-center gap-2">
                Start Your Journey <ArrowRight size={20} />
              </a>
              <a href="#services" className="premium-button-outline px-10 py-5 text-lg flex items-center justify-center">
                Explore Services
              </a>
            </div>

            <div className="mt-16 flex items-center gap-12 text-white/40">
              <div className="flex items-center gap-2">
                <ShieldCheck size={20} className="text-primary" />
                <span className="text-xs font-bold uppercase tracking-widest">Science Backed</span>
              </div>
              <div className="flex items-center gap-2">
                <Target size={20} className="text-primary" />
                <span className="text-xs font-bold uppercase tracking-widest">Goal Oriented</span>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats Section */}
      <div className="bg-primary py-12 relative z-30">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { label: 'Athletes Trained', val: '500+' },
              { label: 'Global Programs', val: '12' },
              { label: 'Success Rate', val: '98%' },
              { label: 'Years Experience', val: '10+' },
            ].map((stat, i) => (
              <div key={i} className="text-surface text-center">
                <div className="text-4xl font-black leading-none mb-1">{stat.val}</div>
                <div className="text-xs font-bold uppercase tracking-widest opacity-70">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Services Section */}
      <section id="services" className="py-32 bg-surface">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row justify-between items-end gap-8 mb-20">
            <div className="max-w-2xl">
              <h2 className="text-5xl md:text-6xl font-black italic mb-6">COACHING <span className="text-primary">PROGRAMS</span></h2>
              <p className="text-white/50 text-lg leading-relaxed">
                Precision-engineered training protocols adapted to your specific physiological needs and athletic goals.
              </p>
            </div>
            <a href="#/book" className="text-primary font-bold flex items-center gap-2 hover:translate-x-2 transition-transform">
              View All Slots <ArrowRight size={18} />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {loading ? (
              Array(3).fill(0).map((_, i) => (
                <div key={i} className="h-96 w-full rounded-2xl bg-surface-brighter animate-pulse" />
              ))
            ) : (
              services.map((service, idx) => (
                <motion.div
                  key={service.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  viewport={{ once: true }}
                  className="group premium-card overflow-hidden hover:border-primary/30 transition-all duration-500"
                >
                  <div className="aspect-video overflow-hidden relative">
                    <div className="absolute inset-0 bg-gradient-to-t from-surface-brighter via-transparent to-transparent z-10" />
                    <img 
                      src={idx === 0 ? IMAGES.service1 : idx === 1 ? IMAGES.service2 : IMAGES.service3} 
                      alt={service.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                    />
                    <div className="absolute top-4 right-4 z-20">
                      <div className="bg-primary text-surface font-black px-3 py-1 rounded-lg text-sm">
                        {formatCurrency(service.price)}
                      </div>
                    </div>
                  </div>
                  <div className="p-8">
                    <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest mb-4">
                      <Zap size={14} />
                      <span>{service.duration_minutes} MIN SESSION</span>
                    </div>
                    <h3 className="text-2xl font-black mb-4 group-hover:text-primary transition-colors">{service.name}</h3>
                    <p className="text-white/50 text-sm leading-relaxed mb-8">
                      {service.description}
                    </p>
                    <a href={`#/book?service=${service.id}`} className="premium-button-outline w-full flex items-center justify-center gap-2 group-hover:bg-primary group-hover:text-surface">
                      Reserve Slot <ArrowRight size={16} />
                    </a>
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-32 bg-surface-muted relative overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div className="relative">
              <div className="absolute -top-10 -left-10 w-40 h-40 bg-primary/20 blur-3xl rounded-full" />
              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-accent/20 blur-3xl rounded-full" />
              <div className="relative z-10 rounded-2xl overflow-hidden shadow-2xl border border-white/5">
                <img 
                  src={IMAGES.coaching} 
                  alt="Trainer in Action" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-surface p-8 rounded-2xl shadow-2xl border border-white/5 z-20 hidden md:block">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center font-black text-surface text-2xl">
                    10
                  </div>
                  <div>
                    <div className="text-white font-bold leading-none">Years of</div>
                    <div className="text-white/50 text-xs uppercase tracking-widest leading-none mt-1">Excellence</div>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-5xl md:text-6xl font-black italic mb-10 leading-tight">
                MORE THAN <br />
                <span className="text-primary italic">A WORKOUT.</span>
              </h2>
              
              <div className="space-y-10">
                {[
                  {
                    title: 'Strategic Progression',
                    desc: 'We don\'t just lift. We follow metabolic and neurological training blocks designed for your growth.',
                    icon: <Target className="text-primary" />,
                  },
                  {
                    title: 'Sustainable Strength',
                    desc: 'Safe, repeatable techniques that build a foundation for high-performance longevity.',
                    icon: <ShieldCheck className="text-primary" />,
                  },
                  {
                    title: 'Absolute Accountability',
                    desc: 'Direct, honest feedback. I won\'t tell you what you want to hear, I\'ll tell you what you need to hear.',
                    icon: <CheckCircle2 className="text-primary" />,
                  },
                ].map((item, i) => (
                  <div key={i} className="flex gap-6">
                    <div className="shrink-0 w-14 h-14 rounded-2xl bg-surface flex items-center justify-center border border-white/5">
                      {item.icon}
                    </div>
                    <div>
                      <h4 className="text-xl font-bold mb-2">{item.title}</h4>
                      <p className="text-white/50 leading-relaxed max-w-md">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-16 flex items-center gap-6">
                <img 
                  src="https://plus.unsplash.com/premium_photo-1681254332903-88846399121a?auto=format&fit=crop&q=80&w=150&h=150" 
                  alt="Trainer Signature" 
                  className="w-16 h-16 rounded-full border-2 border-primary object-cover"
                />
                <div>
                  <div className="text-xl font-black tracking-tight">{settings?.trainer_name || 'Coach Vanguard'}</div>
                  <div className="text-primary text-xs font-bold uppercase tracking-widest">Head Performance Coach</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 relative">
        <div className="container mx-auto px-6">
          <div className="bg-primary rounded-[3rem] p-12 md:p-24 text-surface text-center overflow-hidden relative">
            <div className="absolute inset-0 opacity-10 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] pointer-events-none" />
            <div className="relative z-10">
              <h2 className="text-5xl md:text-7xl font-black italic mb-8 tracking-tighter">STOP WAITING. <br /> START WINNING.</h2>
              <p className="text-surface/70 text-xl font-medium mb-12 max-w-2xl mx-auto">
                The best time to start was yesterday. The second best time is right now. 
                Claim your transformation today.
              </p>
              <a href="#/book" className="inline-flex bg-surface text-white px-12 py-6 rounded-2xl font-black text-xl hover:bg-white hover:text-surface transition-all duration-300 shadow-2xl">
                BOOK YOUR FIRST SESSION
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
