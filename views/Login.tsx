
import React, { useState, useMemo } from 'react';
import { UserRole, Barber } from '../types';
import { Scissors, ShieldCheck, User, Search, X, ChevronRight, Users, Mail, Lock, ArrowLeft } from 'lucide-react';

interface LoginProps {
  onLogin: (role: UserRole, barber?: Barber) => void;
  barbers: Barber[];
}

const Login: React.FC<LoginProps> = ({ onLogin, barbers }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showAdminForm, setShowAdminForm] = useState(false);
  const [adminCredentials, setAdminCredentials] = useState({ email: '', password: '' });

  const filteredBarbers = useMemo(() => {
    return barbers.filter(b => 
      b.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [barbers, searchTerm]);

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Aquí se integrará Firebase Auth más adelante
    // Por ahora permitimos el acceso para continuar con el desarrollo
    onLogin('ADMIN');
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 md:p-6 relative overflow-hidden">
      {/* Elementos decorativos de fondo */}
      <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-amber-500 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-amber-500 rounded-full blur-[120px]" />
      </div>

      <div className="w-full max-w-2xl relative z-10 flex flex-col items-center">
        
        {/* Sección de Logo */}
        <div className="text-center mb-8 md:mb-12 animate-in fade-in zoom-in duration-700">
          <div className="w-16 h-16 md:w-20 md:h-20 bg-amber-500 rounded-[1.5rem] md:rounded-3xl flex items-center justify-center mx-auto mb-4 md:mb-6 shadow-2xl shadow-amber-500/20 transform -rotate-12 transition-transform hover:rotate-0 duration-500">
            <Scissors className="text-white" size={32} />
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-white tracking-tighter mb-2">BarberPro <span className="text-amber-500">Agenda</span></h1>
          <p className="text-slate-400 font-medium text-sm md:text-base">Gestión inteligente para tu equipo</p>
        </div>

        {/* Contenedor de Login Principal */}
        <div className="w-full bg-white/5 backdrop-blur-2xl border border-white/10 rounded-[2.5rem] md:rounded-[3rem] shadow-2xl overflow-hidden flex flex-col min-h-[500px] max-h-[70vh] md:max-h-[80vh] animate-in slide-in-from-bottom-12 duration-700">
          
          {!showAdminForm ? (
            <>
              {/* VISTA: SELECTOR DE BARBEROS */}
              <div className="p-6 md:p-8 border-b border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4 flex-shrink-0 bg-white/[0.02]">
                <div>
                  <h2 className="text-white font-black text-lg md:text-xl flex items-center gap-2">
                    <Users className="text-amber-500" size={20} />
                    Selecciona tu Perfil
                  </h2>
                  <p className="text-slate-500 text-[10px] md:text-xs font-bold uppercase tracking-widest mt-1">Equipo en turno</p>
                </div>
                
                <div className="relative group">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-amber-500 transition-colors" size={16} />
                  <input 
                    type="text"
                    placeholder="Busca tu nombre..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full md:w-64 pl-11 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-white text-sm outline-none focus:ring-2 focus:ring-amber-500/50 focus:bg-white/10 transition-all font-medium placeholder:text-slate-600"
                  />
                  {searchTerm && (
                    <button 
                      onClick={() => setSearchTerm('')} 
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition-colors"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar">
                {filteredBarbers.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 md:gap-8">
                    {filteredBarbers.map((barber) => (
                      <button 
                        key={barber.id}
                        onClick={() => onLogin('BARBER', barber)}
                        className="flex flex-col items-center group transition-all relative"
                      >
                        <div className="relative mb-3">
                          <img 
                            src={barber.photoUrl} 
                            alt={barber.name} 
                            className="w-24 h-24 md:w-32 md:h-32 rounded-[2rem] md:rounded-[2.5rem] object-cover border-4 border-transparent group-hover:border-amber-500 transition-all shadow-xl group-hover:shadow-amber-500/20 group-hover:scale-105 group-active:scale-95" 
                          />
                          <div className="absolute inset-0 bg-amber-500/0 group-hover:bg-amber-500/10 rounded-[2rem] md:rounded-[2.5rem] transition-all" />
                        </div>
                        <span className="text-white font-bold text-sm md:text-base text-center truncate w-full group-hover:text-amber-500 transition-colors">
                          {barber.name.split(' ')[0]}
                        </span>
                        <span className="text-slate-500 text-[9px] md:text-[10px] font-black uppercase tracking-tighter opacity-60 group-hover:opacity-100 group-hover:translate-x-1 transition-all">
                          Entrar →
                        </span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 md:py-20 text-center animate-in fade-in duration-500">
                    <Search size={48} className="text-slate-700 mb-4" />
                    <p className="text-slate-500 font-black uppercase tracking-widest text-[10px]">No encontramos coincidencias</p>
                    <button 
                      onClick={() => setSearchTerm('')} 
                      className="text-amber-500 text-[10px] font-black uppercase tracking-widest mt-4 hover:underline transition-all"
                    >
                      Ver todo el equipo
                    </button>
                  </div>
                )}
              </div>

              <div className="p-6 md:p-8 bg-black/20 border-t border-white/5 flex-shrink-0">
                 <button 
                   onClick={() => setShowAdminForm(true)}
                   className="w-full flex items-center justify-between p-4 md:p-5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-2xl transition-all group active:scale-[0.98]"
                 >
                   <div className="flex items-center space-x-4">
                     <div className="w-10 h-10 md:w-12 md:h-12 bg-amber-500 rounded-xl flex items-center justify-center shadow-lg shadow-amber-500/20 group-hover:bg-amber-400 transition-colors">
                       <ShieldCheck className="text-white" size={20} />
                     </div>
                     <div className="text-left">
                       <h3 className="font-bold text-white text-sm md:text-base">Acceso Administrador</h3>
                       <p className="text-[10px] md:text-xs text-slate-500 font-medium">Gestiona tu equipo y negocio</p>
                     </div>
                   </div>
                   <ChevronRight className="text-slate-700 group-hover:text-amber-500 group-hover:translate-x-1 transition-all" size={20} />
                 </button>
              </div>
            </>
          ) : (
            /* VISTA: FORMULARIO LOGIN ADMINISTRADOR */
            <div className="flex-1 flex flex-col p-8 md:p-12 animate-in slide-in-from-right duration-500">
              <button 
                onClick={() => setShowAdminForm(false)}
                className="self-start flex items-center gap-2 text-slate-500 hover:text-amber-500 transition-colors mb-8 group"
              >
                <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                <span className="text-[10px] font-black uppercase tracking-widest">Volver al equipo</span>
              </button>

              <div className="mb-10">
                <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight mb-2">Panel de Control</h2>
                <p className="text-slate-500 text-sm font-medium">Ingresa tus credenciales administrativas</p>
              </div>

              <form onSubmit={handleAdminSubmit} className="space-y-6 flex-1">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Correo Electrónico</label>
                  <div className="relative group">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-amber-500 transition-colors" size={20} />
                    <input 
                      required
                      type="email" 
                      value={adminCredentials.email}
                      onChange={(e) => setAdminCredentials({...adminCredentials, email: e.target.value})}
                      className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-white outline-none focus:ring-2 focus:ring-amber-500/50 focus:bg-white/10 transition-all font-medium"
                      placeholder="admin@barberpro.cl"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-1">Contraseña</label>
                  <div className="relative group">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 group-focus-within:text-amber-500 transition-colors" size={20} />
                    <input 
                      required
                      type="password" 
                      value={adminCredentials.password}
                      onChange={(e) => setAdminCredentials({...adminCredentials, password: e.target.value})}
                      className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/10 rounded-2xl text-white outline-none focus:ring-2 focus:ring-amber-500/50 focus:bg-white/10 transition-all font-medium"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                <div className="pt-4">
                  <button 
                    type="submit"
                    className="w-full bg-amber-500 hover:bg-amber-400 text-slate-900 py-5 rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-amber-500/10 transition-all active:scale-[0.98] flex items-center justify-center gap-3"
                  >
                    <span>Iniciar Sesión</span>
                    <ChevronRight size={18} />
                  </button>
                  <p className="text-center mt-6 text-slate-600 text-[10px] font-bold uppercase tracking-widest">
                    Acceso restringido a personal autorizado
                  </p>
                </div>
              </form>
            </div>
          )}
        </div>

        <footer className="text-center mt-8 md:mt-12 text-slate-600 text-[10px] font-black uppercase tracking-[0.3em] opacity-40">
          &copy; {new Date().getFullYear()} BarberPro Management Suite v2.5
        </footer>
      </div>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.1);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(245, 158, 11, 0.3);
        }
      `}</style>
    </div>
  );
};

export default Login;
