import { GoogleGenAI, GenerateContentResponse } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function* streamLegendResponse(
  systemInstruction: string,
  history: { role: "user" | "model"; parts: { text: string }[] }[],
  message: string,
): AsyncGenerator<string, void, unknown> {
  try {
    const chat = ai.chats.create({
      model: "gemini-3-flash-preview",
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    // To simulate history, we'd normally pass it to create, but the SDK doesn't directly support history in `create` config easily here without `history` array.
    // Let's just send the message. If we need history, we can format it as a single prompt or use the chat object's internal state if we keep it around.
    // For simplicity in this stateless function, we'll just prepend history to the message if needed, or better, we can just use generateContentStream with contents array.

    // Let's use generateContentStream for better history control
    const contents = history.map((msg) => ({
      role: msg.role,
      parts: msg.parts,
    }));

    contents.push({
      role: "user",
      parts: [{ text: message }],
    });

    const responseStream = await ai.models.generateContentStream({
      model: "gemini-3-flash-preview",
      contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    for await (const chunk of responseStream) {
      const c = chunk as GenerateContentResponse;
      if (c.text) {
        yield c.text;
      }
    }
  } catch (error) {
    console.error("Error generating response:", error);
    yield "I seem to have lost my connection to the mortal realm. Please try again.";
  }
}
