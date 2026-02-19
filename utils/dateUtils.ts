
import { format as fnsFormat, parseISO, startOfDay as fnsStartOfDay } from 'date-fns';
import { es } from 'date-fns/locale';

/**
 * Obtiene la fecha actual ajustada a la zona horaria de Chile.
 * Devuelve un objeto Date cuyos métodos locales (getHours, etc) reflejan la hora en Santiago.
 */
export const getChileanDate = (date: Date | string = new Date()): Date => {
  const d = typeof date === 'string' ? parseISO(date) : date;
  
  // Usamos Intl para obtener los componentes exactos en la zona de Chile
  const formatter = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Santiago',
    year: 'numeric',
    month: 'numeric',
    day: 'numeric',
    hour: 'numeric',
    minute: 'numeric',
    second: 'numeric',
    hour12: false,
  });

  const parts = formatter.formatToParts(d);
  const map = new Map(parts.map(p => [p.type, p.value]));

  const year = parseInt(map.get('year')!);
  const month = parseInt(map.get('month')!) - 1;
  const day = parseInt(map.get('day')!);
  const hour = parseInt(map.get('hour')!);
  const minute = parseInt(map.get('minute')!);
  const second = parseInt(map.get('second')!);

  return new Date(year, month, day, hour, minute, second);
};

/**
 * Devuelve el inicio del día (00:00:00) en tiempo de Chile.
 */
export const getChileanToday = (): Date => {
  return fnsStartOfDay(getChileanDate());
};

/**
 * Formatea una fecha forzando la zona horaria de Chile y el idioma español.
 */
export const formatChilean = (date: Date | string, formatStr: string): string => {
  const d = getChileanDate(date);
  return fnsFormat(d, formatStr, { locale: es });
};

/**
 * Wrapper de parseISO que asegura consistencia.
 */
export const parseChileanISO = (isoString: string): Date => {
  return parseISO(isoString);
};
