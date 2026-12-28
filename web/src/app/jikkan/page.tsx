import type { Metadata } from "next";
import { Container } from "@/components/layouts/container";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { SurveyRanking } from "@/features/issues/survey-ranking";
import { routes } from "@/lib/routes";

export const metadata: Metadata = {
  title: "市民実感の「市の総合計画」達成率",
  description:
    "姫路市の市民アンケート(2026年2月)で、まちの今を「できている」と感じるかを聞いた、47の質問の結果です。",
};

export default function JikkanPage() {
  return (
    <Container className="pt-28 pb-12 leading-relaxed md:pt-8">
      <Breadcrumb
        items={[
          { label: "トップ", href: routes.home() },
          { label: "市民実感の「市の総合計画」達成率" },
        ]}
      />
      <h1 className="mt-4 mb-4 text-[26px] leading-snug font-bold sm:text-3xl">
        市民実感の「市の総合計画」達成率
      </h1>
      <SurveyRanking />
    </Container>
  );
}
