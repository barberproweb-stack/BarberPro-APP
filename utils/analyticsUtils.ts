
import { Appointment, Barber, Service, BusinessStats, DaySchedule } from '../types';
import { isToday, isThisWeek, isThisMonth, parseISO, getHours, differenceInMinutes, parse } from 'date-fns';
import { getChileanDate } from './dateUtils';

export const calculateBusinessStats = (
  appointments: Appointment[],
  barbers: Barber[],
  services: Service[]
): BusinessStats => {
  const confirmedApps = appointments.filter(a => a.status === 'CONFIRMED');
  const serviceMap = new Map(services.map(s => [s.id, s]));

  // 1. Revenue
  const revenue = {
    today: 0,
    week: 0,
    month: 0
  };

  confirmedApps.forEach(app => {
    const service = serviceMap.get(app.serviceId);
    if (!service) return;

    const appDate = parseISO(app.date);
    const price = service.price;

    if (isToday(appDate)) revenue.today += price;
    if (isThisWeek(appDate, { weekStartsOn: 1 })) revenue.week += price;
    if (isThisMonth(appDate)) revenue.month += price;
  });

  // 2. Service Ranking
  const rankingMap = new Map<string, { count: number; revenue: number }>();
  confirmedApps.forEach(app => {
    const service = serviceMap.get(app.serviceId);
    if (!service) return;

    const current = rankingMap.get(service.name) || { count: 0, revenue: 0 };
    rankingMap.set(service.name, {
      count: current.count + 1,
      revenue: current.revenue + service.price
    });
  });

  const serviceRanking = Array.from(rankingMap.entries())
    .map(([name, stats]) => ({ name, ...stats }))
    .sort((a, b) => b.revenue - a.revenue);

  // 3. Team Metrics (Occupancy calculation)
  const teamMetrics = barbers.map(barber => {
    const barberApps = confirmedApps.filter(a => a.barberId === barber.id);
    const barberRevenue = barberApps.reduce((sum, app) => sum + (serviceMap.get(app.serviceId)?.price || 0), 0);
    
    // Occupancy logic: (Sum of service minutes today / working minutes today)
    const todayApps = barberApps.filter(a => isToday(parseISO(a.date)));
    const serviceMinutes = todayApps.reduce((sum, app) => sum + (serviceMap.get(app.serviceId)?.durationMinutes || 0), 0);
    
    const dayOfWeek = getChileanDate().getDay();
    const dayConfig = barber.workingHours?.daily.find(d => d.dayIndex === dayOfWeek);
    
    let occupancyRate = 0;
    if (dayConfig && dayConfig.enabled) {
      const start = parse(dayConfig.start, 'HH:mm', new Date());
      const end = parse(dayConfig.end, 'HH:mm', new Date());
      let totalWorkingMinutes = differenceInMinutes(end, start);
      
      // Subtract break if exists
      if (barber.workingHours?.breakStart && barber.workingHours?.breakEnd) {
        const bStart = parse(barber.workingHours.breakStart, 'HH:mm', new Date());
        const bEnd = parse(barber.workingHours.breakEnd, 'HH:mm', new Date());
        totalWorkingMinutes -= differenceInMinutes(bEnd, bStart);
      }

      occupancyRate = totalWorkingMinutes > 0 ? (serviceMinutes / totalWorkingMinutes) * 100 : 0;
    }

    return {
      barberId: barber.id,
      barberName: barber.name,
      totalAppointments: barberApps.length,
      revenue: barberRevenue,
      occupancyRate: Math.min(Math.round(occupancyRate), 100)
    };
  });

  // 4. Rush Hours
  const hourCounts = new Array(24).fill(0);
  confirmedApps.forEach(app => {
    const hour = getHours(parseISO(app.date));
    hourCounts[hour]++;
  });

  const rushHours = hourCounts
    .map((count, hour) => ({ hour, count }))
    .filter(h => h.hour >= 8 && h.hour <= 22); // Focus on business hours

  // 5. Retention
  const clientMap = new Map<string, number>();
  appointments.forEach(app => {
    const key = app.clientPhone;
    clientMap.set(key, (clientMap.get(key) || 0) + 1);
  });

  const totalClients = clientMap.size;
  const recurringClients = Array.from(clientMap.values()).filter(count => count > 1).length;
  const retentionRate = totalClients > 0 ? (recurringClients / totalClients) * 100 : 0;

  return {
    revenue,
    serviceRanking,
    teamMetrics,
    rushHours,
    retention: {
      rate: Math.round(retentionRate),
      totalClients,
      recurringClients
    }
  };
};
