
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    productName: {
      type: Type.STRING,
      description: "שם המוצר בעברית",
    },
    isSafe: {
      type: Type.BOOLEAN,
      description: "האם המוצר בטוח לצריכה",
    },
    allergensFound: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "רשימת אלרגנים שנמצאו בעברית",
    },
    summary: {
      type: Type.STRING,
      description: "הסבר קצר ותמציתי בעברית",
    },
  },
  required: ["productName", "isSafe", "allergensFound", "summary"],
};

export async function analyzeProduct(
  input: { text?: string; imageBase64?: string },
  activeAllergens: string[]
): Promise<AnalysisResult> {
  const prompt = `
    Analyze this food product for these specific allergens: ${activeAllergens.join(", ")}.
    
    ${input.text ? `PRODUCT SEARCH QUERY: ${input.text}` : "IMAGE IDENTIFICATION: Identify the product from the image. Look for brand names, product titles, ingredient lists, or barcodes."}
    
    CRITICAL RULES:
    1. PRIORITIZE human safety. If ANY ingredient or "may contain" traces match the allergens list, isSafe must be FALSE.
    2. RESPOND IN HEBREW.
    3. isSafe: FALSE if ANY allergen or hidden traces found.
    4. summary: Provide a one-sentence safety explanation in Hebrew.
    5. Be extremely concise.
    6. If a barcode is visible, use it to identify the product accurately.
  `;

  const contents: any[] = [{ text: prompt }];
  if (input.imageBase64) {
    contents.push({
      inlineData: {
        mimeType: "image/jpeg",
        data: input.imageBase64,
      },
    });
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: { parts: contents },
    config: {
      responseMimeType: "application/json",
      responseSchema: ANALYSIS_SCHEMA,
      temperature: 0, // Deterministic results for safety
    },
  });

  try {
    const text = response.text.trim();
    return JSON.parse(text);
  } catch (e) {
    console.error("Failed to parse Gemini response", e);
    throw new Error("שגיאה בניתוח הנתונים מהשרת. נסה שוב.");
  }
}
