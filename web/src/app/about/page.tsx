import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Container } from "@/components/layouts/container";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { OFFICIAL, SITE } from "@/config/site";
import { bills, sessionsWithBills } from "@/data";
import { EVALUATION, SURVEY } from "@/features/issues/issues";
import { routes } from "@/lib/routes";
import { formatDate, formatYearMonth } from "@/lib/utils/date";

export const metadata: Metadata = { title: "このサイトについて" };

const SOURCES = [
  { label: "令和8年 市議会提出議案", href: OFFICIAL.billList },
  { label: "令和7年 市議会提出議案", href: OFFICIAL.billList2025 },
  { label: "議案の一覧と審議結果", href: OFFICIAL.results },
  { label: "意見書・決議", href: OFFICIAL.opinions },
  { label: "議会・委員会の開催日程", href: OFFICIAL.schedule },
  { label: "令和8年度 予算の概要", href: OFFICIAL.budget },
  { label: "予算・補正予算の概要", href: OFFICIAL.hosei },
  { label: "令和7年度 決算の概要", href: OFFICIAL.settlement },
  { label: EVALUATION.label, href: EVALUATION.url },
];

export default function AboutPage() {
  const explained = bills.filter((bill) => bill.explained).length;
  return (
    <Container className="pt-28 pb-14 leading-relaxed md:pt-8">
      <Breadcrumb
        items={[
          { label: "トップ", href: routes.home() },
          { label: "このサイトについて" },
        ]}
      />
      <h1 className="mt-4 mb-8 text-3xl font-bold">このサイトについて</h1>
      <Section title="目的">
        <p>{SITE.description}</p>
        <p>
          「{SITE.name}
          」は、個人が非公式に運営するサイトです。姫路市議会公式サイトの資料をもとに作成しています。姫路市・姫路市議会の公式サイトではありません。
        </p>
        {/* 本家の FORK_GUIDELINES.md の必須要件5。消さない */}
        <p>これは政党チームみらいが運営しているものではありません。</p>
        <p>サイト作成者提案はAIをベースに考えたものです。</p>
      </Section>
      <Section title="載せているもの">
        <p>
          2025年6月から
          {formatYearMonth(sessionsWithBills[0].end)}
          までの7回の定例会に出された、議案・諮問・議員提出議案の
          {bills.length}件です。
          {explained === bills.length
            ? "すべてに、わかりやすい題名と説明を付けました。"
            : `このうち${explained}件に、わかりやすい題名と説明を付けました。残りは「解説は準備中」とし、公式の件名と提案理由だけを載せています。`}
        </p>
        <p>
          請願と陳情、市長からの報告、質問した議員の名前は載せていません。賛否は、公式の議員別の一覧を、会派ごとの人数にまとめました。議案の資料に個人の名前がある場合も、このサイトには書いていません。
        </p>
      </Section>
      <Section title="テーマの分け方">
        <p>
          議案のテーマは、
          <ExternalLink href={SURVEY.url}>{SURVEY.label}</ExternalLink>
          の質問を、市の総合計画の政策をもとに26の分野に分け、「予算・税金」「市役所・市議会の運営」の2つを足したものです。どの議案をどのテーマに入れるかは、AIが議案の内容から決めました。市の分類ではありません。
        </p>
      </Section>
      <Section title="説明の作り方">
        <p>
          題名と説明は、公式資料をもとにAIを使って書いたものです。333件のうち178件は1件ずつ書き、契約・購入・人事・指定管理者・決算などの155件は、議案書から取り出した金額や期限を決まった形の文に入れました。議案の件数と賛否の人数の合計は、プログラムで確かめています。契約の変更で、公式の一覧の説明と議案書の金額が食い違うものは、議案書の金額で書き、そのことを説明に記しました。
        </p>
        <p>
          資料は{formatDate(SITE.checkedOn)}
          に確かめました。その後の訂正や更新は、次の確認まで反映されません。正確な内容は公式資料をご確認ください。
        </p>
      </Section>
      <Section title="更新">
        <p>
          公式資料を確かめて、変わったところを直します。直した内容は
          <Link
            href={routes.updates()}
            className="text-primary-accent underline"
          >
            更新の記録
          </Link>
          に載せます。
        </p>
      </Section>
      <Section title="もとにした公式資料">
        <ul className="list-disc space-y-1 pl-6">
          {SOURCES.map((source) => (
            <li key={source.href}>
              <ExternalLink href={source.href}>{source.label}</ExternalLink>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="ソースコードとライセンス">
        <p>
          <ExternalLink href={SITE.upstreamSite}>みらい議会</ExternalLink>の
          <ExternalLink href={SITE.upstreamRepo}>公開コード</ExternalLink>
          を、札幌市議会用に改変した「わかる議会＠札幌市」を、2026年12月28日に姫路市議会用に改変したものです。ライセンスは
          AGPL-3.0 です。
        </p>
        <p>
          本家との主な違いは、データベースを使わず公式資料から作ったデータを読むこと、衆議院・参議院の流れを市議会の流れに変えたこと、AIチャットとAIインタビューを外したことです。
        </p>
        <p>
          {SITE.sourceRepo ? (
            <ExternalLink href={SITE.sourceRepo}>
              このサイトのソースコード
            </ExternalLink>
          ) : (
            "この版は公開前です。公開するときに、ソースコードへのリンクをここに載せます。"
          )}
        </p>
      </Section>
    </Container>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-9 space-y-3">
      <h2 className="text-xl font-bold">{title}</h2>
      {children}
    </section>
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
