
import React, { useState, useEffect, useMemo } from 'react';
import { Appointment, Barber, Service, Notification } from '../types';
import { summarizeAgenda } from '../services/geminiService';
import { isSameDay, parseISO } from 'date-fns';
import { formatChilean, getChileanToday, getChileanDate } from '../utils/dateUtils';
import { Sparkles, CheckCircle, CalendarDays, Scissors, X, ShieldAlert, UserCircle, Bell, MessageSquare, History, ChevronLeft, ChevronRight, Trash2, AlertTriangle } from 'lucide-react';

interface DashboardProps {
  appointments: Appointment[];
  barber: Barber | null; 
  barbers: Barber[];    
  services: Service[];
  notifications: Notification[];
  onUpdateAppointment: (id: string, status: Appointment['status']) => void;
  onBatchCancel: (ids: string[]) => void;
  onClearNotifications: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ appointments, barber, barbers, services, notifications, onUpdateAppointment, onBatchCancel, onClearNotifications }) => {
  const [summary, setSummary] = useState<string>('Analizando...');
  const [selectedDate, setSelectedDate] = useState(getChileanToday());
  const [barberFilterId, setBarberFilterId] = useState<string>('all');
  const [confirmingCancelId, setConfirmingCancelId] = useState<string | null>(null);
  const [showBatchConfirm, setShowBatchConfirm] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isAiVisible, setIsAiVisible] = useState(true);

  const filteredAppointments = useMemo(() => {
    return appointments
      .filter(app => {
        const matchesBarber = barber ? app.barberId === barber.id : (barberFilterId === 'all' || app.barberId === barberFilterId);
        const appChileDate = getChileanDate(app.date);
        const matchesDate = isSameDay(appChileDate, selectedDate);
        return matchesBarber && matchesDate;
      })
      .sort((a, b) => parseISO(a.date).getTime() - parseISO(b.date).getTime());
  }, [appointments, barber, barberFilterId, selectedDate]);

  const activeAppointments = filteredAppointments.filter(a => a.status !== 'CANCELLED');
  const unreadNotifications = notifications.filter(n => !n.read);

  useEffect(() => {
    const fetchSummary = async () => {
      if (activeAppointments.length > 0) {
        const text = await summarizeAgenda(activeAppointments, services);
        setSummary(text || '');
      } else {
        setSummary("Sin citas hoy. ¡Día de relax!");
      }
    };
    fetchSummary();
  }, [activeAppointments.length, selectedDate, services]);

  const handleBatchCancel = () => {
    const idsToCancel = activeAppointments.map(a => a.id);
    onBatchCancel(idsToCancel);
    setShowBatchConfirm(false);
  };

  const handleOpenNotifications = () => {
    setShowNotifications(!showNotifications);
    if (!showNotifications) {
      onClearNotifications();
    }
  };

  const primaryColor = barber?.primaryColor || '#f59e0b';

  return (
    <div className="space-y-6 md:space-y-8 pb-10">
      
      {/* Notificaciones Recientes */}
      {unreadNotifications.length > 0 && (
        <div className="bg-amber-500 text-slate-900 p-4 rounded-2xl flex items-center justify-between animate-bounce shadow-lg shadow-amber-500/20">
          <div className="flex items-center space-x-3">
             <Bell className="animate-swing" size={20} />
             <p className="text-xs font-black uppercase tracking-widest">Tienes {unreadNotifications.length} nuevas reservas</p>
          </div>
          <button onClick={handleOpenNotifications} className="bg-slate-900 text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest">Ver alertas</button>
        </div>
      )}

      {/* Main Header */}
      <div className="bg-white rounded-[2rem] md:rounded-[2.5rem] p-6 md:p-8 border border-slate-100 shadow-sm flex flex-col md:flex-row items-center gap-6 relative overflow-hidden">
           {barber ? (
             <div className="relative">
                  <img src={barber.photoUrl} alt={barber.name} className="w-24 h-24 md:w-32 md:h-32 rounded-[2rem] md:rounded-[2.5rem] object-cover border-4 border-slate-50 shadow-xl" />
                  <div className="absolute -bottom-1 -right-1 w-8 h-8 md:w-10 md:h-10 rounded-xl flex items-center justify-center text-white shadow-xl" style={{ backgroundColor: primaryColor }}><Scissors size={16} className="md:w-5 md:h-5" /></div>
             </div>
           ) : (
             <div className="w-24 h-24 md:w-32 md:h-32 bg-slate-900 rounded-[2.5rem] flex items-center justify-center text-amber-500 shadow-xl"><ShieldAlert size={48} /></div>
           )}
           <div className="flex-1 text-center md:text-left relative z-10">
              <div className="flex items-center justify-center md:justify-start space-x-2 mb-1">
                 <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{barber ? 'Tu Agenda Personal' : 'Gestión de Sucursal'}</p>
                 {notifications.length > 0 && (
                   <button onClick={handleOpenNotifications} className="p-1 hover:bg-slate-100 rounded-lg text-amber-500 transition-colors">
                     <Bell size={12} />
                   </button>
                 )}
              </div>
              <h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight mb-4">¡Hola, <span style={{ color: primaryColor }}>{barber?.name?.split(' ')[0] || 'Administrador'}</span>!</h2>
              <div className="flex flex-wrap justify-center md:justify-start gap-2 md:gap-4">
                 <div className="bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100 flex items-center text-[10px] font-bold text-slate-500 uppercase tracking-tight"><CalendarDays size={12} className="mr-2 text-slate-400" />{formatChilean(getChileanToday(), "EEEE d")}</div>
                 <div className="bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100 flex items-center text-[10px] font-bold text-slate-500 uppercase tracking-tight"><CheckCircle size={12} className="mr-2 text-green-500" />{activeAppointments.length} Citas hoy</div>
              </div>
           </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Agenda */}
        <div className="lg:col-span-8 space-y-6">
           {isAiVisible ? (
             <div className="rounded-[2rem] p-6 md:p-8 text-white shadow-xl relative overflow-hidden transition-all animate-in slide-in-from-top-4 duration-300" style={{ backgroundColor: primaryColor }}>
               <div className="flex items-center justify-between mb-3">
                 <div className="flex items-center space-x-2">
                   <Sparkles size={16} className="text-white animate-pulse" />
                   <h3 className="text-[9px] font-black uppercase tracking-[0.2em] opacity-80">AI Insights</h3>
                 </div>
                 <button onClick={() => setIsAiVisible(false)} className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"><X size={16} /></button>
               </div>
               <p className="text-base md:text-lg font-bold italic leading-relaxed">"{summary}"</p>
             </div>
           ) : (
             <div className="flex justify-start">
               <button onClick={() => setIsAiVisible(true)} className="flex items-center space-x-2 px-4 py-2 bg-slate-100 hover:bg-amber-100 text-slate-500 hover:text-amber-600 rounded-xl transition-all group">
                 <Sparkles size={14} className="group-hover:animate-pulse" />
                 <span className="text-[9px] font-black uppercase tracking-widest">Mostrar AI Insights</span>
               </button>
             </div>
           )}

           <div className="flex flex-col space-y-4">
             <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
               <h3 className="text-xl md:text-2xl font-black text-slate-800 tracking-tight">Agenda: {formatChilean(selectedDate, "d MMMM")}</h3>
               <div className="flex flex-wrap items-center gap-2">
                 {!barber && (
                   <select 
                    value={barberFilterId} 
                    onChange={(e) => setBarberFilterId(e.target.value)} 
                    className="w-full md:w-48 pl-4 pr-10 py-3 bg-white border border-slate-200 rounded-2xl font-bold text-xs outline-none appearance-none bg-no-repeat transition-all focus:border-amber-500"
                   >
                     <option value="all">Todos los barberos</option>
                     {barbers.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                   </select>
                 )}
                 <input 
                    type="date" 
                    className="flex-1 md:w-48 px-4 py-3 bg-white border border-slate-200 rounded-2xl font-bold text-xs outline-none transition-all focus:border-amber-500" 
                    value={formatChilean(selectedDate, 'yyyy-MM-dd')} 
                    onChange={(e) => setSelectedDate(getChileanDate(e.target.value + 'T12:00:00'))} 
                 />
                 {activeAppointments.length > 0 && (
                   <button 
                    onClick={() => setShowBatchConfirm(true)}
                    className="p-3 bg-red-50 text-red-500 rounded-2xl hover:bg-red-500 hover:text-white transition-all shadow-sm"
                    title="Limpiar agenda de este día"
                   >
                     <Trash2 size={18} />
                   </button>
                 )}
               </div>
             </div>
           </div>

           <div className="grid gap-4">
             {filteredAppointments.length === 0 ? (
               <div className="text-center py-20 bg-white rounded-[2.5rem] border-2 border-dashed border-slate-100 flex flex-col items-center">
                 <CalendarDays size={32} className="text-slate-100 mb-4" />
                 <p className="text-slate-300 font-bold uppercase tracking-widest text-[10px]">Sin movimientos para esta fecha</p>
               </div>
             ) : (
               filteredAppointments.map((app) => (
                 <div key={app.id} className={`bg-white p-4 md:p-6 rounded-[1.8rem] md:rounded-[2.5rem] border transition-all flex flex-row items-center justify-between gap-3 md:gap-6 ${app.status === 'CANCELLED' ? 'opacity-40 bg-slate-50' : 'border-slate-100 shadow-sm'}`}>
                   <div className="flex items-center space-x-3 md:space-x-6 min-w-0 flex-1">
                     <div className={`w-12 h-12 md:w-20 md:h-20 shrink-0 rounded-xl md:rounded-[1.8rem] flex flex-col items-center justify-center shadow-lg ${app.status === 'CANCELLED' ? 'bg-slate-200 text-slate-400' : 'bg-slate-900 text-white'}`}>
                       <span className="text-[7px] md:text-[10px] font-black uppercase tracking-widest opacity-60 leading-none mb-0.5 md:mb-1">{formatChilean(app.date, 'HH:mm')}</span>
                       <span className="text-sm md:text-2xl font-black leading-none">{formatChilean(app.date, 'd')}</span>
                     </div>
                     <div className="min-w-0 flex-1">
                       <h4 className="font-black text-slate-900 text-sm md:text-xl truncate leading-tight">{app.clientName}</h4>
                       <div className="flex flex-wrap gap-1.5 mt-1.5">
                         <span className="text-[8px] md:text-[9px] font-black bg-slate-100 px-2 py-0.5 md:py-1 rounded-md md:rounded-lg text-slate-500 uppercase tracking-tighter flex items-center whitespace-nowrap"><Scissors size={10} className="mr-1 md:mr-1.5" />{services.find(s => s.id === app.serviceId)?.name || 'Servicio'}</span>
                         {!barber && <span className="text-[8px] md:text-[9px] font-black bg-amber-50 px-2 py-0.5 md:py-1 rounded-md md:rounded-lg text-amber-600 uppercase tracking-tighter flex items-center border border-amber-100/50 whitespace-nowrap"><UserCircle size={10} className="mr-1 md:mr-1.5" />{barbers.find(b => b.id === app.barberId)?.name}</span>}
                       </div>
                     </div>
                   </div>
                   <div className="flex items-center space-x-1.5 md:space-x-2 shrink-0">
                      <button onClick={() => onUpdateAppointment(app.id, 'CONFIRMED')} className={`p-2.5 md:p-3 rounded-lg md:rounded-xl transition-all ${app.status === 'CONFIRMED' ? 'bg-green-500 text-white shadow-md' : 'bg-slate-100 text-slate-300'}`}><CheckCircle size={16} className="md:w-[18px] md:h-[18px]" /></button>
                      <button onClick={() => setConfirmingCancelId(app.id)} className="p-2.5 md:p-3 bg-red-50 text-red-400 rounded-lg md:rounded-xl hover:bg-red-500 hover:text-white transition-all"><X size={16} className="md:w-[18px] md:h-[18px]" /></button>
                   </div>
                 </div>
               ))
             )}
           </div>
        </div>

        {/* Right: Notifications */}
        <div className="lg:col-span-4 space-y-6">
           <div className="bg-white rounded-[2.5rem] border border-slate-100 p-8 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                 <h4 className="text-sm font-black text-slate-900 uppercase tracking-[0.2em] flex items-center">
                    <History size={16} className="text-amber-500 mr-2" />
                    Alertas Recientes
                 </h4>
                 {notifications.length > 0 && <span className="text-[9px] font-black text-slate-400">{notifications.length}</span>}
              </div>
              
              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
                {notifications.length > 0 ? (
                  notifications.map(n => (
                    <div key={n.id} className={`p-4 rounded-2xl border transition-all ${n.read ? 'bg-slate-50 border-slate-100 opacity-60' : 'bg-amber-50 border-amber-100 shadow-sm'}`}>
                      <div className="flex items-start justify-between mb-1">
                        <span className="text-[8px] font-black uppercase text-amber-600 tracking-widest">{n.title}</span>
                        <span className="text-[8px] text-slate-400">{formatChilean(n.timestamp, 'HH:mm')}</span>
                      </div>
                      <p className="text-[11px] text-slate-700 font-medium leading-relaxed">{n.message}</p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-10">
                    <MessageSquare size={24} className="mx-auto text-slate-100 mb-3" />
                    <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">Sin actividad nueva</p>
                  </div>
                )}
              </div>
           </div>
        </div>
      </div>

      {/* Modal Cancelación Individual */}
      {confirmingCancelId && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center z-[200] p-4">
          <div className="bg-white rounded-[3rem] p-10 max-w-sm w-full text-center shadow-2xl animate-in zoom-in duration-300">
            <h3 className="text-2xl font-black text-slate-900 mb-3 tracking-tight">¿Confirmar Cancelación?</h3>
            <p className="text-sm text-slate-400 font-medium mb-8">Esta acción liberará el espacio en tu agenda.</p>
            <div className="space-y-3">
              <button onClick={() => { onUpdateAppointment(confirmingCancelId, 'CANCELLED'); setConfirmingCancelId(null); }} className="w-full py-5 bg-red-500 text-white rounded-2xl font-black uppercase tracking-widest text-xs">SÍ, CANCELAR</button>
              <button onClick={() => setConfirmingCancelId(null)} className="w-full py-5 bg-slate-100 text-slate-600 rounded-2xl font-black text-xs">VOLVER</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Cancelación Masiva (Día) */}
      {showBatchConfirm && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-center justify-center z-[200] p-4">
          <div className="bg-white rounded-[3rem] p-10 max-w-sm w-full text-center shadow-2xl animate-in zoom-in duration-300">
            <div className="w-16 h-16 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-6"><AlertTriangle size={32} /></div>
            <h3 className="text-2xl font-black text-slate-900 mb-3 tracking-tight">¿Limpiar Agenda?</h3>
            <p className="text-sm text-slate-400 font-medium mb-8">Se cancelarán las <span className="text-slate-900 font-bold">{activeAppointments.length} citas</span> activas del día {formatChilean(selectedDate, "d 'de' MMMM")}.</p>
            <div className="space-y-3">
              <button onClick={handleBatchCancel} className="w-full py-5 bg-red-500 text-white rounded-2xl font-black uppercase tracking-widest text-xs">SÍ, CANCELAR TODAS</button>
              <button onClick={() => setShowBatchConfirm(false)} className="w-full py-5 bg-slate-100 text-slate-600 rounded-2xl font-black text-xs">MANTENER CITAS</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
