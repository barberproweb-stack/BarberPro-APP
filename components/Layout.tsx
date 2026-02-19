
import React, { useState } from 'react';
import { LayoutDashboard, Users, Settings, LogOut, CalendarDays, ExternalLink, Globe, User, UsersRound, Store, Bell, Copy, Check, Link as LinkIcon } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  role: 'ADMIN' | 'BARBER' | null;
  onLogout: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  barberName?: string;
  barberPhoto?: string;
  barberSlug?: string;
  notificationCount?: number;
}

const Layout: React.FC<LayoutProps> = ({ 
  children, 
  role, 
  onLogout, 
  activeTab, 
  setActiveTab, 
  barberName, 
  barberPhoto, 
  barberSlug,
  notificationCount = 0 
}) => {
  const [copied, setCopied] = useState(false);

  const menuItems = [
    { id: 'dashboard', label: 'Agenda', icon: CalendarDays, roles: ['ADMIN', 'BARBER'] },
    { id: 'admin', label: 'Negocio', icon: Store, roles: ['ADMIN'] },
    { id: 'clients', label: 'Clientes', icon: UsersRound, roles: ['ADMIN'] },
    { id: 'settings', label: 'Configuración', icon: Settings, roles: ['BARBER'] },
  ];

  const filteredItems = menuItems.filter(item => item.roles.includes(role || ''));

  const getBookingPath = () => {
    if (role === 'BARBER' && barberSlug) {
      return `#/book/${barberSlug}`;
    }
    return `#/book`;
  };

  const getFullBookingUrl = () => {
    const baseUrl = window.location.href.split('#')[0];
    return `${baseUrl}${getBookingPath()}`;
  };

  const handleCopyLink = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    // Feedback háptico (vibración corta) para dispositivos compatibles
    if (navigator.vibrate) {
      navigator.vibrate(50);
    }

    navigator.clipboard.writeText(getFullBookingUrl());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-slate-50">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-64 bg-slate-900 text-white flex-shrink-0 flex-col sticky top-0 h-screen">
        <div className="p-8 border-b border-slate-800">
          <h1 className="text-xl font-black tracking-tighter text-amber-500">BARBER<span className="text-white">PRO</span></h1>
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-1">Management Suite</p>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          {filteredItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center space-x-3 px-4 py-4 rounded-2xl transition-all relative ${
                activeTab === item.id 
                  ? 'bg-amber-500 text-slate-900 shadow-lg shadow-amber-500/20 font-bold' 
                  : 'text-slate-400 hover:bg-white/5 hover:text-white'
              }`}
            >
              <item.icon size={20} />
              <span>{item.label}</span>
              {item.id === 'dashboard' && notificationCount > 0 && (
                <span className="absolute right-4 w-5 h-5 bg-red-500 text-white text-[10px] flex items-center justify-center rounded-full border-2 border-slate-900">
                  {notificationCount}
                </span>
              )}
            </button>
          ))}

          <div className="pt-6 mt-6 border-t border-slate-800">
            <p className="px-4 text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3">Portal Público</p>
            <div className="px-2">
              <div className="flex items-stretch rounded-2xl border border-slate-800 overflow-hidden bg-slate-950/20 group h-14">
                <a
                  href={getBookingPath()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 flex items-center justify-center space-x-2 px-3 text-slate-400 hover:bg-amber-500/10 hover:text-amber-500 transition-all border-r border-slate-800 group"
                  title="Vista previa del portal"
                >
                  <Globe size={16} className="group-hover:rotate-12 transition-transform shrink-0" />
                  <span className="text-[10px] font-black uppercase tracking-tighter truncate">Abrir</span>
                </a>
                <button
                  onClick={handleCopyLink}
                  className={`px-5 flex items-center justify-center transition-all active:scale-95 ${
                    copied 
                      ? 'bg-green-500 text-white' 
                      : 'text-slate-500 hover:bg-amber-500/10 hover:text-amber-500'
                  }`}
                  title="Copiar link para Instagram"
                >
                  {copied ? (
                    <div className="flex items-center space-x-1">
                      <Check size={14} />
                      <span className="text-[9px] font-black uppercase">Ok</span>
                    </div>
                  ) : (
                    <div className="flex items-center space-x-1">
                      <Copy size={14} />
                      <span className="text-[9px] font-black uppercase">Copiar</span>
                    </div>
                  )}
                </button>
              </div>
              {copied && (
                <p className="text-center text-[8px] font-black text-green-500 uppercase tracking-widest mt-2 animate-in fade-in slide-in-from-top-1">
                  ¡Listo para Instagram!
                </p>
              )}
            </div>
          </div>
        </nav>
        <div className="p-4 border-t border-slate-800">
          <button
            onClick={onLogout}
            className="w-full flex items-center space-x-3 px-4 py-4 rounded-2xl text-red-400 hover:bg-red-500/10 transition-colors font-medium"
          >
            <LogOut size={20} />
            <span>Cerrar Sesión</span>
          </button>
        </div>
      </aside>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900 text-white z-[100] border-t border-white/5 pb-safe">
        <div className="flex justify-around items-center h-16 px-1">
          {filteredItems.map(item => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center space-y-1 min-w-[60px] transition-all relative ${
                activeTab === item.id ? 'text-amber-500 scale-110' : 'text-slate-500'
              }`}
            >
              <item.icon size={20} className={activeTab === item.id ? 'stroke-[2.5px]' : 'stroke-[2px]'} />
              <span className="text-[9px] font-black uppercase tracking-wider">{item.label}</span>
              {item.id === 'dashboard' && notificationCount > 0 && (
                <span className="absolute top-0 right-2 w-4 h-4 bg-red-500 text-white text-[8px] flex items-center justify-center rounded-full border border-slate-900">
                  {notificationCount}
                </span>
              )}
            </button>
          ))}
          
          {/* BOTÓN INTUITIVO DE COPIA EN MÓVIL */}
          <button
            onClick={handleCopyLink}
            className={`flex flex-col items-center justify-center space-y-1 min-w-[70px] transition-all px-2 py-1 rounded-xl active:scale-90 ${
              copied ? 'text-green-500 bg-green-500/10' : 'text-amber-500'
            }`}
          >
            <div className="relative">
              {copied ? <Check size={20} /> : <LinkIcon size={20} />}
              {!copied && <div className="absolute -top-1 -right-1 w-2 h-2 bg-amber-500 rounded-full animate-ping"></div>}
            </div>
            <span className="text-[9px] font-black uppercase tracking-tighter whitespace-nowrap">
              {copied ? '¡COPIADO!' : 'LINK CITAS'}
            </span>
          </button>

          <button
            onClick={onLogout}
            className="flex flex-col items-center justify-center space-y-1 min-w-[60px] text-red-400 opacity-60"
          >
            <LogOut size={20} />
            <span className="text-[9px] font-black uppercase tracking-wider text-center">SALIR</span>
          </button>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
        <header className="h-16 md:h-20 bg-white border-b border-slate-100 flex items-center px-4 md:px-10 sticky top-0 z-40 backdrop-blur-md bg-white/80">
          <div className="md:hidden mr-3">
             <h1 className="text-sm font-black tracking-tighter text-amber-500">B<span className="text-slate-900">P</span></h1>
          </div>
          <h2 className="text-lg md:text-xl font-bold text-slate-800 capitalize">
            {menuItems.find(i => i.id === activeTab)?.label || 'Panel'}
          </h2>
          <div className="ml-auto flex items-center space-x-3 md:space-x-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold text-slate-800 leading-none">{barberName || (role === 'ADMIN' ? 'Admin' : 'Dashboard')}</p>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                {role === 'ADMIN' ? 'Admin' : 'Barbero'}
              </p>
            </div>
            {barberPhoto ? (
              <img 
                src={barberPhoto} 
                className="w-8 h-8 md:w-10 md:h-10 rounded-xl object-cover border-2 border-slate-100 shadow-sm" 
                alt="Profile" 
              />
            ) : (
              <div className="w-8 h-8 md:w-10 md:h-10 bg-slate-100 rounded-xl flex items-center justify-center text-slate-400">
                <User size={18} />
              </div>
            )}
          </div>
        </header>
        <div className="p-4 md:p-10">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;
