import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Container } from "@/components/layouts/container";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { SITE } from "@/config/site";
import { CitizenWishes } from "@/features/issues/citizen-wishes";
import { EVALUATION, issues } from "@/features/issues/issues";
import { PolicyNameTable } from "@/features/issues/policy-names";
import { routes } from "@/lib/routes";
import { formatDate } from "@/lib/utils/date";

export const metadata: Metadata = {
  title: `アンケート結果と、${issues.length}の課題の説明`,
  description: `姫路市の市民が「重点を置くべき」と選んだことと、暮らしの${issues.length}の課題について、公式資料による事実と、解決策の案をまとめました。`,
};

export default function IssuesPage() {
  return (
    <Container className="pt-28 pb-12 leading-relaxed md:pt-8">
      <Breadcrumb
        items={[
          { label: "トップ", href: routes.home() },
          { label: "アンケート" },
        ]}
      />
      <h1 className="mt-4 mb-4 text-[26px] leading-snug font-bold sm:text-3xl">
        アンケート結果と、{issues.length}の課題の説明
      </h1>
      <p className="mb-4 rounded-lg border border-stance-neutral bg-stance-neutral-badge-bg px-5 py-4 text-sm">
        「事実」と「いまの状況」は公式資料によります。
        <strong>
          市の財政と物価高を加えたこと、「根っこにあるもの」、「市と市議会でできること」は、サイト作成者が考えた案です。
        </strong>
        「国や兵庫県などに求めること」には、市の要望、市議会の意見書、サイト作成者の案のどれかを印で示しました。「サイト作成者の案」表示部分は提案であり、市や市議会の見解ではなく、効果を確かめたものでもありません。
        {formatDate(SITE.checkedOn)}に確かめた資料によります。
      </p>

      <CitizenWishes />

      <section className="mb-10 space-y-3">
        <h2 className="mt-8 text-[22px] font-bold">
          暮らしの{issues.length}の課題に共通すること
        </h2>
        <p>
          多くの課題が、
          <strong>働く人が減ることと、費用が増えること</strong>
          につながっています。市の資料では、15〜64歳の人口は2010年の34万人から、2050年には22万8,500人へ、32.8%減る見込みです。
        </p>
        <p>
          そのため、「全部をこれまでどおり続ける」という答えは選びにくくなっています。解決策の案には、良くなることだけでなく、
          <strong>引きかえになること</strong>も書きました。
        </p>
        <h3 className="pt-2 font-bold">課題の選び方</h3>
        <p>
          市の総合計画の政策をもとにした26の課題と、どの分野にも影響する市の財政と物価高です。財政と物価高は、サイト作成者が加えました。
        </p>
        <h3 className="pt-2 font-bold">課題の並べ方</h3>
        <p>
          市の総合計画「ふるさと・ひめじプラン2030」の9つの分野に分け、計画の順に並べました。順位ではありません。「物価高への支援」は当てはまる分野がないので、最後に「そのほか」として置きました。
        </p>
        <h3 className="pt-2 font-bold">市の自己評価</h3>
        <p>
          市は、総合計画の26の政策について、目標にどれだけ届いたかを、高い順に
          S・A・B・C・D
          の5段階で評価しています。課題ごとのページの初めに、「市の自己評価」としてその記号を載せました。「市役所の手続きと、信頼」は市の2つの政策をまとめた課題、「市の財政」と「物価高への支援」はサイト作成者が加えた課題なので、記号はありません。
        </p>
        <h3 className="pt-2 font-bold">
          国や兵庫県に頼むときに大事なこと(サイト作成者の案)
        </h3>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            「足りない額」を数字で示す。障がい福祉や介護の地域区分のように、近くの市との差を出すと、何を直せばよいかが伝わります。
          </li>
          <li>
            同じ悩みの市と組む。人の確保や老朽化は、播磨の市町や、ほかの中核市と一緒に求めます。
          </li>
          <li>
            返事を待つ間も、市でできることを進める。要望や意見書に、国が従う義務はありません。
          </li>
        </ul>
        <p className="text-sm">
          出典:
          <ExternalLink href="https://www.city.himeji.lg.jp/shisei/cmsfiles/contents/0000002/2486/plan2029.pdf">
            姫路市行財政改革プラン2029
          </ExternalLink>
          (人口の見込み)、
          <ExternalLink href={EVALUATION.url}>{EVALUATION.label}</ExternalLink>
        </p>
      </section>

      <PolicyNameTable />
    </Container>
  );
}

function ExternalLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="text-primary-accent underline"
    >
      {children}
    </a>
  );
}
