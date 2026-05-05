import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { supabase } from '@/src/lib/supabase';
import { cn, formatCurrency } from '@/src/lib/utils';
import type { Service, TrainerSettings, BusinessHour, BlockedDate, Appointment } from '@/src/types';
import { 
  addMinutes, 
  format, 
  isSameDay, 
  parseISO, 
  startOfDay, 
  addHours, 
  isAfter, 
  setHours, 
  setMinutes, 
  setSeconds,
  isEqual,
  parse as parseDate
} from 'date-fns';
import { ArrowLeft, Calendar, Check, ChevronRight, Clock, Info, User, Zap } from 'lucide-react';
import toast from 'react-hot-toast';

export default function BookingFlow({ settings }: { settings: TrainerSettings | null }) {
  const [step, setStep] = React.useState(1);
  const [services, setServices] = React.useState<Service[]>([]);
  const [selectedService, setSelectedService] = React.useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = React.useState<Date | null>(null);
  const [selectedSlot, setSelectedSlot] = React.useState<{ start: Date; end: Date } | null>(null);
  const [formData, setFormData] = React.useState({ fullName: '', email: '', phone: '', notes: '' });
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isSuccess, setIsSuccess] = React.useState(false);

  // Availability state
  const [businessHours, setBusinessHours] = React.useState<BusinessHour[]>([]);
  const [blockedDates, setBlockedDates] = React.useState<BlockedDate[]>([]);
  const [existingAppointments, setExistingAppointments] = React.useState<Appointment[]>([]);
  const [availableSlots, setAvailableSlots] = React.useState<{ start: Date; end: Date }[]>([]);

  React.useEffect(() => {
    // Check URL for service ID
    const urlParams = new URLSearchParams(window.location.hash.split('?')[1]);
    const serviceId = urlParams.get('service');

    Promise.all([
      supabase.from('services').select('*').eq('is_active', true),
      supabase.from('business_hours').select('*'),
      supabase.from('blocked_dates').select('*'),
      supabase.from('appointments').select('*').neq('status', 'cancelled'),
    ]).then(([resServices, resHours, resBlocked, resAppts]) => {
      setServices(resServices.data || []);
      setBusinessHours(resHours.data || []);
      setBlockedDates(resBlocked.data || []);
      setExistingAppointments(resAppts.data || []);

      if (serviceId && resServices.data) {
        const service = resServices.data.find(s => s.id === serviceId);
        if (service) setSelectedService(service);
      }
    });
  }, []);

  // Generate slots when date or service changes
  React.useEffect(() => {
    if (selectedDate && selectedService && businessHours.length > 0) {
      generateSlots();
    }
  }, [selectedDate, selectedService, businessHours, blockedDates, existingAppointments]);

  const generateSlots = () => {
    if (!selectedDate || !selectedService || !settings) return;

    const weekday = selectedDate.getDay();
    const schedule = businessHours.find(h => h.weekday === weekday);
    
    // Check if day is closed
    if (!schedule || !schedule.is_open) {
      setAvailableSlots([]);
      return;
    }

    // Check if date is blocked
    const isBlocked = blockedDates.some(b => isSameDay(parseISO(b.blocked_date), selectedDate));
    if (isBlocked) {
      setAvailableSlots([]);
      return;
    }

    const slots = [];
    const [startH, startM] = schedule.start_time.split(':').map(Number);
    const [endH, endM] = schedule.end_time.split(':').map(Number);

    let current = setSeconds(setMinutes(setHours(startOfDay(selectedDate), startH), startM), 0);
    const dayEnd = setSeconds(setMinutes(setHours(startOfDay(selectedDate), endH), endM), 0);

    const bookingNoticeTime = addHours(new Date(), settings.booking_notice_hours);

    while (isAfter(dayEnd, addMinutes(current, selectedService.duration_minutes)) || isEqual(dayEnd, addMinutes(current, selectedService.duration_minutes))) {
      const slotEnd = addMinutes(current, selectedService.duration_minutes);
      
      // Check booking notice
      const isTooSoon = !isAfter(current, bookingNoticeTime);

      // Check overlaps
      const isOverlapping = existingAppointments.some(appt => {
        if (!isSameDay(parseISO(appt.appointment_date), selectedDate)) return false;
        
        const [aStartH, aStartM] = appt.start_time.split(':').map(Number);
        const [aEndH, aEndM] = appt.end_time.split(':').map(Number);
        const apptStart = setSeconds(setMinutes(setHours(startOfDay(selectedDate), aStartH), aStartM), 0);
        const apptEnd = setSeconds(setMinutes(setHours(startOfDay(selectedDate), aEndH), aEndM), 0);

        // new_start < existing_end AND new_end > existing_start
        return isAfter(apptEnd, current) && isAfter(slotEnd, apptStart);
      });

      if (!isTooSoon && !isOverlapping) {
        slots.push({ start: new Date(current), end: new Date(slotEnd) });
      }

      current = addMinutes(current, settings.slot_interval_minutes);
    }

    setAvailableSlots(slots);
  };

  const handleBooking = async () => {
    if (!selectedService || !selectedDate || !selectedSlot) return;
    
    setIsSubmitting(true);
    try {
      const { error } = await supabase.from('appointments').insert({
        full_name: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        service_id: selectedService.id,
        appointment_date: format(selectedDate, 'yyyy-MM-dd'),
        start_time: format(selectedSlot.start, 'HH:mm:ss'),
        end_time: format(selectedSlot.end, 'HH:mm:ss'),
        notes: formData.notes,
        status: 'pending'
      });

      if (error) throw error;
      setIsSuccess(true);
      toast.success('Professional training session reserved!');
    } catch (err: any) {
      toast.error('Booking failed: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-surface flex items-center justify-center p-6 pt-32">
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-xl w-full premium-card p-12 text-center"
        >
          <div className="w-20 h-20 bg-primary rounded-full flex items-center justify-center mx-auto mb-8">
            <Check size={40} className="text-surface" />
          </div>
          <h1 className="text-4xl font-black mb-6 italic tracking-tight">MISSION DEPLOYED.</h1>
          <p className="text-white/60 mb-10 text-lg">
            Your session is pending confirmation. We've sent a summary to <span className="text-white font-bold">{formData.email}</span>.
          </p>

          <div className="bg-surface-muted rounded-2xl p-8 mb-10 text-left border border-white/5">
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-white/5">
              <div className="w-12 h-12 bg-surface rounded-xl flex items-center justify-center text-primary">
                <Calendar size={24} />
              </div>
              <div>
                <div className="text-xs uppercase tracking-widest font-bold text-white/40">Appointment</div>
                <div className="text-xl font-bold">{selectedService?.name}</div>
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center text-sm">
                <span className="text-white/40">Date</span>
                <span className="font-bold">{format(selectedDate!, 'MMMM do, yyyy')}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-white/40">Time</span>
                <span className="font-bold">{format(selectedSlot!.start, 'h:mm a')} - {format(selectedSlot!.end, 'h:mm a')}</span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-white/40">Client</span>
                <span className="font-bold">{formData.fullName}</span>
              </div>
            </div>
          </div>

          <button 
            onClick={() => window.location.hash = '#/'}
            className="premium-button-primary w-full"
          >
            Return to Headquarters
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface pt-32 pb-20 px-6">
      <div className="container mx-auto max-w-5xl">
        {/* Progress Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-16">
          <div>
            <h1 className="text-4xl font-black italic tracking-tight mb-2">RESERVE <span className="text-primary italic">SESSION</span></h1>
            <p className="text-white/50 uppercase text-xs tracking-[0.2em] font-bold">Step {step} of 3 • {step === 1 ? 'Select Discipline' : step === 2 ? 'Temporal Sync' : 'Final Protocol'}</p>
          </div>
          <div className="flex gap-2">
            {[1, 2, 3].map(i => (
              <div 
                key={i} 
                className={cn(
                  "h-2 rounded-full transition-all duration-500",
                  step === i ? "w-12 bg-primary" : step > i ? "w-6 bg-white/20" : "w-2 bg-white/5"
                )} 
              />
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
          {/* Main Flow */}
          <div className="lg:col-span-2">
            <AnimatePresence mode="wait">
              {step === 1 && (
                <motion.div 
                  key="step1"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-6"
                >
                  <h3 className="text-xl font-bold flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary italic">01</div>
                    SELECT YOUR DISCIPLINE
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {services.map(service => (
                      <button
                        key={service.id}
                        onClick={() => {
                          setSelectedService(service);
                          setStep(2);
                        }}
                        className={cn(
                          "premium-card p-6 text-left group transition-all duration-300",
                          selectedService?.id === service.id ? "border-primary bg-primary/5" : "hover:border-white/20"
                        )}
                      >
                        <div className="flex justify-between items-start mb-6">
                          <div className={cn(
                            "w-12 h-12 rounded-xl flex items-center justify-center transition-colors",
                            selectedService?.id === service.id ? "bg-primary text-surface" : "bg-surface-muted text-white/50 group-hover:text-primary"
                          )}>
                            < Zap size={24} />
                          </div>
                          <div className="text-lg font-black">{formatCurrency(service.price)}</div>
                        </div>
                        <h4 className="text-xl font-bold mb-2">{service.name}</h4>
                        <div className="text-white/40 text-sm mb-4 line-clamp-2">{service.description}</div>
                        <div className="flex items-center gap-2 text-xs font-bold text-white/30 tracking-widest uppercase">
                          <Clock size={14} />
                          <span>{service.duration_minutes} Minutes</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div 
                  key="step2"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-12"
                >
                  <div>
                    <h3 className="text-xl font-bold flex items-center gap-3 mb-8">
                      <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary italic">02</div>
                      TEMPORAL SYNC
                    </h3>
                    <div className="flex gap-4 overflow-x-auto pb-4 no-scrollbar">
                      {Array(14).fill(0).map((_, i) => {
                        const date = new Date();
                        date.setDate(date.getDate() + i);
                        const isSelected = selectedDate && isSameDay(date, selectedDate);
                        return (
                          <button
                            key={i}
                            onClick={() => setSelectedDate(date)}
                            className={cn(
                              "shrink-0 w-24 h-28 rounded-2xl border flex flex-col items-center justify-center transition-all",
                              isSelected ? "bg-primary border-primary text-surface scale-105 shadow-[0_0_20px_rgba(190,242,39,0.2)]" : "bg-surface-brighter border-white/5 hover:border-white/20 text-white"
                            )}
                          >
                            <span className={cn("text-[10px] font-black uppercase tracking-widest mb-2 opacity-60", isSelected && "opacity-100")}>{format(date, 'EEE')}</span>
                            <span className="text-2xl font-black leading-none">{format(date, 'd')}</span>
                            <span className={cn("text-[10px] font-black uppercase tracking-widest mt-2 opacity-60", isSelected && "opacity-100")}>{format(date, 'MMM')}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    {selectedDate ? (
                      <div>
                        <h4 className="text-sm font-bold text-white/40 uppercase tracking-[0.2em] mb-6">Available Time Windows</h4>
                        {availableSlots.length > 0 ? (
                          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                            {availableSlots.map((slot, i) => {
                              const isSelected = selectedSlot && isEqual(slot.start, selectedSlot.start);
                              return (
                                <button
                                  key={i}
                                  onClick={() => setSelectedSlot(slot)}
                                  className={cn(
                                    "py-4 rounded-xl border font-bold text-sm transition-all",
                                    isSelected ? "bg-primary border-primary text-surface" : "bg-surface-muted border-white/5 hover:border-primary/50 text-white"
                                  )}
                                >
                                  {format(slot.start, 'h:mm a')}
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="bg-surface-muted border border-white/5 p-8 rounded-2xl text-center">
                            <Info className="mx-auto text-primary mb-4" size={32} />
                            <p className="text-white/60">No deployment windows available for this date.</p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-center py-12 border-2 border-dashed border-white/5 rounded-[2rem]">
                        <p className="text-white/30 font-bold uppercase tracking-widest">Select a date to scan availability</p>
                      </div>
                    )}
                  </div>

                  <div className="flex justify-between items-center pt-8 border-t border-white/5">
                    <button onClick={() => setStep(1)} className="text-white/50 font-bold hover:text-white flex items-center gap-2">
                       <ArrowLeft size={18} /> BACK
                    </button>
                    <button 
                      disabled={!selectedSlot}
                      onClick={() => setStep(3)}
                      className="premium-button-primary disabled:opacity-30 disabled:pointer-events-none"
                    >
                      CONTINUE TO FINAL PROTOCOL
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div 
                  key="step3"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-8"
                >
                  <h3 className="text-xl font-bold flex items-center gap-3 mb-8">
                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary italic">03</div>
                    CLIENT AUTHENTICATION
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-white/40 block ml-2">Full Name</label>
                      <input 
                        type="text" 
                        required
                        placeholder="John Doe"
                        value={formData.fullName}
                        onChange={e => setFormData({ ...formData, fullName: e.target.value })}
                        className="w-full bg-surface-brighter border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:border-primary transition-colors text-white"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-white/40 block ml-2">Email Identity</label>
                      <input 
                        type="email" 
                        required
                        placeholder="john@example.com"
                        value={formData.email}
                        onChange={e => setFormData({ ...formData, email: e.target.value })}
                        className="w-full bg-surface-brighter border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:border-primary transition-colors text-white"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-white/40 block ml-2">Secure Link (Phone)</label>
                      <input 
                        type="tel" 
                        required
                        placeholder="+1 (555) 000-0000"
                        value={formData.phone}
                        onChange={e => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full bg-surface-brighter border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:border-primary transition-colors text-white"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-white/40 block ml-2">Special Directives (Notes)</label>
                      <input 
                        type="text" 
                        placeholder="Injuries, goals, or focus areas..."
                        value={formData.notes}
                        onChange={e => setFormData({ ...formData, notes: e.target.value })}
                        className="w-full bg-surface-brighter border border-white/10 rounded-2xl px-6 py-4 focus:outline-none focus:border-primary transition-colors text-white"
                      />
                    </div>
                  </div>

                  <div className="pt-8 flex flex-col gap-6">
                    <p className="text-white/40 text-xs text-center leading-relaxed">
                      By proceeding, you agree to our standard training protocols and 24-hour mission cancellation policy.
                    </p>
                    <div className="flex justify-between items-center pt-8 border-t border-white/5">
                      <button onClick={() => setStep(2)} className="text-white/50 font-bold hover:text-white flex items-center gap-2">
                        <ArrowLeft size={18} /> BACK
                      </button>
                      <button 
                        onClick={handleBooking}
                        disabled={isSubmitting || !formData.fullName || !formData.email || !formData.phone}
                        className="premium-button-primary min-w-[200px]"
                      >
                        {isSubmitting ? 'ENCRYPTING MISSION...' : 'DEPLOY BOOKING'}
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Sidebar Summary */}
          <div className="lg:sticky lg:top-32 space-y-6">
            <div className="premium-card p-8 border-primary/20 bg-primary/5">
              <h4 className="text-sm font-black uppercase tracking-[0.2em] mb-8 border-b border-white/5 pb-4">Session Manifest</h4>
              
              <div className="space-y-8">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-surface rounded-xl flex items-center justify-center text-primary shrink-0">
                    <Zap size={20} />
                  </div>
                  <div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-1">Service</div>
                    <div className="font-bold">{selectedService?.name || '---'}</div>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-surface rounded-xl flex items-center justify-center text-primary shrink-0">
                    <Calendar size={20} />
                  </div>
                  <div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-1">Deployment Date</div>
                    <div className="font-bold">{selectedDate ? format(selectedDate, 'MMM do, yyyy') : '---'}</div>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-surface rounded-xl flex items-center justify-center text-primary shrink-0">
                    <Clock size={20} />
                  </div>
                  <div>
                    <div className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-1">Temporal Window</div>
                    <div className="font-bold">
                      {selectedSlot ? `${format(selectedSlot.start, 'h:mm a')} - ${format(selectedSlot.end, 'h:mm a')}` : '---'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-12 pt-8 border-t border-white/10 flex justify-between items-end">
                <div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-white/40 mb-1">Investment</div>
                  <div className="text-3xl font-black">{selectedService ? formatCurrency(selectedService.price) : '--'}</div>
                </div>
                <div className="text-[10px] font-black uppercase tracking-widest text-primary text-right">Includes Tax</div>
              </div>
            </div>

            <div className="bg-surface-brighter rounded-2xl p-6 border border-white/5 flex items-center gap-4">
              <div className="w-10 h-10 rounded-full border border-primary overflow-hidden shrink-0">
                 <img 
                  src="https://plus.unsplash.com/premium_photo-1681254332903-88846399121a?auto=format&fit=crop&q=80&w=150&h=150" 
                  alt="Trainer" 
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <div className="text-xs font-bold leading-none">{settings?.trainer_name || 'Coach Vanguard'}</div>
                <div className="text-[10px] text-white/40 mt-1 uppercase tracking-widest">Head Performance Coach</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
