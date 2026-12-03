import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Workbench } from "@/components/omir-ai/workbench";

describe("OMIR-AI workbench", () => {
  it("saves a draft in the current session and reopens it from the library", () => {
    render(<Workbench />);

    fireEvent.click(screen.getByRole("button", { name: "Lưu bản nháp" }));
    expect(screen.getByRole("status")).toHaveTextContent("Đã giữ bản nháp trong phiên làm việc này.");

    fireEvent.click(screen.getByRole("button", { name: "Kho tư liệu" }));
    expect(screen.getAllByText("Thông báo lịch phát thanh nội bộ").length).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: "Mở bản tin" })).toBeInTheDocument();
  });
});