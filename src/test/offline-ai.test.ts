import { describe, expect, it } from "vitest";

import { buildEditorialMessages } from "@/lib/offline-ai";

describe("offline broadcast editing prompt", () => {
  it("keeps the original broadcast text unchanged for the on-device model", () => {
    const source = "Lịch họp lúc 08:00 ngày 12/12.";
    const messages = buildEditorialMessages(source, "polish");
    const userMessage = messages.find((message) => message.role === "user");

    expect(userMessage?.content).toBe(source);
  });

  it("instructs the model not to invent names, dates, or figures", () => {
    const messages = buildEditorialMessages("Bản tin mẫu.", "shorten");
    const systemMessage = messages.find((message) => message.role === "system");

    expect(systemMessage?.content).toContain("Không tự thêm tên người, đơn vị, ngày giờ, số liệu");
  });
});