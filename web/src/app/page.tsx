import { ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/layouts/container";
import { SITE } from "@/config/site";
import { UPDATES } from "@/config/updates";
import { sessions } from "@/data";
import { BillDisclaimer } from "@/features/bills/server/components/bill-disclaimer";
import { issueFields } from "@/features/issues/fields";
import { type Issue, issues } from "@/features/issues/issues";
import { PolicyNameTable } from "@/features/issues/policy-names";
import { CommentBadge } from "@/features/issues/public-comment";
import { CurrentSession } from "@/features/sessions/client/components/current-session";
import { routes } from "@/lib/routes";
import { formatDate } from "@/lib/utils/date";

export const metadata: Metadata = {
  title: {
    absolute: `${SITE.name}｜市議会で決まったことと暮らしの課題を、やさしい言葉で`,
  },
};

export default function Home() {
  return (
    <Container className="pt-28 pb-14 md:pt-6">
      <div>
        {/* 画面には出さない見出し。読み上げソフトがページの題名として使う */}
        <h1 className="sr-only">{SITE.name}</h1>
        {/* SNS用の画像(tools/ogp/ogp.html)と、色と言葉をそろえた帯 */}
        <div className="mb-4 flex flex-col items-center gap-3 rounded-2xl border-b-8 border-primary-accent bg-linear-to-b from-mirai-gradient-end to-mirai-surface px-4 py-5 text-center">
          <p className="text-lg leading-normal font-bold sm:text-2xl">
            市議会で決まったことと
            <br />
            暮らしの課題を、やさしい言葉で
          </p>
          <p className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm font-bold">
            <span className="rounded-full bg-primary-accent px-4 py-1 text-white">
              市民の非公式サイト
            </span>
            <Link
              href={routes.about()}
              className="py-1.5 text-primary-accent underline"
            >
              このサイトについて
            </Link>
          </p>
        </div>
        <p className="mb-4 text-center text-sm leading-relaxed">
          <Link href={routes.updates()} className="inline-block py-1.5">
            更新：{formatDate(UPDATES[0].on)}{" "}
            <span className="inline-block text-primary-accent underline">
              {UPDATES[0].title}
            </span>
          </Link>
        </p>
        <CurrentSession sessions={sessions} initialToday={SITE.checkedOn} />
      </div>

      <section id="kadai" className="mt-10 scroll-mt-28">
        <div className="mb-5">
          <h2 className="text-[28px] leading-normal font-bold sm:text-[34px]">
            暮らしの{issues.length}の課題
          </h2>
          <Link
            href={routes.issues()}
            className="inline-flex items-center gap-0.5 py-2 text-sm font-bold text-primary-accent underline"
          >
            アンケートを読む
            <ChevronRight className="size-4 shrink-0" aria-hidden />
          </Link>
          <p className="mt-1 text-sm leading-relaxed text-mirai-text-secondary">
            市の総合計画の9つの分野に分けて並べました。並びは順位ではありません。解決策は、サイト作成者が公式資料をもとに考えた案です。市や市議会の見解ではありません。
          </p>
          <div className="mt-3">
            <PolicyNameTable />
          </div>
        </div>
        {issueFields.map(({ field, items }) => (
          <div key={field} className="mt-7">
            <h3 className="mb-3 text-lg font-bold">{field}</h3>
            <IssueList items={items} />
          </div>
        ))}
      </section>

      <div className="mt-14">
        <BillDisclaimer />
      </div>
    </Container>
  );
}

function IssueList({ items }: { items: Issue[] }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {items.map((issue) => (
        <li key={issue.id}>
          <Link
            href={routes.issue(issue.id)}
            className="flex h-full flex-col gap-1.5 rounded-xl border border-black bg-white p-4 hover:bg-muted/50"
          >
            <span className="text-base font-bold">{issue.title}</span>
            <span className="text-sm text-mirai-text-secondary">
              {issue.stage}
            </span>
            <CommentBadge
              comments={issue.comments}
              initialToday={SITE.checkedOn}
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
