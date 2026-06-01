import Groq from "groq-sdk";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export async function summarizeUrl(
  url: string,
  title: string
): Promise<{ success: boolean; summary?: string; error?: string }> {
  if (!process.env.GROQ_API_KEY) {
    return { success: false, error: "AI service not configured" };
  }

  try {
    const response = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "user",
          content: `用中文总结以下网页，100-200字，简洁有信息量。

标题: ${title}
网址: ${url}

直接输出总结内容，不要加任何前缀。`,
        },
      ],
    });

    const summary = response.choices[0]?.message?.content;
    if (!summary) {
      return { success: false, error: "AI returned empty response" };
    }

    return { success: true, summary };
  } catch (err) {
    console.error("Groq API error:", err);
    return { success: false, error: "Failed to generate summary" };
  }
}
