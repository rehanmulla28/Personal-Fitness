export type Service = {
  id: string;
  name: string;
  description: string;
  duration_minutes: number;
  price: number;
  is_active: boolean;
  created_at: string;
};

export type AppointmentStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export type Appointment = {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  service_id: string;
  appointment_date: string; // YYYY-MM-DD
  start_time: string; // HH:mm:ss
  end_time: string; // HH:mm:ss
  status: AppointmentStatus;
  notes: string | null;
  created_at: string;
  service?: Service; // Joined data
};

export type BusinessHour = {
  id: string;
  weekday: number; // 0-6 (Sunday-Saturday)
  is_open: boolean;
  start_time: string;
  end_time: string;
};

export type BlockedDate = {
  id: string;
  blocked_date: string;
  reason: string;
  created_at: string;
};

export type TrainerSettings = {
  id: string;
  trainer_name: string;
  trainer_email: string;
  trainer_phone: string;
  trainer_address: string;
  slot_interval_minutes: number;
  booking_notice_hours: number;
  created_at: string;
};

export type AdminUser = {
  id: string;
  user_id: string;
  created_at: string;
};
