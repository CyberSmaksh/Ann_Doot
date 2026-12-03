import { NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const { imageData } = await request.json();
    if (!imageData || typeof imageData !== "string" || !imageData.startsWith("data:image/")) {
      return NextResponse.json({ error: "Please provide a valid food image." }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({
        demo: true,
        name: "Prepared surplus meal",
        category: "Cooked meal",
        description: "A prepared meal ready for provider review.",
        flags: ["Confirm ingredients and allergens with the provider"],
        note: "Demo analysis: add GEMINI_API_KEY to .env.local to enable Gemini."
      });
    }

    const match = imageData.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
    if (!match) return NextResponse.json({ error: "Image format could not be read." }, { status: 400 });

    const ai = new GoogleGenAI({ apiKey });
    const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
    const result = await ai.models.generateContent({
      model,
      contents: [{
        role: "user",
        parts: [
          { inlineData: { mimeType: match[1], data: match[2] } },
          { text: "Describe only what is visibly identifiable in this food image. Return concise JSON with keys name, category, description, flags. flags should list possible ingredient/allergen questions for the provider to verify. Never claim the food is safe, fresh, edible, or free of allergens based on the image. If uncertain, say so." }
        ]
      }],
      config: { responseMimeType: "application/json" }
    });

    const text = result.text || "{}";
    let parsed: unknown;
    try { parsed = JSON.parse(text); } catch { parsed = { name: "Food item", category: "Unclassified", description: text, flags: ["Please verify ingredients with the provider"] }; }
    return NextResponse.json({ ...((parsed && typeof parsed === "object") ? parsed : {}), demo: false });
  } catch (error) {
    console.error("Food analysis failed:", error);
    return NextResponse.json({ error: "Image analysis failed. You can still enter the food details manually." }, { status: 500 });
  }
}
