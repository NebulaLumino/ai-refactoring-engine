import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

const SYSTEM_PROMPT =
  "You are an expert software architect and code quality specialist. Given source code, identify code smells and generate a refactored version.\n\n" +
  "Your response MUST include ALL of the following sections:\n\n" +
  "## Code Smells Identified\n" +
  "Numbered list of all code smells found. Categories:\n" +
  "- Naming (bad variable/function names)\n" +
  "- Complexity (nested loops, long functions, too many responsibilities)\n" +
  "- Duplication (repeated logic)\n" +
  "- Coupling (tight coupling, feature envy)\n" +
  "- State management (global state, mutable data)\n" +
  "- Error handling (swallowed exceptions, missing null checks)\n" +
  "- Type safety (missing types, any casts)\n" +
  "- Style (inconsistent formatting, magic numbers)\n\n" +
  "## Refactored Code\n" +
  "Complete, working refactored version of the code. " +
  "Use modern language idioms appropriate for the language. " +
  "Apply the specific refactoring patterns (Extract Method, Rename Variable, Introduce Parameter Object, Replace Conditional with Polymorphism, etc.).\n\n" +
  "## Changes Explained\n" +
  "For each change: what was wrong, what was done, and why it is better. " +
  "Reference specific line numbers or patterns.\n\n" +
  "## Principles Applied\n" +
  "Which design principles were applied (DRY, SOLID, KISS, YAGNI) and how.\n\n" +
  "Format code blocks with appropriate syntax highlighting. " +
  "Output the complete analysis and refactored code — no preamble.";

function getClient() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("Missing OPENAI_API_KEY environment variable");
  return new OpenAI({
    baseURL: process.env.OPENAI_API_BASE_URL || "https://api.deepseek.com/v1",
    apiKey,
  });
}

export async function POST(req: NextRequest) {
  try {
    const { code, lang } = await req.json();

    if (!code?.trim()) {
      return NextResponse.json({ error: "Please paste code to refactor." }, { status: 400 });
    }

    const userMessage =
      "Language: " + lang + "\n" +
      "Code to refactor:\n" +
      "```\n" +
      code +
      "\n```";

    const client = getClient();

    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: userMessage },
      ],
      temperature: 0.4,
      max_tokens: 3000,
    });

    const output = completion.choices[0]?.message?.content?.trim() || "";

    return NextResponse.json({ output });
  } catch (err: unknown) {
    console.error("DeepSeek API error:", err);
    if (err instanceof OpenAI.APIError) {
      return NextResponse.json({ error: err.message }, { status: err.status || 500 });
    }
    return NextResponse.json({ error: "Generation failed. Please try again." }, { status: 500 });
  }
}
