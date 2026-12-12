import { streamResponse } from "@lovable.dev/ai-gateway";

export type ProfessionInput = { name: string; description: string; imageUrl: string | null };

const INSTRUCTIONS =
  "أنت مساعد لموقع ERMA. تُعطى بيانات رسمة لشخصية (الاسم، الوصف، وربما الصورة). " +
  "اقترح مهنة واحدة مناسبة للشخصية بالعربية في كلمة إلى أربع كلمات فقط، مثل: «طبيب» أو «قائد الحرس الملكي». " +
  "أعد المهنة فقط دون شرح أو علامات ترقيم أو علامات تنصيص.";

/** Asks the AI Gateway for a short Arabic profession draft for one artwork. */
export async function suggestProfessionText(input: ProfessionInput): Promise<string> {
  const text = `اسم الرسمة: ${input.name}\nالوصف: ${input.description || "لا يوجد وصف"}`;
  const stream = await streamResponse({
    model: "openai/gpt-6.1-sol",
    instructions: INSTRUCTIONS,
    input: [
      {
        role: "user",
        content: input.imageUrl
          ? [
              { type: "input_text", text },
              { type: "input_image", image_url: input.imageUrl, detail: "low" },
            ]
          : [{ type: "input_text", text }],
      },
    ],
  });
  let out = "";
  for await (const event of stream) {
    if (event.type === "response.output_text.delta") out += event.delta;
  }
  return out.replace(/["«»\n]/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
}
