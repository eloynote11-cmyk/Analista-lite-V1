import { GoogleGenAI, Type } from "@google/genai";
import { Match, Standing, AIAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY! });

export const generatePrediction = async (
  match: Match,
  homeStanding?: Standing,
  awayStanding?: Standing
): Promise<AIAnalysis> => {
  const prompt = `
    Analiza el próximo partido de fútbol y proporciona predicciones probabilísticas.
    TODA LA RESPUESTA DEBE ESTAR EN ESPAÑOL.
    
    INFORMACIÓN DEL PARTIDO:
    Liga: ${match.competition.name}
    Equipo Local: ${match.homeTeam.name} (Posición: ${homeStanding?.position || 'N/A'}, Puntos: ${homeStanding?.points || 'N/A'})
    Equipo Visitante: ${match.awayTeam.name} (Posición: ${awayStanding?.position || 'N/A'}, Puntos: ${awayStanding?.points || 'N/A'})
    
    ESTADÍSTICAS LOCAL (Temporada Actual):
    Jugados: ${homeStanding?.playedGames || 0}
    Ganados: ${homeStanding?.won || 0}
    Empatados: ${homeStanding?.draw || 0}
    Perdidos: ${homeStanding?.lost || 0}
    Goles a Favor: ${homeStanding?.goalsFor || 0}
    Goles en Contra: ${homeStanding?.goalsAgainst || 0}
    
    ESTADÍSTICAS VISITANTE (Temporada Actual):
    Jugados: ${awayStanding?.playedGames || 0}
    Ganados: ${awayStanding?.won || 0}
    Empatados: ${awayStanding?.draw || 0}
    Perdidos: ${awayStanding?.lost || 0}
    Goles a Favor: ${awayStanding?.goalsFor || 0}
    Goles en Contra: ${awayStanding?.goalsAgainst || 0}

    Basado en estos datos, proporciona un análisis EXTENSIVO, PROFESIONAL y DETALLADO con múltiples líneas para cada mercado:
    1. Probabilidades del Resultado del Partido (1, X, 2).
    2. Goles Totales: Más/Menos de 0.5, 1.5, 2.5, 3.5, 4.5 y Ambos Marcan.
    3. Goles por Equipo: Más/Menos de 0.5, 1.5, 2.5 para CADA equipo.
    4. Córners: Totales (O/U 7.5, 8.5, 9.5, 10.5) y por equipo (O/U 3.5, 4.5, 5.5).
    5. Tarjetas: Totales (O/U 2.5, 3.5, 4.5) y por equipo (O/U 1.5, 2.5).
    6. Faltas: Totales Más/Menos de 18.5, 21.5, 24.5.
    7. Primera Mitad: Resultado (1, X, 2) y Goles O/U 0.5/1.5.
    8. Hándicaps: Asiático y Europeo para el partido.
    10. Marcador Exacto: Los 3 resultados más probables.
    11. Análisis de Forma: Proporciona EXACTAMENTE 5 caracteres representando los últimos 5 partidos (p. ej. "GEGPP"). DEBES usar 'G' (Ganado), 'E' (Empate), 'P' (Perdido).
    12. Un análisis táctico de ALTO NIVEL en ESPAÑOL, considerando estilos de juego, bajas probables (si aplica) y contexto del partido.

    DEBES RELLENAR TODOS LOS CAMPOS DEL ESQUEMA JSON. EL CAMPO formAnalysis.home y formAnalysis.away DEBE TENER EXACTAMENTE 5 CARACTERES.
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          matchResult: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                market: { type: Type.STRING },
                outcome: { type: Type.STRING },
                probability: { type: Type.NUMBER },
                reasoning: { type: Type.STRING }
              }
            }
          },
          goals: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                market: { type: Type.STRING },
                outcome: { type: Type.STRING },
                probability: { type: Type.NUMBER },
                reasoning: { type: Type.STRING }
              }
            }
          },
          teamGoals: {
            type: Type.OBJECT,
            properties: {
              home: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { market: { type: Type.STRING }, outcome: { type: Type.STRING }, probability: { type: Type.NUMBER }, reasoning: { type: Type.STRING } } } },
              away: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { market: { type: Type.STRING }, outcome: { type: Type.STRING }, probability: { type: Type.NUMBER }, reasoning: { type: Type.STRING } } } }
            }
          },
          corners: {
            type: Type.OBJECT,
            properties: {
              total: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { market: { type: Type.STRING }, outcome: { type: Type.STRING }, probability: { type: Type.NUMBER }, reasoning: { type: Type.STRING } } } },
              home: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { market: { type: Type.STRING }, outcome: { type: Type.STRING }, probability: { type: Type.NUMBER }, reasoning: { type: Type.STRING } } } },
              away: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { market: { type: Type.STRING }, outcome: { type: Type.STRING }, probability: { type: Type.NUMBER }, reasoning: { type: Type.STRING } } } }
            }
          },
          cards: {
            type: Type.OBJECT,
            properties: {
              total: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { market: { type: Type.STRING }, outcome: { type: Type.STRING }, probability: { type: Type.NUMBER }, reasoning: { type: Type.STRING } } } },
              home: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { market: { type: Type.STRING }, outcome: { type: Type.STRING }, probability: { type: Type.NUMBER }, reasoning: { type: Type.STRING } } } },
              away: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { market: { type: Type.STRING }, outcome: { type: Type.STRING }, probability: { type: Type.NUMBER }, reasoning: { type: Type.STRING } } } }
            }
          },
          fouls: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                market: { type: Type.STRING },
                outcome: { type: Type.STRING },
                probability: { type: Type.NUMBER },
                reasoning: { type: Type.STRING }
              }
            }
          },
          firstHalf: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                market: { type: Type.STRING },
                outcome: { type: Type.STRING },
                probability: { type: Type.NUMBER },
                reasoning: { type: Type.STRING }
              }
            }
          },
          handicaps: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                market: { type: Type.STRING },
                outcome: { type: Type.STRING },
                probability: { type: Type.NUMBER },
                reasoning: { type: Type.STRING }
              }
            }
          },
          correctScore: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                market: { type: Type.STRING },
                outcome: { type: Type.STRING },
                probability: { type: Type.NUMBER },
                reasoning: { type: Type.STRING }
              }
            }
          },
          formAnalysis: {
            type: Type.OBJECT,
            properties: {
              home: { type: Type.STRING },
              away: { type: Type.STRING }
            }
          },
          topPrediction: {
            type: Type.OBJECT,
            properties: {
              market: { type: Type.STRING },
              outcome: { type: Type.STRING },
              probability: { type: Type.NUMBER },
              reasoning: { type: Type.STRING }
            }
          },
          detailedAnalysis: { type: Type.STRING }
        }
      }
    }
  });

  return JSON.parse(response.text || "{}") as AIAnalysis;
};

export const generateAssistantResponse = async (
  matches: { 
    premierLeague: Match[], 
    laLiga: Match[], 
    bundesliga: Match[], 
    serieA: Match[],
    ligue1: Match[],
    worldCup: Match[] 
  },
  data: {
    amount: string;
    type: string;
    subType: string;
    dates: string;
  }
) => {
  const entropy = Math.random().toString(36).substring(7);
  const timestamp = new Date().toISOString();
  
  const prompt = `
    Eres un Analista de Apuestas de ÉLITE con acceso a datos globales. 
    Tu objetivo es generar la ESTRATEGIA DE INVERSIÓN más rentable.
    
    SEMILLA DE VARIEDAD (Entropy): ${entropy}
    TIMESTAMP (ID): ${timestamp}
    (SÚPER REGLA DE VARIEDAD: El sistema de auditoría detecta repeticiones. Es vital que cada respuesta sea única. 
    - No uses siempre el mismo equipo de la Premier si hay valor en la Eredivisie o liga brasileña.
    - Si el usuario repite la consulta, CAMBIA totalmente el enfoque: si antes diste un mercado de tarjetas, ahora da uno de córners o un hándicap creativo.
    - Utiliza los datos de Serie A y Ligue 1 que antes ignorabas. Queremos ver recomendaciones de equipos como Lens, Atalanta, Fiorentina, Reims, etc.)

    DATOS DEL USUARIO:
    - Inversión (Stake): ${data.amount}€
    - Arquitectura: ${data.type}
    - Nivel de riesgo/Cuota: ${data.subType}
    - Rango de fechas: ${data.dates}
    
    LIGAS DISPONIBLES (Prioriza rotación entre ellas):
    PL: ${matches.premierLeague.map(m => `${m.homeTeam.name} vs ${m.awayTeam.name}`).join(", ")}
    PD: ${matches.laLiga.map(m => `${m.homeTeam.name} vs ${m.awayTeam.name}`).join(", ")}
    BL1: ${matches.bundesliga.map(m => `${m.homeTeam.name} vs ${m.awayTeam.name}`).join(", ")}
    SA: ${matches.serieA.map(m => `${m.homeTeam.name} vs ${m.awayTeam.name}`).join(", ")}
    FL1: ${matches.ligue1.map(m => `${m.homeTeam.name} vs ${m.awayTeam.name}`).join(", ")}
    WC: ${matches.worldCup.map(m => `${m.homeTeam.name} vs ${m.awayTeam.name}`).join(", ")}
    
    INSTRUCCIONES CRÍTICAS:
    1. GENERADOR DE ALEATORIEDAD: Utiliza la semilla ${entropy} para diversificar. No te estanques en La Liga o Premier. La Serie A y Ligue 1 son mercados de gran valor.
    2. COHERENCIA DE CUOTAS: Si la cuota objetivo es 1.85, no des un partido de 1.40. Ajusta el mercado (ej: Gana Local + Over 1.5) para que la cuota sea EXACTA o muy cercana a la solicitada.
    3. EXPLICACIÓN ELITE: La justificación debe sonar a experto, mencionando bajas, rachas o estadísticas avanzadas (xG) para dar confianza.
    3. SEGURIDAD TÉCNICA:
       - Simple: 1 evento.
       - Combinada Segura: MÁXIMO 3 partidos (cuotas bajas 1.25-1.45).
       - Combinada Media: 3-4 partidos.
       - Combinada Soñadora: 4+ partidos.
    4. VARIACIÓN DE MERCADOS: No uses solo 1X2. Usa Corners, Tarjetas, Goles por Mitad, Hándicaps Asiáticos.
    5. CÁLCULOS: totalPayout = Importe * Cuota total. netProfit = totalPayout - Importe.
    
    DEBES responder ÚNICAMENTE con un objeto JSON con esta estructura exacta:
    {
      "title": "Nombre de la Estrategia",
      "selections": [
        {
          "teams": "Equipo A vs Equipo B",
          "market": "Mercado elegido (ej: Victoria Local, +2.5 Goles)",
          "quota": 1.85,
          "reason": "Explicación táctica detallada basándote en la forma actual"
        }
      ],
      "totalQuota": 1.85,
      "stake": ${data.amount},
      "netProfit": 8.50,
      "totalPayout": 18.50,
      "confidence": 0.85,
      "eliteJustification": "Por qué esta combinación es superior hoy."
    }
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: { 
      responseMimeType: "application/json",
      temperature: 1.0 
    }
  });

  return JSON.parse(response.text || "{}");
};
