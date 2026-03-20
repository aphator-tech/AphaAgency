import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function researchTrends() {
  const prompt = `
    You are a world-class technical researcher for a high-end dev agency.
    Scan for the following trends in the developer community (simulated):
    1. AI Coding Assistants (Cursor, Windsurf, etc.)
    2. Low-Code/No-Code Stacks (n8n, Supabase, etc.)
    3. GitHub Automation (Actions, Workflows)
    4. Freelancer Systems (Invoicing, Client management)

    For each trend, provide:
    - Title
    - Category
    - Source (GitHub, HN, Twitter, etc.)
    - Scores (1-10) for: Relevance, Velocity, Gap Analysis, Monetization
    - Summary (1 sentence)

    Return the data as a JSON array of objects.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });

    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Research Agent Error:", error);
    return [];
  }
}

export async function writeArticle(topic: string) {
  const prompt = `
    Write a high-density, technical walkthrough for the topic: "${topic}".
    Target audience: Young developers and freelancers.
    Style: Minimalist, authoritative, deep technical detail, working code snippets.
    Structure:
    - Context (Why this matters now)
    - The Stack (Tools used)
    - Implementation (Step-by-step with code)
    - Tradeoffs (Honest assessment)
    - Next Steps (Single clear CTA)

    Return as Markdown.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: prompt,
    });

    return response.text;
  } catch (error) {
    console.error("Writer Agent Error:", error);
    return "Failed to generate article.";
  }
}
