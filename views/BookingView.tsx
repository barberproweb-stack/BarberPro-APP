
import React, { useState, useEffect, useMemo } from 'react';
import { Barber, Service, Appointment, ShopSettings } from '../types';
import { format, addDays, isSameDay, parse, addMinutes, set, parseISO, isWithinInterval } from 'date-fns';
import { formatChilean, getChileanToday, getChileanDate } from '../utils/dateUtils';
import { es } from 'date-fns/locale';
import { ChevronRight, Calendar, Clock, CheckCircle2, MapPin, Mail, Navigation, CalendarX, Instagram, Facebook, MessageCircle } from 'lucide-react';
import { generateConfirmationEmails } from '../services/geminiService';

interface BookingViewProps {
  barbers: Barber[];
  shopSettings: ShopSettings;
  onBook: (appointment: Appointment) => void;
  preselectedBarberSlug?: string;
}

const BookingView: React.FC<BookingViewProps> = ({ barbers, shopSettings, onBook, preselectedBarberSlug }) => {
  const [selectedBarber, setSelectedBarber] = useState<Barber | null>(null);
  const [step, setStep] = useState<'barber' | 'service' | 'dateTime' | 'details' | 'sending' | 'success'>('barber');
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date>(getChileanToday());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [clientInfo, setClientInfo] = useState({ name: '', phone: '', email: '' });

  const primaryColor = selectedBarber?.primaryColor || '#f59e0b';
  const secondaryColor = selectedBarber?.secondaryColor || '#d97706';

  // Redes sociales dinámicas: Prioriza barbero, luego tienda
  const socialLinks = useMemo(() => {
    return {
      instagram: selectedBarber?.instagramUrl || shopSettings.instagramUrl,
      facebook: selectedBarber?.facebookUrl || shopSettings.facebookUrl,
      whatsapp: selectedBarber?.whatsappNumber || shopSettings.whatsappNumber,
    };
  }, [selectedBarber, shopSettings]);

  useEffect(() => {
    if (preselectedBarberSlug) {
      const barber = barbers.find(b => b.bookingSlug === preselectedBarberSlug);
      if (barber) {
        setSelectedBarber(barber);
        setStep('service');
      }
    }
  }, [preselectedBarberSlug, barbers]);

  const dates = useMemo(() => {
    const today = getChileanToday();
    return Array.from({ length: 30 }, (_, i) => addDays(today, i));
  }, []);

  const isBarberAvailableOnDate = useMemo(() => {
    if (!selectedBarber || !selectedBarber.workingHours) return false;
    const { daily, blockedPeriods = [] } = selectedBarber.workingHours;
    const dayOfWeek = selectedDate.getDay();
    const dayConfig = daily.find(d => d.dayIndex === dayOfWeek);
    if (!dayConfig || !dayConfig.enabled) return false;
    const isBlocked = blockedPeriods.some(period => {
      const blockStart = getChileanDate(period.start + 'T00:00:00');
      const blockEnd = getChileanDate(period.end + 'T23:59:59');
      return isWithinInterval(selectedDate, { start: blockStart, end: blockEnd });
    });
    return !isBlocked;
  }, [selectedBarber, selectedDate]);

  const timeSlots = useMemo(() => {
    if (!selectedBarber || !selectedBarber.workingHours || !isBarberAvailableOnDate) return [];
    const { daily, breakStart, breakEnd } = selectedBarber.workingHours;
    const dayOfWeek = selectedDate.getDay();
    const dayConfig = daily.find(d => d.dayIndex === dayOfWeek)!;
    const slots: string[] = [];
    let current = parse(dayConfig.start, 'HH:mm', selectedDate);
    const endTime = parse(dayConfig.end, 'HH:mm', selectedDate);
    const breakS = breakStart ? parse(breakStart, 'HH:mm', selectedDate) : null;
    const breakE = breakEnd ? parse(breakEnd, 'HH:mm', selectedDate) : null;
    while (current < endTime) {
      const timeStr = format(current, 'HH:mm');
      let isBreak = false;
      if (breakS && breakE) isBreak = current >= breakS && current < breakE;
      if (!isBreak) slots.push(timeStr);
      current = addMinutes(current, 30);
    }
    return slots;
  }, [selectedBarber, selectedDate, isBarberAvailableOnDate]);

  const handleBarberSelect = (barber: Barber) => {
    setSelectedBarber(barber);
    setStep('service');
  };

  const handleServiceSelect = (service: Service) => {
    setSelectedService(service);
    setStep('dateTime');
  };

  const handleGetDirections = () => {
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(shopSettings.address)}`, '_blank');
  };

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBarber || !selectedService || !selectedTime) return;
    setStep('sending');
    const formattedDate = formatChilean(selectedDate, "EEEE d 'de' MMMM") + ` a las ${selectedTime}`;
    await generateConfirmationEmails(selectedBarber.name, clientInfo.name, selectedService.name, formattedDate);
    const [hours, mins] = selectedTime.split(':').map(Number);
    const appointmentDate = getChileanDate(selectedDate);
    appointmentDate.setHours(hours, mins, 0, 0);
    const newAppointment: Appointment = {
      id: Math.random().toString(36).substr(2, 9),
      barberId: selectedBarber.id,
      serviceId: selectedService.id,
      clientName: clientInfo.name,
      clientPhone: clientInfo.phone,
      date: appointmentDate.toISOString(),
      status: 'PENDING',
    };
    onBook(newAppointment);
    setStep('success');
  };

  if (step === 'sending') {
    return (
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-6 text-white text-center">
        <div className="relative mb-8">
          <div style={{ borderColor: `${primaryColor}20`, borderTopColor: primaryColor }} className="w-24 h-24 border-4 rounded-full animate-spin"></div>
          <Mail style={{ color: primaryColor }} className="absolute inset-0 m-auto animate-pulse" size={32} />
        </div>
        <h2 className="text-2xl font-black mb-2 tracking-tight">Cerrando Reserva</h2>
        <p className="text-slate-400 max-w-xs text-sm font-medium">Notificando al barbero y preparando tu ticket...</p>
      </div>
    );
  }

  if (step === 'success') {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-6">
        <div className="bg-white w-full max-w-md rounded-[3rem] p-10 text-center shadow-2xl border border-slate-100 animate-in zoom-in duration-500">
          <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner"><CheckCircle2 size={56} /></div>
          <h2 className="text-3xl font-black text-slate-900 mb-4 tracking-tight">¡Confirmado!</h2>
          <div className="space-y-4 mb-10">
            <p className="text-slate-500 leading-relaxed font-medium">Reserva finalizada con <span className="font-bold text-slate-800">{selectedBarber?.name}</span>. Te esperamos.</p>
          </div>
          <button onClick={() => { setStep('barber'); setSelectedBarber(null); setSelectedService(null); }} className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black hover:bg-slate-800 transition-all shadow-xl active:scale-95 uppercase tracking-widest text-sm">ENTENDIDO</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-slate-900 text-white relative overflow-hidden h-[340px] flex flex-col items-center justify-center">
        <div className="absolute inset-0 opacity-40">
          <img src={shopSettings.bannerUrl} className="w-full h-full object-cover" alt="Background" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-slate-900/60 via-slate-900/80 to-slate-900"></div>
        <div className="relative z-10 p-8 text-center flex flex-col items-center animate-in fade-in duration-700">
          <h1 className="text-4xl md:text-6xl font-black mb-4 tracking-tighter leading-none">{shopSettings.name}</h1>
          <div className="flex flex-col items-center gap-4 mt-4">
             <div className="flex items-center text-xs text-white/80 font-bold bg-white/5 backdrop-blur-xl px-6 py-3 rounded-full border border-white/10">
                <MapPin style={{ color: primaryColor }} size={16} className="mr-2" />
                {shopSettings.address}
             </div>
             
             {/* REDES SOCIALES CONDICIONALES */}
             <div className="flex items-center gap-3">
                {socialLinks.instagram && (
                  <a href={socialLinks.instagram} target="_blank" rel="noreferrer" className="p-3 bg-white/10 hover:bg-white/20 rounded-xl transition-all text-white backdrop-blur-md border border-white/10 active:scale-90">
                    <Instagram size={20} />
                  </a>
                )}
                {socialLinks.facebook && (
                  <a href={socialLinks.facebook} target="_blank" rel="noreferrer" className="p-3 bg-white/10 hover:bg-white/20 rounded-xl transition-all text-white backdrop-blur-md border border-white/10 active:scale-90">
                    <Facebook size={20} />
                  </a>
                )}
                {socialLinks.whatsapp && (
                  <a href={`https://api.whatsapp.com/send?phone=${socialLinks.whatsapp.replace(/\+/g, '')}&text=Hola,%20quisiera%20consultar%20sobre%20mi%20reserva%20en%20${encodeURIComponent(shopSettings.name)}`} target="_blank" rel="noreferrer" className="p-3 bg-white/10 hover:bg-white/20 rounded-xl transition-all text-white backdrop-blur-md border border-white/10 active:scale-90">
                    <MessageCircle size={20} />
                  </a>
                )}
                <button onClick={handleGetDirections} className="p-3 bg-amber-500 hover:bg-amber-400 rounded-xl transition-all text-slate-900 active:scale-90">
                  <Navigation size={20} />
                </button>
             </div>
          </div>
        </div>
      </header>

      <main className="max-w-xl mx-auto -mt-16 relative z-20 pb-24 px-4">
        {step === 'barber' && (
          <div className="bg-white rounded-[3rem] p-10 shadow-2xl border border-slate-100/50 animate-in slide-in-from-bottom-8 duration-500">
            <h3 className="text-2xl font-black text-slate-900 mb-10 text-center uppercase tracking-tight">Elige tu Profesional</h3>
            <div className="grid gap-6">
              {barbers.map(barber => (
                <button key={barber.id} onClick={() => handleBarberSelect(barber)} className="w-full flex items-center p-6 rounded-[2.5rem] border border-slate-100 bg-white hover:bg-slate-50 transition-all group text-left shadow-sm hover:shadow-xl hover:border-amber-200">
                  <img src={barber.photoUrl} alt={barber.name} className="w-20 h-20 rounded-[1.5rem] object-cover border-4 border-slate-50 shadow-lg group-hover:scale-105 transition-all" />
                  <div className="ml-6 flex-1">
                    <h4 className="font-black text-slate-900 text-xl leading-none">{barber.name}</h4>
                    <p className="text-[10px] text-amber-500 font-black uppercase tracking-widest mt-2">Professional Barber</p>
                  </div>
                  <ChevronRight size={24} className="text-slate-200 group-hover:text-amber-500 transition-colors" />
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 'service' && selectedBarber && (
          <div className="bg-white rounded-[3rem] p-10 shadow-2xl border border-slate-100/50 animate-in slide-in-from-bottom-8 duration-500">
            <button onClick={() => setStep('barber')} className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-8 hover:text-slate-900 transition-colors">← Cambiar Profesional</button>
            <div className="flex items-center space-x-5 mb-10 p-6 bg-slate-900 rounded-[2.2rem] shadow-2xl border border-white/5">
              <img src={selectedBarber.photoUrl} className="w-16 h-16 rounded-[1.2rem] object-cover border-2 border-white/10" />
              <div>
                <p style={{ color: primaryColor }} className="text-[9px] font-black uppercase tracking-widest mb-1">Atención con</p>
                <p className="text-xl font-black text-white">{selectedBarber.name}</p>
              </div>
            </div>
            <h3 className="text-2xl font-black text-slate-900 mb-8 uppercase tracking-tight">Selecciona un Servicio</h3>
            <div className="space-y-5">
              {selectedBarber.services.map(service => (
                <button key={service.id} onClick={() => handleServiceSelect(service)} className="w-full flex items-center justify-between p-7 rounded-[2.2rem] border border-slate-100 bg-white hover:border-amber-500 transition-all group shadow-sm hover:shadow-xl">
                  <div className="text-left flex-1">
                    <h4 className="font-black text-slate-800 text-lg group-hover:text-amber-500 transition-colors">{service.name}</h4>
                    <p className="text-xs text-slate-400 mt-2 font-medium leading-relaxed line-clamp-2">{service.description}</p>
                    <span className="text-[9px] font-black bg-slate-100 text-slate-500 px-3 py-1.5 rounded-full uppercase tracking-widest inline-block mt-4">{service.durationMinutes} min</span>
                  </div>
                  <div className="text-right ml-6">
                    <span className="text-2xl font-black text-slate-900">${service.price.toLocaleString()}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 'dateTime' && (
          <div className="bg-white rounded-[3rem] p-10 shadow-2xl border border-slate-100/50 animate-in slide-in-from-bottom-8 duration-500">
            <button onClick={() => setStep('service')} className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-8 hover:text-slate-900 transition-colors">← Cambiar servicio</button>
            <h3 className="text-2xl font-black text-slate-900 mb-8 flex items-center uppercase tracking-tight">
              <Calendar style={{ color: primaryColor }} className="mr-3" size={28} />
              Elige un día
            </h3>
            
            <div className="flex space-x-3 overflow-x-auto pb-6 no-scrollbar snap-x">
              {dates.map((date, i) => {
                const isSelected = isSameDay(date, selectedDate);
                const dayOfWeek = date.getDay();
                const dayConfig = selectedBarber?.workingHours?.daily.find(d => d.dayIndex === dayOfWeek);
                const isBasicEnabled = dayConfig?.enabled;
                const isSpecificBlocked = selectedBarber?.workingHours?.blockedPeriods?.some(p => {
                    const s = getChileanDate(p.start + 'T00:00:00');
                    const e = getChileanDate(p.end + 'T23:59:59');
                    return isWithinInterval(date, { start: s, end: e });
                });
                const isOff = !isBasicEnabled || isSpecificBlocked;

                return (
                  <button key={i} disabled={isOff} onClick={() => { setSelectedDate(date); setSelectedTime(null); }} className={`flex-shrink-0 w-20 h-24 rounded-[1.8rem] flex flex-col items-center justify-center transition-all border-4 snap-center ${
                      isSelected ? 'bg-slate-900 border-slate-900 text-white shadow-2xl scale-105' : isOff ? 'bg-slate-50 border-slate-50 text-slate-200 cursor-not-allowed opacity-30' : 'bg-white border-slate-100 text-slate-400 hover:border-amber-500 hover:text-amber-500'
                    }`}>
                    <span className="text-[10px] font-black uppercase mb-1 tracking-widest">{formatChilean(date, 'EEE')}</span>
                    <span className="text-2xl font-black tracking-tighter">{formatChilean(date, 'd')}</span>
                  </button>
                );
              })}
            </div>

            <h3 className="text-2xl font-black text-slate-900 mt-12 mb-8 flex items-center uppercase tracking-tight">
              <Clock style={{ color: primaryColor }} className="mr-3" size={28} />
              Hora Disponible
            </h3>
            
            {!isBarberAvailableOnDate ? (
              <div className="p-10 bg-red-50 rounded-[2rem] border-2 border-dashed border-red-100 text-center flex flex-col items-center">
                 <CalendarX size={32} className="text-red-400 mb-4" />
                 <p className="text-red-500 font-bold text-sm">Este profesional no está disponible hoy.</p>
              </div>
            ) : timeSlots.length > 0 ? (
              <div className="grid grid-cols-3 gap-3">
                {timeSlots.map(time => {
                  const isSelected = selectedTime === time;
                  return (
                    <button key={time} onClick={() => setSelectedTime(time)} className={`py-5 rounded-2xl text-lg font-black transition-all border-4 ${
                        isSelected ? 'bg-amber-500 border-amber-500 text-slate-900 shadow-xl' : 'bg-slate-50 border-slate-50 text-slate-400 hover:border-amber-200'
                      }`}>
                      {time}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="p-10 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200 text-center">
                 <p className="text-slate-400 font-bold">Sin horas libres para hoy.</p>
              </div>
            )}

            <button disabled={!selectedTime} onClick={() => setStep('details')} className="w-full mt-12 bg-slate-900 text-white py-6 rounded-[2rem] font-black disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-800 transition-all uppercase tracking-widest text-lg shadow-2xl active:scale-[0.98]">CONTINUAR</button>
          </div>
        )}

        {step === 'details' && (
          <div className="bg-white rounded-[3rem] p-10 shadow-2xl border border-slate-100/50 animate-in slide-in-from-bottom-8 duration-500">
            <button onClick={() => setStep('dateTime')} className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-8 hover:text-slate-900 transition-colors">← Volver</button>
            <h3 className="text-2xl font-black text-slate-900 mb-10 uppercase tracking-tight">Datos del Cliente</h3>
            
            <div className="mb-10 p-8 bg-slate-900 rounded-[2.5rem] border border-white/5 space-y-4 shadow-2xl relative overflow-hidden">
               <div className="flex justify-between items-center relative z-10"><span style={{ color: primaryColor }} className="text-[10px] font-black uppercase tracking-widest">Servicio</span><span className="font-bold text-white">{selectedService?.name}</span></div>
               <div className="flex justify-between items-center relative z-10 pt-4 border-t border-white/10"><span style={{ color: primaryColor }} className="text-[10px] font-black uppercase tracking-widest">Fecha y Hora</span><span className="font-black text-amber-500 text-lg">{formatChilean(selectedDate, "d 'de' MMMM")} @ {selectedTime}</span></div>
            </div>

            <form onSubmit={handleConfirmBooking} className="space-y-6">
              <div className="space-y-2"><label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">Nombre Completo</label><input required type="text" value={clientInfo.name} onChange={e => setClientInfo({...clientInfo, name: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-3xl outline-none focus:ring-4 focus:ring-amber-500/10 font-bold" /></div>
              <div className="space-y-2"><label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest ml-2">WhatsApp / Teléfono</label><input required type="tel" value={clientInfo.phone} onChange={e => setClientInfo({...clientInfo, phone: e.target.value})} className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-3xl outline-none focus:ring-4 focus:ring-amber-500/10 font-bold" /></div>
              <button className="w-full mt-10 bg-amber-500 text-slate-900 py-6 rounded-[2rem] font-black hover:bg-amber-400 transition-all shadow-xl uppercase tracking-widest active:scale-[0.98]">RESERVAR AHORA</button>
            </form>
          </div>
        )}
      </main>

      <footer className="text-center py-20 text-slate-400 text-[10px] font-black uppercase tracking-[0.3em] opacity-40">
         <p>{shopSettings.name} • Sistema de Reservas v2.0</p>
      </footer>
    </div>
  );
};

export default BookingView;
