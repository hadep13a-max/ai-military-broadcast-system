import type { MLCEngine } from "@mlc-ai/web-llm";

export const OFFLINE_MODEL_ID = "Llama-3.2-1B-Instruct-q4f16_1-MLC";

export type EditorialMode = "polish" | "shorten" | "proofread";

export type ModelProgress = {
  progress: number;
  text: string;
};

let enginePromise: Promise<MLCEngine> | null = null;

const modeInstructions: Record<EditorialMode, string> = {
  polish:
    "Biên tập lại theo văn phong phát thanh chính thức, câu gọn và dễ nghe; giữ nguyên đầy đủ mọi sự kiện.",
  shorten:
    "Rút gọn để đọc phát thanh, nhưng giữ lại tên riêng, đơn vị, thời gian, con số và các ý chính.",
  proofread:
    "Chỉ sửa lỗi chính tả, dấu câu và khoảng trắng; không đổi ý, không viết lại nội dung.",
};

export function buildEditorialMessages(text: string, mode: EditorialMode) {
  return [
    {
      role: "system" as const,
      content:
        `Bạn là trợ lý biên tập bản tin tiếng Việt chạy hoàn toàn trên thiết bị. ${modeInstructions[mode]} ` +
        "Không tự thêm tên người, đơn vị, ngày giờ, số liệu, mệnh lệnh hay dữ kiện mới. " +
        "Giữ nguyên chính xác tên riêng, ngày tháng và con số trong bản gốc. " +
        "Nếu nội dung không rõ, giữ nguyên và đánh dấu [cần kiểm tra]. Chỉ trả về bản đã biên tập.",
    },
    { role: "user" as const, content: text },
  ];
}

export async function prepareOfflineEngine(
  onProgress?: (progress: ModelProgress) => void,
): Promise<MLCEngine> {
  if (typeof navigator === "undefined" || !("gpu" in navigator)) {
    throw new Error("Thiết bị này chưa hỗ trợ WebGPU.");
  }

  if (!enginePromise) {
    enginePromise = import("@mlc-ai/web-llm").then(({ CreateMLCEngine }) =>
      CreateMLCEngine(OFFLINE_MODEL_ID, {
        initProgressCallback: ({ progress, text }) => onProgress?.({ progress, text }),
      }),
    );
  }

  try {
    return await enginePromise;
  } catch (error) {
    enginePromise = null;
    throw error;
  }
}

export async function editBroadcastText(
  text: string,
  mode: EditorialMode,
  onText?: (text: string) => void,
): Promise<string> {
  const engine = await prepareOfflineEngine();
  const stream = await engine.chat.completions.create({
    messages: buildEditorialMessages(text, mode),
    stream: true,
    temperature: 0.15,
    max_tokens: 640,
  });

  let result = "";
  for await (const chunk of stream) {
    const delta = chunk.choices[0]?.delta.content;
    if (typeof delta === "string") {
      result += delta;
      onText?.(result);
    }
  }

  const cleanedResult = result.trim();
  if (!cleanedResult) throw new Error("Mô hình chưa tạo được nội dung.");
  return cleanedResult;
}