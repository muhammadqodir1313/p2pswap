import { createFileRoute } from "@tanstack/react-router";
import { EditorialLanding } from "@/components/landing/EditorialLanding";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "PeerSwap — Bilim va ko‘nikma almashish" },
      {
        name: "description",
        content:
          "Bilganingizni o‘rgating, boshqalardan o‘rganing. PeerSwap’da bilim almashish uchun hamkor toping. Suhbatlar hozircha faqat mahalliy sinovda mavjud.",
      },
      { property: "og:title", content: "PeerSwap — Bilim va ko‘nikma almashish" },
      {
        property: "og:description",
        content:
          "Bilim va amaliy ko‘nikmalarni almashish uchun hamkor toping. Suhbatlar hozircha faqat mahalliy sinov muhitida mavjud.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: EditorialLanding,
});
