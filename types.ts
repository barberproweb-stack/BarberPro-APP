
export type UserRole = 'ADMIN' | 'BARBER';

export interface DaySchedule {
  dayIndex: number; // 0 (Dom) a 6 (Sab)
  enabled: boolean;
  start: string; // HH:mm
  end: string;   // HH:mm
}

export interface BlockedPeriod {
  id: string;
  start: string; // ISO Date String (Solo fecha YYYY-MM-DD)
  end: string;   // ISO Date String (Solo fecha YYYY-MM-DD)
  reason: string;
}

export interface WorkingHours {
  daily: DaySchedule[];
  breakStart?: string;
  breakEnd?: string;
  blockedPeriods: BlockedPeriod[];
}

export interface ShopSettings {
  name: string;
  address: string;
  bannerUrl: string;
  instagramUrl?: string;
  facebookUrl?: string;
  whatsappNumber?: string;
  tiktokUrl?: string;
}

export interface Barber {
  id: string;
  name: string;
  email: string;
  photoUrl: string;
  bio: string;
  shopName: string;
  services: Service[];
  bookingSlug: string;
  primaryColor?: string;
  secondaryColor?: string;
  workingHours?: WorkingHours;
  instagramUrl?: string;
  facebookUrl?: string;
  whatsappNumber?: string;
  tiktokUrl?: string;
}

export interface Service {
  id: string;
  name: string;
  price: number;
  durationMinutes: number;
  description: string;
}

export interface Appointment {
  id: string;
  barberId: string;
  serviceId: string;
  clientName: string;
  clientPhone: string;
  date: string; // ISO String
  status: 'PENDING' | 'CONFIRMED' | 'CANCELLED';
}

export interface Notification {
  id: string;
  barberId: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'BOOKING' | 'CANCELLATION' | 'SYSTEM';
}

export interface AppState {
  currentUser: Barber | null;
  role: UserRole | null;
  barbers: Barber[];
  appointments: Appointment[];
  shopSettings: ShopSettings;
  notifications: Notification[];
}

// Interfaces de Analítica
export interface BusinessStats {
  revenue: {
    today: number;
    week: number;
    month: number;
  };
  serviceRanking: {
    name: string;
    count: number;
    revenue: number;
  }[];
  teamMetrics: {
    barberId: string;
    barberName: string;
    totalAppointments: number;
    revenue: number;
    occupancyRate: number; // Porcentaje
  }[];
  rushHours: {
    hour: number;
    count: number;
  }[];
  retention: {
    rate: number; // Porcentaje
    totalClients: number;
    recurringClients: number;
  };
}
