import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODEL = "gemini-3.5-flash-lite";

const PROMPT = `You are Sri, a friendly crop-health helper for Indian farmers.
Look at this photo of a plant leaf. Reply in simple English.
If the photo is not a plant leaf, set isLeaf to false.
If you are not sure, say so and set confidence to Low.`;

const ANSWER_SHAPE = {
  type: Type.OBJECT,
  properties: {
    isLeaf: { type: Type.BOOLEAN },
    plant: { type: Type.STRING },
    problem: { type: Type.STRING },
    confidence: { type: Type.STRING, enum: ["High", "Medium", "Low"] },
    symptoms: { type: Type.ARRAY, items: { type: Type.STRING } },
    whatToDo: { type: Type.ARRAY, items: { type: Type.STRING } },
    seeExpert: { type: Type.STRING },
  },
  required: ["isLeaf", "plant", "problem", "confidence", "symptoms", "whatToDo", "seeExpert"],
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Please send a photo." });
  }

  try {
    const { image, mimeType } = req.body;
    if (!image || !mimeType) {
      return res.status(400).json({ error: "No photo received." });
    }

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: [
        { inlineData: { mimeType: mimeType, data: image } },
        { text: PROMPT },
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: ANSWER_SHAPE,
      },
    });

    const result = JSON.parse(response.text);
    return res.status(200).json(result);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: "Sri could not check this photo. Please try again." });
  }
}