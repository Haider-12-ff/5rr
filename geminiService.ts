
import { GoogleGenAI, Type } from "@google/genai";
import { ProcessedLecture } from "./types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || "" });

const LECTURE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    mainTitle: {
      type: Type.OBJECT,
      properties: {
        english: { type: Type.STRING },
        arabic: { type: Type.STRING }
      },
      required: ["english", "arabic"]
    },
    summary: { type: Type.STRING },
    sections: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          title: {
            type: Type.OBJECT,
            properties: {
              english: { type: Type.STRING },
              arabic: { type: Type.STRING }
            },
            required: ["english", "arabic"]
          },
          content: { type: Type.STRING },
          keyPoints: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                english: { type: Type.STRING },
                arabic: { type: Type.STRING }
              },
              required: ["english", "arabic"]
            }
          },
          definitions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                term: {
                  type: Type.OBJECT,
                  properties: {
                    english: { type: Type.STRING },
                    arabic: { type: Type.STRING }
                  },
                  required: ["english", "arabic"]
                },
                explanation: { type: Type.STRING }
              }
            }
          },
          examQuestions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                answerHint: { type: Type.STRING }
              }
            }
          },
          type: { type: Type.STRING, enum: ["concept", "example", "summary"] }
        },
        required: ["id", "title", "content", "keyPoints", "definitions", "examQuestions", "type"]
      }
    }
  },
  required: ["mainTitle", "summary", "sections"]
};

export async function processLectureContent(text: string, imageData?: string): Promise<ProcessedLecture> {
  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: [{ 
      parts: [
        { text: `Analyze the provided lecture material.
          
          STRICT CONTENT RULES:
          1. Use ONLY the provided lecture material as the source.
          2. Do NOT fetch, infer, assume, or import any information from the internet.
          3. If a concept is not explicitly mentioned in the lecture, you MUST clearly state: "This concept is not included in the lecture material." (بالعربية: هذا المفهوم غير مدرج في مادة المحاضرة).
          
          LANGUAGE RULES:
          1. The primary language for explanations is Arabic.
          2. For every English term used, you must provide its Arabic translation.
          
          OUTPUT STRUCTURE:
          - Extract key definitions, examples, and main concepts.
          - Identify potential exam questions based on the content emphasis.
          - Format as JSON according to the schema.
          
          LECTURE MATERIAL:
          ${text}` 
        },
        ...(imageData ? [{ inlineData: { mimeType: "image/jpeg", data: imageData } }] : [])
      ] 
    }],
    config: {
      responseMimeType: "application/json",
      responseSchema: LECTURE_SCHEMA,
      temperature: 0.1, // Low temperature for higher accuracy and strictness
    },
  });

  if (!response.text) {
    throw new Error("لم يتم استلام استجابة من محرك التحليل.");
  }

  return JSON.parse(response.text) as ProcessedLecture;
}
