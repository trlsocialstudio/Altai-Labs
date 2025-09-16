import { GoogleGenAI, Type } from "@google/genai";
import { Palette, ColorInfo, PaletteType } from '../types';
import { hexToRgb, rgbToHsl, getContrastRatio } from '../utils/colorUtils';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.error("Gemini API key not found. Please set the API_KEY environment variable.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const colorResponseSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      hex: {
        type: Type.STRING,
        description: "The hexadecimal color code, e.g., '#RRGGBB'.",
      },
      name: {
        type: Type.STRING,
        description: "A creative and descriptive name for the color.",
      },
    },
    required: ["hex", "name"],
  },
};

const enhancePalette = (palette: { hex: string; name: string }[]): Palette => {
  return palette.map(({ hex, name }) => {
    const rgbColor = hexToRgb(hex);
    if (!rgbColor) {
      // Return a fallback color if hex is invalid
      return {
        hex: '#000000',
        name: 'Invalid Color',
        rgb: 'rgb(0, 0, 0)',
        hsl: 'hsl(0, 0%, 0%)',
        contrastOnWhite: '21.00',
        contrastOnBlack: '1.00',
      };
    }
    const hslColor = rgbToHsl(rgbColor.r, rgbColor.g, rgbColor.b);
    const white = { r: 255, g: 255, b: 255 };
    const black = { r: 0, g: 0, b: 0 };

    return {
      hex,
      name,
      rgb: `rgb(${rgbColor.r}, ${rgbColor.g}, ${rgbColor.b})`,
      hsl: `hsl(${hslColor.h}, ${hslColor.s}%, ${hslColor.l}%)`,
      contrastOnWhite: getContrastRatio(rgbColor, white),
      contrastOnBlack: getContrastRatio(rgbColor, black),
    };
  });
};

export const generatePalette = async (prompt: string, count: number, type: PaletteType): Promise<Palette> => {
  if (!API_KEY) {
    throw new Error("API Key is not configured.");
  }

  try {
    const harmonyInstruction = type === 'Harmonious' 
      ? 'a stunning, harmonious' 
      : `a stunning ${type.toLowerCase()}`;

    const numForWhiteText = Math.max(1, Math.floor(count / 2));
    const numForBlackText = Math.max(1, Math.ceil(count / 2));

    const fullPrompt = `
      As an expert color designer for accessible web UI, create ${harmonyInstruction} color palette with exactly ${count} colors for the theme: "${prompt}".

      **Strict Requirements**:
      1. The palette must have a balanced mix of light and dark colors.
      2. At least ${numForBlackText} color(s) must have a WCAG AA contrast ratio (4.5:1 or higher) against black text (#000000).
      3. At least ${numForWhiteText} color(s) must have a WCAG AA contrast ratio (4.5:1 or higher) against white text (#FFFFFF).
      4. All colors must be aesthetically pleasing and fit the theme.
    `;
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: fullPrompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: colorResponseSchema,
      },
    });

    const jsonString = response.text.trim();
    const parsedPalette = JSON.parse(jsonString);

    if (!Array.isArray(parsedPalette) || parsedPalette.length !== count) {
      throw new Error(`AI returned ${parsedPalette.length} colors instead of the requested ${count}.`);
    }

    return enhancePalette(parsedPalette);
  } catch (error) {
    console.error("Error generating palette with Gemini:", error);
    throw new Error("Failed to generate palette. The AI may be busy, or the prompt could be too restrictive. Please try again.");
  }
};

export const generateUsageGuide = async (palette: Palette, industry: string, useCase: string): Promise<string> => {
  if (!API_KEY) {
    throw new Error("API Key is not configured.");
  }

  try {
    const paletteString = palette.map((c, i) => `Color ${i + 1}: ${c.name} (${c.hex})`).join(', ');

    const prompt = `
      As an expert UI/UX designer, create a practical and direct usage guide for the color palette: [${paletteString}].
      The guide is for a brand in the **${industry}** industry, for a **${useCase}**.

      **Output MUST be a markdown bulleted list. NO intro, NO outro, NO headings.**
      For each item, specify the UI element, the color, and a brief justification.

      **STRICT FORMATTING EXAMPLE:**
      *   **Primary Background**: [Color Name] ([HEX]) - Justification...
      *   **Main Text**: [Color Name] ([HEX]) - Justification...
      *   **Primary CTA Button**: [Color Name] ([HEX]) - Justification...
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("Error generating usage guide with Gemini:", error);
    throw new Error("Failed to generate usage guide. The AI may be busy. Please try again.");
  }
};

export const translateText = async (text: string, targetLanguage: 'English' | 'Turkish'): Promise<string> => {
  if (!API_KEY) {
    throw new Error("API Key is not configured.");
  }

  try {
    const prompt = `
      Translate the following markdown bullet list to ${targetLanguage}.
      
      **Strict Rules**:
      1.  Maintain the exact markdown structure, including the asterisks for bullet points and double asterisks for bolding.
      2.  Do NOT add any introductory or concluding text.
      3.  Provide only the translated list.

      **Text to Translate**:
      ---
      ${text}
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error(`Error translating text to ${targetLanguage}:`, error);
    throw new Error(`Failed to translate guide. The AI may be busy. Please try again.`);
  }
};