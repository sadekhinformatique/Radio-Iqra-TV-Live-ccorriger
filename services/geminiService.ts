import { GoogleGenAI, Type } from '@google/genai';
import { RadioFact, StationConfig } from '../types';

/**
 * Bloc "Le saviez-vous" alimenté par Gemini.
 * L'IA est OPTIONNELLE : sans clé (variable API_KEY), les faits définis dans
 * `config/station.config.ts` sont utilisés. Aucune erreur n'est affichée.
 */

const apiKey = process.env.API_KEY || '';

const buildContext = (station: StationConfig) => `
Nom : ${station.name}
Slogan : ${station.slogan}
Fréquence : ${station.frequency}
Zone : ${station.location}
Description : ${station.description}
Mission : ${station.about.text}
`;

export const getRadioFacts = async (station: StationConfig): Promise<RadioFact[]> => {
  if (!apiKey) return station.facts;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model: 'gemini-2.0-flash',
      contents: `À partir de ce contexte de station de radio :\n${buildContext(
        station
      )}\nGénère 3 faits courts, élégants et utiles pour les auditeurs de l'application web. Réponds en JSON.`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              content: { type: Type.STRING },
            },
            required: ['title', 'content'],
          },
        },
      },
    });

    const text = response.text || '[]';
    const parsed = JSON.parse(text) as RadioFact[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : station.facts;
  } catch (error) {
    console.warn('Faits IA indisponibles, utilisation des faits locaux.', error);
    return station.facts;
  }
};
