
import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Barber, Service, DaySchedule, BlockedPeriod } from '../types';
// Added Sparkles to the import list from lucide-react
import { Settings as SettingsIcon, Scissors, Plus, Trash2, Camera, Save, Info, Palette, Clock, ToggleLeft, ToggleRight, Plane, CalendarX, ChevronLeft, ChevronRight, User, Upload, DollarSign, Loader2, Instagram, Facebook, MessageCircle, ExternalLink, ArrowRight, Sparkles } from 'lucide-react';
import { DEFAULT_WORKING_HOURS } from '../constants';
import { parseISO, isWithinInterval, addWeeks, subWeeks, startOfWeek, addDays, isSameDay } from 'date-fns';
import { formatChilean, getChileanToday, getChileanDate } from '../utils/dateUtils';
import { suggestServiceDescription } from '../services/geminiService';

interface SettingsProps {
  barber: Barber;
  onUpdate: (data: Partial<Barber>) => void;
}

const Settings: React.FC<SettingsProps> = ({ barber, onUpdate }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const safeWorkingHours = useMemo(() => {
    if (!barber?.workingHours) return DEFAULT_WORKING_HOURS;
    return {
      ...DEFAULT_WORKING_HOURS,
      ...barber.workingHours,
      daily: barber.workingHours.daily || DEFAULT_WORKING_HOURS.daily,
      blockedPeriods: barber.workingHours.blockedPeriods || []
    };
  }, [barber]);

  const [profile, setProfile] = useState({
    name: barber?.name || '',
    bio: barber?.bio || '',
    photoUrl: barber?.photoUrl || 'https://picsum.photos/400/400',
    shopName: barber?.shopName || 'Mi Barbería',
    primaryColor: barber?.primaryColor || '#f59e0b',
    secondaryColor: barber?.secondaryColor || '#d97706',
    workingHours: safeWorkingHours,
    services: barber?.services || [],
    instagramUrl: barber?.instagramUrl || '',
    facebookUrl: barber?.facebookUrl || '',
    whatsappNumber: barber?.whatsappNumber || ''
  });
  
  useEffect(() => {
    if (barber) {
      setProfile({
        name: barber.name || '',
        bio: barber.bio || '',
        photoUrl: barber.photoUrl || '',
        shopName: barber.shopName || '',
        primaryColor: barber.primaryColor || '#f59e0b',
        secondaryColor: barber.secondaryColor || '#d97706',
        workingHours: safeWorkingHours,
        services: barber.services || [],
        instagramUrl: barber.instagramUrl || '',
        facebookUrl: barber.facebookUrl || '',
        whatsappNumber: barber.whatsappNumber || ''
      });
    }
  }, [barber, safeWorkingHours]);

  const [refDate, setRefDate] = useState(getChileanToday());
  const [newBlocked, setNewBlocked] = useState({ start: '', end: '', reason: '' });
  const [generatingDesc, setGeneratingDesc] = useState<string | null>(null);

  const currentWeekDays = useMemo(() => {
    const start = startOfWeek(refDate, { weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, i) => addDays(start, i));
  }, [refDate]);

  const weekRangeLabel = useMemo(() => {
    const start = currentWeekDays[0];
    const end = currentWeekDays[6];
    return `${formatChilean(start, "d MMM")} - ${formatChilean(end, "d MMM, yyyy")}`;
  }, [currentWeekDays]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfile(prev => ({ ...prev, photoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddService = () => {
    const newService: Service = {
      id: Math.random().toString(36).substr(2, 9),
      name: 'Nuevo Servicio',
      price: 10000,
      durationMinutes: 30,
      description: 'Corte profesional con acabado premium.'
    };
    setProfile(prev => ({
      ...prev,
      services: [...(prev.services || []), newService]
    }));
  };

  const handleUpdateService = (id: string, updates: Partial<Service>) => {
    setProfile(prev => ({
      ...prev,
      services: (prev.services || []).map(s => s.id === id ? { ...s, ...updates } : s)
    }));
  };

  const handleDeleteService = (id: string) => {
    setProfile(prev => ({
      ...prev,
      services: (prev.services || []).filter(s => s.id !== id)
    }));
  };

  const handleAISuggestDescription = async (serviceId: string, serviceName: string) => {
    if (!serviceName || serviceName === 'Nuevo Servicio') return;
    setGeneratingDesc(serviceId);
    const desc = await suggestServiceDescription(serviceName);
    handleUpdateService(serviceId, { description: desc });
    setGeneratingDesc(null);
  };

  const handleAddBlocked = () => {
    if (!newBlocked.start || !newBlocked.end) return;
    const period: BlockedPeriod = {
      id: Math.random().toString(36).substr(2, 9),
      start: newBlocked.start,
      end: newBlocked.end,
      reason: newBlocked.reason || 'Sin motivo'
    };
    setProfile({
      ...profile,
      workingHours: {
        ...profile.workingHours,
        blockedPeriods: [...(profile.workingHours.blockedPeriods || []), period]
      }
    });
    setNewBlocked({ start: '', end: '', reason: '' });
  };

  const removeBlocked = (id: string) => {
    setProfile({
      ...profile,
      workingHours: {
        ...profile.workingHours,
        blockedPeriods: (profile.workingHours.blockedPeriods || []).filter(p => p.id !== id)
      }
    });
  };

  const handleSave = () => {
    onUpdate({ ...profile });
    alert("¡Tu perfil, horarios y servicios han sido actualizados con éxito!");
  };

  const updateDaySchedule = (dayIndex: number, updates: Partial<DaySchedule>) => {
    const daily = profile.workingHours.daily || DEFAULT_WORKING_HOURS.daily;
    const newDaily = daily.map(day => 
      day.dayIndex === dayIndex ? { ...day, ...updates } : day
    );
    setProfile({
      ...profile,
      workingHours: { ...profile.workingHours, daily: newDaily }
    });
  };

  const isDayBlocked = (date: Date) => {
    return (profile.workingHours.blockedPeriods || []).some(period => {
      if (!period.start || !period.end) return false;
      const start = getChileanDate(period.start + 'T00:00:00');
      const end = getChileanDate(period.end + 'T23:59:59');
      return isWithinInterval(date, { start, end });
    });
  };

  if (!barber) return null;

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-32 px-2 md:px-0">
      
      {/* Header Compacto */}
      <div className="bg-white border border-slate-100 rounded-[2rem] md:rounded-[2.5rem] p-5 md:p-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center space-x-4 w-full md:w-auto">
          <div className="p-3 bg-slate-900 text-amber-500 rounded-2xl shadow-lg">
            <SettingsIcon size={22} />
          </div>
          <div>
            <h4 className="text-lg font-black text-slate-900 leading-none">Mi Configuración</h4>
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mt-1">Perfil, Servicios y Horarios</p>
          </div>
        </div>
        <div className="flex items-center bg-slate-100/50 p-1 rounded-2xl border border-slate-200/50 w-full md:w-auto">
           <button onClick={() => setRefDate(subWeeks(refDate, 1))} className="p-2 hover:bg-white hover:shadow-sm rounded-xl transition-all text-slate-400">
             <ChevronLeft size={18} />
           </button>
           <div className="flex-1 text-center min-w-[140px] px-2">
             <p className="text-[8px] font-black text-amber-600 uppercase tracking-widest">Vista de Calendario</p>
             <p className="text-[10px] md:text-xs font-black text-slate-800">{weekRangeLabel}</p>
           </div>
           <button onClick={() => setRefDate(addWeeks(refDate, 1))} className="p-2 hover:bg-white hover:shadow-sm rounded-xl transition-all text-slate-400">
             <ChevronRight size={18} />
           </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Columna Principal */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* SECCIÓN: PERFIL PROFESIONAL */}
          <section className="bg-white p-6 md:p-10 rounded-[2.5rem] border border-slate-100 shadow-sm relative overflow-hidden">
             <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full -mr-16 -mt-16 border border-slate-100"></div>
             
             <div className="mb-8 relative z-10">
                <h3 className="text-xl md:text-2xl font-black text-slate-900 flex items-center gap-3 tracking-tight">
                  <User size={24} className="text-amber-500" />
                  Perfil Público
                </h3>
                <p className="text-xs text-slate-400 font-medium mt-1">Cómo te ven tus clientes en el portal de reservas.</p>
             </div>

             <div className="flex flex-col md:flex-row gap-8 items-start relative z-10">
                <div className="relative shrink-0 mx-auto md:mx-0 group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                   <img 
                    src={profile.photoUrl || 'https://picsum.photos/400/400'} 
                    className="w-32 h-32 md:w-40 md:h-40 rounded-[2.5rem] object-cover border-4 shadow-2xl transition-all group-hover:brightness-75" 
                    style={{ borderColor: profile.primaryColor }}
                    alt="Preview" 
                   />
                   <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Upload className="text-white" size={32} />
                   </div>
                   <div className="absolute -bottom-2 -right-2 bg-slate-900 text-white p-3 rounded-2xl shadow-xl">
                      <Camera size={20} />
                   </div>
                   <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*" 
                    onChange={handleFileChange}
                   />
                </div>

                <div className="flex-1 w-full space-y-6">
                   <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Nombre Artístico</label>
                      <input 
                        type="text" 
                        value={profile.name}
                        onChange={e => setProfile({...profile, name: e.target.value})}
                        className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-amber-500/10 font-bold text-slate-800"
                      />
                   </div>
                   
                   <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Mi Biografía</label>
                      <textarea 
                        value={profile.bio}
                        onChange={e => setProfile({...profile, bio: e.target.value})}
                        className="w-full px-5 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-amber-500/10 font-medium text-slate-700 h-28 resize-none"
                        placeholder="Cuenta tu experiencia y especialidades..."
                      />
                   </div>
                </div>
             </div>
          </section>

          {/* SECCIÓN: MI CARTA DE SERVICIOS */}
          <section className="bg-white p-6 md:p-10 rounded-[2.5rem] border border-slate-100 shadow-sm">
             <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                <div>
                   <h3 className="text-xl md:text-2xl font-black text-slate-900 flex items-center gap-3 tracking-tight">
                      <Scissors size={24} className="text-amber-500" />
                      Mis Servicios
                   </h3>
                   <p className="text-xs text-slate-400 font-medium mt-1">Personaliza los servicios que ofreces a tus clientes.</p>
                </div>
                <button 
                   onClick={handleAddService}
                   className="flex items-center justify-center space-x-2 bg-slate-900 text-white px-6 py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest hover:bg-slate-800 transition-all shadow-lg active:scale-95"
                >
                   <Plus size={16} />
                   <span>Añadir Servicio</span>
                </button>
             </div>

             <div className="space-y-4">
                {(profile.services || []).map((service) => (
                   <div key={service.id} className="bg-slate-50/50 rounded-[2rem] border border-slate-100 p-6 md:p-8 space-y-6 relative group">
                      <button 
                        onClick={() => handleDeleteService(service.id)}
                        className="absolute top-4 right-4 p-2 text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 size={20} />
                      </button>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                         <div className="md:col-span-6 space-y-1.5">
                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Nombre</label>
                            <input 
                               type="text" 
                               value={service.name || ''} 
                               onChange={e => handleUpdateService(service.id, { name: e.target.value })}
                               className="w-full px-5 py-3 bg-white border border-slate-200 rounded-xl outline-none font-bold text-slate-800 text-sm"
                            />
                         </div>
                         <div className="md:col-span-3 space-y-1.5">
                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Precio ($)</label>
                            <div className="relative">
                               <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                               <input 
                                  type="number" 
                                  value={service.price || 0} 
                                  onChange={e => handleUpdateService(service.id, { price: Number(e.target.value) })}
                                  className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl outline-none font-bold text-slate-800 text-sm"
                               />
                            </div>
                         </div>
                         <div className="md:col-span-3 space-y-1.5">
                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest ml-1">Duración (min)</label>
                            <div className="relative">
                               <Clock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={16} />
                               <input 
                                  type="number" 
                                  value={service.durationMinutes || 0} 
                                  onChange={e => handleUpdateService(service.id, { durationMinutes: Number(e.target.value) })}
                                  className="w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl outline-none font-bold text-slate-800 text-sm"
                               />
                            </div>
                         </div>
                         <div className="md:col-span-12 space-y-1.5">
                            <div className="flex justify-between items-center px-1">
                               <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Descripción</label>
                               <button 
                                  onClick={() => handleAISuggestDescription(service.id, service.name || '')}
                                  className="flex items-center space-x-1.5 text-amber-600 hover:text-amber-700 font-black text-[8px] uppercase tracking-widest transition-all"
                               >
                                  {generatingDesc === service.id ? <Loader2 size={10} className="animate-spin" /> : <Sparkles size={10} />}
                                  <span>{generatingDesc === service.id ? 'Generando...' : 'Optimizar con IA'}</span>
                               </button>
                            </div>
                            <textarea 
                               value={service.description || ''} 
                               onChange={e => handleUpdateService(service.id, { description: e.target.value })}
                               className="w-full px-5 py-3 bg-white border border-slate-200 rounded-xl outline-none text-xs font-medium h-20 resize-none text-slate-600"
                            />
                         </div>
                      </div>
                   </div>
                ))}
             </div>
          </section>

          {/* Jornada Semanal */}
          <section className="bg-white p-5 md:p-8 rounded-[2.5rem] md:rounded-[3rem] border border-slate-100 shadow-sm">
            <div className="mb-8">
              <h3 className="text-xl md:text-2xl font-black text-slate-900 flex items-center gap-3 tracking-tight">
                <Clock size={24} className="text-amber-500" />
                Mi Jornada Semanal
              </h3>
              <p className="text-xs text-slate-400 font-medium mt-1">Habilita los días que trabajas y define tus horas.</p>
            </div>

            <div className="space-y-4">
              {currentWeekDays.map((date) => {
                const dayIndex = date.getDay();
                const daily = profile.workingHours.daily || DEFAULT_WORKING_HOURS.daily;
                const daySchedule = daily.find(d => d.dayIndex === dayIndex) || DEFAULT_WORKING_HOURS.daily[dayIndex];
                const blocked = isDayBlocked(date);
                const isToday = isSameDay(date, getChileanToday());
                const statusLabel = blocked ? 'Bloqueado' : daySchedule?.enabled ? 'Abierto' : 'Cerrado';

                return (
                  <div 
                    key={date.toISOString()} 
                    className={`relative p-4 md:p-5 rounded-[2rem] border transition-all ${
                      blocked 
                        ? 'bg-red-50/20 border-red-100' 
                        : isToday 
                          ? 'bg-amber-50/10 border-amber-200'
                          : daySchedule?.enabled ? 'bg-white border-slate-100 hover:border-slate-200' : 'bg-slate-50 border-slate-100 opacity-60'
                    }`}
                  >
                    <div className="flex flex-col md:flex-row md:items-center gap-4">
                      
                      <div className="flex items-center justify-between md:w-[280px] shrink-0">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`font-black uppercase tracking-widest text-[12px] md:text-sm ${daySchedule?.enabled ? 'text-slate-900' : 'text-slate-400'}`}>
                              {formatChilean(date, 'EEEE')}
                            </span>
                            {isToday && (
                              <span className="bg-amber-500 text-white text-[8px] font-black px-1.5 py-0.5 rounded-md uppercase">Hoy</span>
                            )}
                          </div>
                          <p className="text-[10px] font-bold text-slate-400">
                            {formatChilean(date, "d 'de' MMM, yyyy")}
                          </p>
                          <div className="pt-1">
                            <span className={`inline-flex px-2 py-0.5 rounded-lg text-[8px] font-black uppercase tracking-widest border ${
                              blocked ? 'bg-red-500 text-white' : daySchedule?.enabled ? 'bg-green-100 text-green-700 border-green-200' : 'bg-slate-200 text-slate-500 border-slate-300'
                            }`}>
                              {statusLabel}
                            </span>
                          </div>
                        </div>

                        <button 
                          disabled={blocked}
                          onClick={() => updateDaySchedule(dayIndex, { enabled: !daySchedule?.enabled })}
                          className={`transform transition-all active:scale-90 ${blocked ? 'opacity-10' : daySchedule?.enabled ? 'text-amber-500' : 'text-slate-300'}`}
                        >
                          {daySchedule?.enabled ? <ToggleRight size={48} /> : <ToggleLeft size={48} />}
                        </button>
                      </div>

                      <div className="flex-1 w-full">
                        {blocked ? (
                          <div className="flex items-center gap-2 text-red-500 bg-red-50/50 py-3 px-4 rounded-xl border border-red-100">
                             <CalendarX size={14} />
                             <span className="text-[10px] font-black uppercase">Fecha no disponible</span>
                          </div>
                        ) : daySchedule?.enabled ? (
                          <div className="flex items-center gap-2 md:gap-4 w-full">
                            <div className="flex-1 relative">
                              <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
                              <input 
                                type="time" 
                                value={daySchedule?.start || '09:00'}
                                onChange={e => updateDaySchedule(dayIndex, { start: e.target.value })}
                                className="w-full pl-9 pr-2 py-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none font-black text-xs text-slate-800"
                              />
                            </div>
                            
                            <ArrowRight size={16} className="text-slate-300 shrink-0" />

                            <div className="flex-1 relative">
                              <Clock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" size={14} />
                              <input 
                                type="time" 
                                value={daySchedule?.end || '18:00'}
                                onChange={e => updateDaySchedule(dayIndex, { end: e.target.value })}
                                className="w-full pl-9 pr-2 py-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none font-black text-xs text-slate-800"
                              />
                            </div>
                          </div>
                        ) : (
                          <div className="w-full py-3.5 border border-dashed border-slate-200 rounded-xl bg-slate-50/50 flex items-center justify-center">
                             <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">No Laborable</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Sección de Vacaciones */}
          <section className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-slate-100 shadow-sm">
            <h3 className="text-xl font-black text-slate-900 mb-6 flex items-center gap-3">
              <Plane size={24} className="text-red-500" />
              Bloqueos de Agenda (Vacaciones)
            </h3>
            
            <div className="bg-slate-50 p-5 rounded-[2rem] border border-slate-100">
               <div className="grid grid-cols-2 gap-3 mb-3">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-500 uppercase ml-1">Desde</label>
                    <input type="date" value={newBlocked.start} onChange={e => setNewBlocked({...newBlocked, start: e.target.value})} className="w-full px-3 py-3 bg-white border border-slate-200 rounded-xl text-xs font-bold" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-500 uppercase ml-1">Hasta</label>
                    <input type="date" value={newBlocked.end} onChange={e => setNewBlocked({...newBlocked, end: e.target.value})} className="w-full px-3 py-3 bg-white border border-slate-200 rounded-xl text-xs font-bold" />
                  </div>
               </div>
               <div className="mb-6">
                 <input type="text" placeholder="Motivo (Opcional)" value={newBlocked.reason} onChange={e => setNewBlocked({...newBlocked, reason: e.target.value})} className="w-full px-4 py-3 bg-white border border-slate-200 rounded-xl text-xs font-medium" />
               </div>
               <button onClick={handleAddBlocked} disabled={!newBlocked.start || !newBlocked.end} className="w-full py-4 bg-red-500 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-red-600 transition-all shadow-md">Bloquear Fecha</button>
            </div>

            <div className="mt-4 space-y-2">
              {(profile.workingHours.blockedPeriods || []).map(period => (
                <div key={period.id} className="flex items-center justify-between p-3 bg-red-50/50 border border-red-100 rounded-2xl">
                  <div className="flex items-center space-x-3">
                    <CalendarX size={16} className="text-red-500" />
                    <div>
                      <p className="text-[10px] font-black text-slate-900 uppercase">
                        {period.start && formatChilean(getChileanDate(period.start + 'T00:00:00'), "d MMM")} — {period.end && formatChilean(getChileanDate(period.end + 'T00:00:00'), "d MMM")}
                      </p>
                    </div>
                  </div>
                  <button onClick={() => removeBlocked(period.id)} className="p-2 text-red-200 hover:text-red-600">
                    <Trash2 size={16} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Sidebar: Guardado */}
        <div className="lg:col-span-4 space-y-6 sticky top-24">
          <div className="bg-slate-900 text-white rounded-[2.5rem] p-8 shadow-xl relative overflow-hidden">
            <h4 className="text-2xl font-black mb-3 tracking-tight">Publicar</h4>
            <p className="text-[11px] text-slate-400 mb-8 font-medium leading-relaxed">Actualiza tu catálogo de servicios y horarios para que tus clientes puedan reservar.</p>
            <button onClick={handleSave} className="w-full flex items-center justify-center space-x-3 bg-amber-500 text-slate-900 py-5 rounded-2xl font-black hover:bg-amber-400 transition-all shadow-lg active:scale-95 group">
              <Save size={20} />
              <span className="text-sm uppercase tracking-widest">GUARDAR TODO</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Settings;
