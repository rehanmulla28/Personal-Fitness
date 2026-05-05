import React from 'react';
import { Dumbbell, Instagram, Twitter, Mail, Phone, MapPin } from 'lucide-react';
import type { TrainerSettings } from '@/src/types';

export default function Footer({ settings }: { settings: TrainerSettings | null }) {
  return (
    <footer id="contact" className="bg-surface-brighter pt-24 pb-12 border-t border-white/5">
      <div className="container mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 bg-primary rounded flex items-center justify-center">
                <Dumbbell className="text-surface w-5 h-5" />
              </div>
              <span className="text-xl font-black tracking-tighter">VANGUARD</span>
            </div>
            <p className="text-white/50 mb-6 leading-relaxed">
              Elite personal training for dedicated individuals. Real coaching, real science, real results.
            </p>
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 rounded-lg bg-surface flex items-center justify-center hover:bg-primary hover:text-surface transition-all">
                <Instagram size={20} />
              </a>
              <a href="#" className="w-10 h-10 rounded-lg bg-surface flex items-center justify-center hover:bg-primary hover:text-surface transition-all">
                <Twitter size={20} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-lg font-bold mb-6">Explore</h4>
            <ul className="space-y-4 text-white/50">
              <li><a href="#/" className="hover:text-primary transition-colors">Home</a></li>
              <li><a href="#services" className="hover:text-primary transition-colors">Services</a></li>
              <li><a href="#about" className="hover:text-primary transition-colors">About</a></li>
              <li><a href="#/book" className="hover:text-primary transition-colors">Book Now</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-bold mb-6">Contact</h4>
            <ul className="space-y-4 text-white/50">
              <li className="flex items-center gap-3">
                <Mail size={18} className="text-primary" />
                <span>{settings?.trainer_email || 'coaching@vanguard.fit'}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={18} className="text-primary" />
                <span>{settings?.trainer_phone || '+1 (555) 000-0000'}</span>
              </li>
              <li className="flex items-center gap-3">
                <MapPin size={18} className="text-primary" />
                <span>{settings?.trainer_address || 'Elite Performance Hub, LA'}</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-lg font-bold mb-6">Newsletter</h4>
            <p className="text-white/50 mb-4 text-sm">Join the elite for weekly training insights.</p>
            <form className="relative">
              <input 
                type="email" 
                placeholder="Email address"
                className="w-full bg-surface border border-white/10 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-primary transition-colors"
              />
              <button className="absolute right-2 top-1.5 bg-primary text-surface p-1.5 rounded-lg hover:bg-white transition-colors">
                <Mail size={16} />
              </button>
            </form>
          </div>
        </div>

        <div className="pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-white/30">
          <p>© 2026 Vanguard Fitness. All rights reserved.</p>
          <div className="flex gap-8">
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
            <a href="#/admin" className="hover:text-white transition-colors">Admin Portal</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
