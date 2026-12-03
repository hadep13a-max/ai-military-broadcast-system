import { createFileRoute } from "@tanstack/react-router";
import { Workbench } from "@/components/omir-ai/workbench";

export const Route = createFileRoute("/")({
  component: Workbench,
  head: () => ({
    meta: [
      { title: "OMIR-AI — Hệ thống truyền thanh nội bộ" },
      {
        name: "description",
        content:
          "Soạn, kiểm duyệt và chuẩn bị bản tin phát thanh nội bộ với công cụ biên tập AI chạy ngoại tuyến.",
      },
      { property: "og:title", content: "OMIR-AI — Hệ thống truyền thanh nội bộ" },
      {
        property: "og:description",
        content:
          "Soạn, kiểm duyệt và chuẩn bị bản tin phát thanh nội bộ với công cụ biên tập AI chạy ngoại tuyến.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
});
