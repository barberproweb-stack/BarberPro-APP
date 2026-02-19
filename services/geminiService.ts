
import { GoogleGenAI } from "@google/genai";
import { Appointment, Service, BusinessStats } from "../types";
import { formatChilean } from "../utils/dateUtils";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const summarizeAgenda = async (appointments: Appointment[], services: Service[]) => {
  if (!appointments || appointments.length === 0) return "Sin citas hoy. ¡Día de relax!";
  if (!services) services = [];

  const ai = getAI();
  const summaryPrompt = `
    Eres un asistente para barberos. Tienes la siguiente lista de citas para hoy:
    ${appointments.map(a => {
      const s = services.find(srv => srv.id === a.serviceId);
      const serviceName = s?.name || "Servicio no especificado";
      const timeStr = a.date ? formatChilean(a.date, 'HH:mm') : "Hora pendiente";
      return `- ${a.clientName || "Cliente"} para ${serviceName} a las ${timeStr}`;
    }).join('\n')}
    
    Genera un resumen motivador y profesional en 3 líneas de cómo se ve el día de trabajo.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: summaryPrompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "¡Buen día! Tienes varias citas programadas. ¡A darle con todo!";
  }
};

export const analyzeBusinessPerformance = async (stats: BusinessStats) => {
  const ai = getAI();
  const prompt = `
    Eres un consultor experto en negocios de barbería (Business Coach).
    Analiza las siguientes métricas actuales de mi negocio y dame 3 consejos estratégicos claros y breves.
    
    MÉTRICAS:
    - Ingresos Mensuales: $${stats.revenue.month.toLocaleString()}
    - Tasa de Retención de Clientes: ${stats.retention.rate}%
    - Servicio más rentable: ${stats.serviceRanking[0]?.name || 'N/A'}
    - Equipo: ${stats.teamMetrics.map(t => `${t.barberName} (${t.occupancyRate}% ocupación)`).join(', ')}
    
    Responde en un tono profesional, motivador y directo. Máximo 4 líneas de texto.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini BI Error:", error);
    return "Mantén el enfoque en la calidad del servicio y la fidelización de tus clientes actuales para asegurar ingresos estables.";
  }
};

export const suggestServiceDescription = async (serviceName: string) => {
  const ai = getAI();
  const prompt = `Escribe una descripción comercial corta y atractiva (máximo 150 caracteres) para un servicio de barbería llamado: "${serviceName}".`;
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    return "Servicio profesional de alta calidad.";
  }
};

export const resolveAddress = async (partialAddress: string, coords?: { lat: number; lng: number }) => {
  const ai = getAI();
  const prompt = `Encuentra la dirección completa y oficial para este lugar de interés o dirección parcial: "${partialAddress}". Responde SOLO con la dirección formateada (Calle, Número, Comuna/Ciudad, País).`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }],
        toolConfig: coords ? {
          retrievalConfig: {
            latLng: {
              latitude: coords.lat,
              longitude: coords.lng
            }
          }
        } : undefined
      },
    });
    return response.text?.trim() || partialAddress;
  } catch (error) {
    console.error("Error al resolver dirección:", error);
    return partialAddress;
  }
};

export const generateConfirmationEmails = async (barberName: string, clientName: string, serviceName: string, dateStr: string) => {
  const ai = getAI();
  const prompt = `
    Genera dos textos breves para correos de confirmación de una barbería:
    1. Para el CLIENTE (${clientName}): Confirmando su cita con ${barberName} para el servicio "${serviceName}" el ${dateStr}. Debe ser amable.
    2. Para el BARBERO (${barberName}): Avisándole que ${clientName} reservó "${serviceName}" el ${dateStr}. Debe ser informativo.
    
    Responde en formato JSON plano con las llaves "cliente" y "barbero".
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    return JSON.parse(response.text);
  } catch (error) {
    return {
      cliente: `Hola ${clientName}, tu cita ha sido confirmada.`,
      barbero: `Hola ${barberName}, tienes una nueva cita con ${clientName}.`
    };
  }
};
