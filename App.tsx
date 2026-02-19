
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useParams } from 'react-router-dom';
import { AppState, UserRole, Barber, Appointment, ShopSettings, Notification } from './types';
import { MOCK_BARBERS, MOCK_APPOINTMENTS, INITIAL_SERVICES } from './constants';
import { formatChilean } from './utils/dateUtils';
import Layout from './components/Layout';
import Dashboard from './views/Dashboard';
import AdminView from './views/AdminView';
import Settings from './views/Settings';
import Login from './views/Login';
import BookingView from './views/BookingView';
import ClientsView from './views/ClientsView';

const STORAGE_KEY = 'barberpro_data_v1';

const DEFAULT_SHOP_SETTINGS: ShopSettings = {
  name: 'Elite Barber Studio',
  address: 'Santiago, Chile',
  bannerUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=1200',
  instagramUrl: 'https://instagram.com',
  facebookUrl: 'https://facebook.com',
  whatsappNumber: '+56900000000'
};

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        return {
          ...parsed,
          currentUser: null,
          role: null,
          shopSettings: parsed.shopSettings || DEFAULT_SHOP_SETTINGS,
          notifications: parsed.notifications || []
        };
      } catch (e) {
        console.error("Error cargando datos de localStorage", e);
      }
    }
    return {
      currentUser: null,
      role: null,
      barbers: MOCK_BARBERS,
      appointments: MOCK_APPOINTMENTS,
      shopSettings: DEFAULT_SHOP_SETTINGS,
      notifications: []
    };
  });

  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    const dataToSave = {
      barbers: state.barbers,
      appointments: state.appointments,
      shopSettings: state.shopSettings,
      notifications: state.notifications
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dataToSave));
  }, [state.barbers, state.appointments, state.shopSettings, state.notifications]);

  const handleLogin = (role: UserRole, barber?: Barber) => {
    setState(prev => ({ ...prev, role, currentUser: barber || null }));
    setActiveTab(role === 'ADMIN' ? 'admin' : 'dashboard');
  };

  const handleLogout = () => {
    setState(prev => ({ ...prev, role: null, currentUser: null }));
  };

  const handleUpdateShop = (shopSettings: ShopSettings) => {
    setState(prev => ({ ...prev, shopSettings }));
  };

  const handleAddBarber = (barber: Barber) => {
    const barberWithServices = { ...barber, services: INITIAL_SERVICES, shopName: state.shopSettings.name };
    setState(prev => ({ ...prev, barbers: [...prev.barbers, barberWithServices] }));
  };

  const handleDeleteBarber = (id: string) => {
    setState(prev => ({ ...prev, barbers: prev.barbers.filter(b => b.id !== id) }));
  };

  const handleUpdateBarber = (id: string | undefined, updates: Partial<Barber>) => {
    if (!id) return;
    setState(prev => {
      const updatedBarbers = prev.barbers.map(b => b.id === id ? { ...b, ...updates } : b);
      const isCurrentUser = prev.currentUser?.id === id;
      return {
        ...prev,
        barbers: updatedBarbers,
        currentUser: isCurrentUser ? { ...prev.currentUser!, ...updates } : prev.currentUser
      };
    });
  };

  const handleNewBooking = (appointment: Appointment) => {
    const newNotification: Notification = {
      id: Math.random().toString(36).substr(2, 9),
      barberId: appointment.barberId,
      title: 'Nueva Reserva',
      message: `${appointment.clientName} ha reservado una cita para el ${formatChilean(appointment.date, "d 'de' MMMM")}.`,
      timestamp: new Date().toISOString(),
      read: false,
      type: 'BOOKING'
    };
    
    setState(prev => ({ 
      ...prev, 
      appointments: [...prev.appointments, appointment],
      notifications: [newNotification, ...prev.notifications]
    }));
  };

  const handleUpdateAppointment = (id: string, status: Appointment['status']) => {
    setState(prev => ({
      ...prev,
      appointments: prev.appointments.map(app => 
        app.id === id ? { ...app, status } : app
      )
    }));
  };

  const handleBatchCancelAppointments = (ids: string[]) => {
    setState(prev => ({
      ...prev,
      appointments: prev.appointments.map(app => 
        ids.includes(app.id) ? { ...app, status: 'CANCELLED' } : app
      )
    }));
  };

  const handleMarkNotificationsRead = () => {
    if (!state.currentUser) return;
    setState(prev => ({
      ...prev,
      notifications: prev.notifications.map(n => 
        n.barberId === state.currentUser?.id ? { ...n, read: true } : n
      )
    }));
  };

  const BookingWrapper = () => {
    const { slug } = useParams();
    return (
      <BookingView 
        barbers={state.barbers} 
        onBook={handleNewBooking} 
        preselectedBarberSlug={slug}
        shopSettings={state.shopSettings}
      />
    );
  };

  if (!state.role) {
    return (
      <HashRouter>
        <Routes>
          <Route path="/book" element={<BookingWrapper />} />
          <Route path="/book/:slug" element={<BookingWrapper />} />
          <Route path="*" element={<Login onLogin={handleLogin} barbers={state.barbers} />} />
        </Routes>
      </HashRouter>
    );
  }

  const unreadCount = state.notifications.filter(n => 
    !n.read && (state.role === 'ADMIN' ? true : n.barberId === state.currentUser?.id)
  ).length;

  return (
    <HashRouter>
      <Routes>
        <Route path="/book" element={<BookingWrapper />} />
        <Route path="/book/:slug" element={<BookingWrapper />} />
        <Route path="/" element={
          <Layout 
            role={state.role} 
            onLogout={handleLogout} 
            activeTab={activeTab} 
            setActiveTab={setActiveTab}
            barberName={state.currentUser?.name}
            barberPhoto={state.currentUser?.photoUrl}
            barberSlug={state.currentUser?.bookingSlug}
            notificationCount={unreadCount}
          >
            {activeTab === 'dashboard' && (
              <Dashboard 
                appointments={state.appointments} 
                barber={state.currentUser} 
                barbers={state.barbers}
                services={state.currentUser?.services || INITIAL_SERVICES}
                notifications={state.notifications.filter(n => state.role === 'ADMIN' ? true : n.barberId === state.currentUser?.id)}
                onUpdateAppointment={handleUpdateAppointment}
                onBatchCancel={handleBatchCancelAppointments}
                onClearNotifications={handleMarkNotificationsRead}
              />
            )}
            {activeTab === 'admin' && (
              <AdminView 
                barbers={state.barbers} 
                shopSettings={state.shopSettings}
                appointments={state.appointments}
                onAddBarber={handleAddBarber} 
                onDeleteBarber={handleDeleteBarber} 
                onUpdateShop={handleUpdateShop}
                onUpdateBarber={handleUpdateBarber}
                onBatchCancel={handleBatchCancelAppointments}
              />
            )}
            {activeTab === 'clients' && (
              <ClientsView 
                appointments={state.appointments}
                barbers={state.barbers}
                services={INITIAL_SERVICES} 
              />
            )}
            {activeTab === 'settings' && state.currentUser && (
              <Settings 
                barber={state.currentUser} 
                onUpdate={(updates) => handleUpdateBarber(state.currentUser?.id, updates)} 
              />
            )}
          </Layout>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
};

export default App;
