import { GoogleGenAI, Type } from "@google/genai";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODELS = {
  FAST: "gemini-2.5-flash",
  REASONING: "gemini-2.5-flash", 
};

/**
 * General Chat Consultant
 */
export const sendChatMessage = async (history: { role: string; parts: { text: string }[] }[], message: string) => {
  try {
    const chat = ai.chats.create({
      model: MODELS.FAST,
      history: history,
      config: {
        systemInstruction: "Você é um consultor empresarial sênior chamado 'Nexus'. Você é especialista em estratégia, finanças e operações. Suas respostas devem ser concisas, acionáveis e em Português do Brasil. Use formatação Markdown para listas e ênfases.",
      }
    });

    const result = await chat.sendMessage({ message });
    return result.text;
  } catch (error) {
    console.error("Chat Error:", error);
    throw error;
  }
};

/**
 * Market Trends with Google Search Grounding
 */
export const searchMarketTrends = async (query: string) => {
  try {
    const response = await ai.models.generateContent({
      model: MODELS.REASONING,
      contents: `Analise as tendências de mercado atuais para: ${query}. Forneça um resumo executivo focado em oportunidades de negócios e ameaças emergentes.`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text;
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    // Extract sources efficiently
    const sources = groundingChunks
      .filter((chunk: any) => chunk.web?.uri && chunk.web?.title)
      .map((chunk: any) => ({
        title: chunk.web.title,
        uri: chunk.web.uri
      }));

    // Remove duplicates based on URI
    const uniqueSources = sources.filter((v, i, a) => a.findIndex(t => (t.uri === v.uri)) === i);

    return {
      text: text || "Não foi possível obter informações no momento.",
      sources: uniqueSources
    };
  } catch (error) {
    console.error("Search Error:", error);
    throw error;
  }
};

/**
 * Marketing Content Generator
 */
export const generateMarketingContent = async (prompt: string, platform: string) => {
  try {
    const response = await ai.models.generateContent({
      model: MODELS.FAST,
      contents: `Atue como um especialista em Marketing Digital. Crie conteúdo para a plataforma: ${platform}.
      Contexto/Pedido do usuário: ${prompt}.
      
      Regras:
      1. Use tom persuasivo e profissional.
      2. Inclua sugestões de hashtags se for rede social.
      3. Inclua uma 'Call to Action' (CTA) clara.
      `,
    });
    return response.text;
  } catch (error) {
    console.error("Marketing Gen Error:", error);
    throw error;
  }
};

/**
 * SWOT Analysis Generator (JSON Mode)
 */
export const generateSwotAnalysis = async (businessDescription: string) => {
  try {
    const response = await ai.models.generateContent({
      model: MODELS.FAST,
      contents: `Realize uma análise SWOT detalhada para o seguinte negócio: ${businessDescription}. Retorne apenas JSON válido.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
            weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
            opportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
            threats: { type: Type.ARRAY, items: { type: Type.STRING } },
            analysis: { type: Type.STRING, description: "Uma breve conclusão estratégica baseada na matriz." }
          },
          required: ["strengths", "weaknesses", "opportunities", "threats", "analysis"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("SWOT Error:", error);
    throw error;
  }
};
