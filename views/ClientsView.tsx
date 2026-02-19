
import React, { useState, useMemo } from 'react';
import { Appointment, Barber, Service } from '../types';
import { Search, User, Calendar, History, X, Clock, Scissors, CreditCard, ChevronRight } from 'lucide-react';
import { isAfter, parseISO } from 'date-fns';
import { formatChilean, getChileanDate } from '../utils/dateUtils';

interface ClientsViewProps {
  appointments: Appointment[];
  barbers: Barber[];
  services: Service[];
}

interface ClientSummary {
  name: string;
  phone: string;
  email?: string;
  appointments: Appointment[];
  nextAppointment?: Appointment;
  totalAppointments: number;
}

const ClientsView: React.FC<ClientsViewProps> = ({ appointments, barbers, services }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClient, setSelectedClient] = useState<ClientSummary | null>(null);

  const clients = useMemo(() => {
    const clientMap = new Map<string, ClientSummary>();
    const now = new Date();

    appointments.forEach(app => {
      const key = `${app.clientName}-${app.clientPhone}`.toLowerCase();
      if (!clientMap.has(key)) {
        clientMap.set(key, {
          name: app.clientName,
          phone: app.clientPhone,
          appointments: [],
          totalAppointments: 0
        });
      }
      
      const summary = clientMap.get(key)!;
      summary.appointments.push(app);
      summary.totalAppointments++;

      const appDate = parseISO(app.date);
      if (isAfter(appDate, now)) {
        if (!summary.nextAppointment || isAfter(parseISO(summary.nextAppointment.date), appDate)) {
          summary.nextAppointment = app;
        }
      }
    });

    return Array.from(clientMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [appointments]);

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.phone.includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tight">Directorio</h3>
          <p className="text-slate-500 text-xs md:sm">Gestiona tu base de clientes acumulada.</p>
        </div>
        
        <div className="relative w-full md:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text"
            placeholder="Nombre o teléfono..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-3 md:py-4 bg-white border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 transition-all text-sm font-medium"
          />
        </div>
      </div>

      <div className="hidden md:block bg-white rounded-[2.5rem] border border-slate-100 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-100">
              <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Cliente</th>
              <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Contacto</th>
              <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Próxima Cita</th>
              <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredClients.map((client, idx) => (
              <tr key={idx} className="hover:bg-slate-50/50 transition-colors group">
                <td className="px-8 py-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-slate-500 group-hover:bg-amber-100 group-hover:text-amber-600 transition-colors">
                      <User size={20} />
                    </div>
                    <div>
                      <p className="font-bold text-slate-800">{client.name}</p>
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{client.totalAppointments} Citas totales</p>
                    </div>
                  </div>
                </td>
                <td className="px-8 py-6 text-slate-600 font-medium">
                  {client.phone}
                </td>
                <td className="px-8 py-6">
                  {client.nextAppointment ? (
                    <div className="flex items-center space-x-3 text-green-600 font-bold text-xs">
                      <Calendar size={14} />
                      {formatChilean(client.nextAppointment.date, "d MMM, HH:mm")}
                    </div>
                  ) : <span className="text-slate-300 italic text-xs">Sin citas</span>}
                </td>
                <td className="px-8 py-6 text-right">
                  <button onClick={() => setSelectedClient(client)} className="p-2 bg-slate-900 text-white rounded-xl hover:bg-slate-800 transition-all">
                    <History size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Card View */}
      <div className="md:hidden space-y-3">
        {filteredClients.map((client, idx) => (
          <button 
            key={idx} 
            onClick={() => setSelectedClient(client)}
            className="w-full text-left bg-white p-4 rounded-[1.5rem] border border-slate-100 shadow-sm flex items-center space-x-4 active:scale-95 transition-all"
          >
            <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400">
              <User size={24} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-black text-slate-900 truncate">{client.name}</p>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{client.phone}</p>
              {client.nextAppointment && (
                <div className="mt-1 flex items-center text-green-600 font-bold text-[9px] uppercase">
                  <Clock size={10} className="mr-1" />
                  Próxima: {formatChilean(client.nextAppointment.date, "d MMM")}
                </div>
              )}
            </div>
            <ChevronRight size={20} className="text-slate-200" />
          </button>
        ))}
      </div>

      {/* History Modal */}
      {selectedClient && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-md flex items-end md:items-center justify-center z-[150] p-0 md:p-4">
          <div className="bg-white rounded-t-[2.5rem] md:rounded-[3rem] shadow-2xl w-full max-w-2xl max-h-[90vh] md:max-h-[85vh] overflow-hidden flex flex-col animate-in slide-in-from-bottom duration-300">
            <div className="p-6 md:p-8 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 md:w-14 md:h-14 bg-amber-500 rounded-2xl flex items-center justify-center text-white">
                  <History size={24} />
                </div>
                <div>
                  <h3 className="text-lg md:text-2xl font-black text-slate-900 leading-tight truncate max-w-[200px] md:max-w-none">{selectedClient.name}</h3>
                  <p className="text-[10px] md:text-sm text-slate-400 font-bold uppercase tracking-widest">Historial completo</p>
                </div>
              </div>
              <button onClick={() => setSelectedClient(null)} className="p-3 bg-white border border-slate-100 rounded-full text-slate-400">
                <X size={20} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-5 md:p-8 space-y-4">
              {selectedClient.appointments
                .sort((a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime())
                .map((app) => {
                  const service = services.find(s => s.id === app.serviceId);
                  return (
                    <div key={app.id} className="bg-slate-50 border border-slate-100 rounded-[1.5rem] p-4 md:p-6 space-y-3">
                        <div className="flex items-center justify-between">
                             <div className="flex flex-col">
                               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                 {formatChilean(app.date, "d MMM, yyyy")}
                               </span>
                               <span className="text-xs font-bold text-slate-800">
                                 {formatChilean(app.date, "HH:mm")} hrs
                               </span>
                             </div>
                             <span className={`px-2 py-1 rounded-lg text-[8px] font-black uppercase tracking-widest ${
                                app.status === 'CONFIRMED' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                             }`}>
                               {app.status}
                             </span>
                        </div>
                        <div className="flex items-center justify-between border-t border-slate-200/50 pt-3">
                            <div className="flex items-center space-x-2">
                              <Scissors size={14} className="text-amber-500" />
                              <span className="text-xs font-black text-slate-800">{service?.name}</span>
                            </div>
                            <span className="text-sm font-black text-slate-900">${service?.price.toLocaleString()}</span>
                        </div>
                    </div>
                  );
                })}
            </div>

            <div className="p-6 md:p-8 bg-slate-900 text-white flex items-center justify-between flex-shrink-0">
               <div className="flex items-center space-x-3">
                 <CreditCard className="text-amber-500" size={20} />
                 <div>
                   <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Inversión Total</p>
                   <p className="text-lg font-black">
                     ${selectedClient.appointments.reduce((t, a) => t + (services.find(s => s.id === a.serviceId)?.price || 0), 0).toLocaleString()}
                   </p>
                 </div>
               </div>
               <button onClick={() => setSelectedClient(null)} className="px-6 py-3 bg-white/10 rounded-xl font-bold text-xs">Cerrar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientsView;
