
import { Barber, Service, Appointment, WorkingHours } from './types';

export const DEFAULT_WORKING_HOURS: WorkingHours = {
  daily: [
    { dayIndex: 0, enabled: false, start: '09:00', end: '18:00' }, // Domingo
    { dayIndex: 1, enabled: true, start: '09:00', end: '20:00' },
    { dayIndex: 2, enabled: true, start: '09:00', end: '20:00' },
    { dayIndex: 3, enabled: true, start: '09:00', end: '20:00' },
    { dayIndex: 4, enabled: true, start: '09:00', end: '20:00' },
    { dayIndex: 5, enabled: true, start: '09:00', end: '20:00' },
    { dayIndex: 6, enabled: true, start: '09:00', end: '16:00' }, // Sábado medio día
  ],
  breakStart: '13:00',
  breakEnd: '14:00',
  blockedPeriods: []
};

export const INITIAL_SERVICES: Service[] = [
  { id: '1', name: 'Corte de Cabello', price: 15000, durationMinutes: 30, description: 'Corte clásico o moderno a tijera o máquina.' },
  { id: '2', name: 'Barba Completa', price: 10000, durationMinutes: 20, description: 'Perfilado y recorte de barba con toalla caliente.' },
  { id: '3', name: 'Combo Imperial', price: 22000, durationMinutes: 50, description: 'Corte de cabello + Barba + Lavado premium.' },
];

export const MOCK_BARBERS: Barber[] = [
  {
    id: 'barber-1',
    name: 'Carlos Rodriguez',
    email: 'carlos@barber.pro',
    photoUrl: 'https://picsum.photos/seed/barber1/400/400',
    bio: 'Experto en degradados y cortes urbanos con 10 años de trayectoria.',
    shopName: 'Elite Barber Studio',
    services: INITIAL_SERVICES,
    bookingSlug: 'carlos-pro',
    primaryColor: '#f59e0b',
    secondaryColor: '#d97706',
    workingHours: DEFAULT_WORKING_HOURS
  },
  {
    id: 'barber-2',
    name: 'Mateo Silva',
    email: 'mateo@barber.pro',
    photoUrl: 'https://picsum.photos/seed/barber2/400/400',
    bio: 'Especialista en estilos clásicos y afeitado tradicional.',
    shopName: 'Old School Barbers',
    services: INITIAL_SERVICES,
    bookingSlug: 'mateo-classic',
    primaryColor: '#0ea5e9',
    secondaryColor: '#0284c7',
    workingHours: DEFAULT_WORKING_HOURS
  }
];

export const MOCK_APPOINTMENTS: Appointment[] = [
  {
    id: 'app-1',
    barberId: 'barber-1',
    serviceId: '1',
    clientName: 'Juan Perez',
    clientPhone: '+56912345678',
    date: new Date().toISOString(),
    status: 'CONFIRMED'
  }
];
