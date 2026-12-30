import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { Container } from "@/components/layouts/container";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { SITE } from "@/config/site";
import { getBill } from "@/data";
import {
  IMPORTANCE_SURVEY,
  type Issue,
  issues,
  type Request,
  type Solution,
} from "@/features/issues/issues";
import { PolicyNameText } from "@/features/issues/policy-names";
import { focusOf, IMPORTANCE } from "@/features/issues/priorities";
import { ProposalNote } from "@/features/issues/proposal-note";
import { CommentNotice } from "@/features/issues/public-comment";
import { surveyOf } from "@/features/issues/survey";
import { routes } from "@/lib/routes";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => issues.map(({ id }) => ({ id }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const issue = issues.find((item) => item.id === id);
  return { title: issue?.title, description: issue?.summary };
}

export default async function IssuePage({ params }: Props) {
  const { id } = await params;
  const index = issues.findIndex((item) => item.id === id);
  if (index < 0) notFound();
  const issue = issues[index];

  return (
    <Container className="pt-28 pb-12 leading-relaxed md:pt-8">
      <Breadcrumb
        items={[
          { label: "トップ", href: routes.home() },
          { label: `暮らしの${issues.length}の課題`, href: routes.issueList() },
          { label: issue.title },
        ]}
      />
      <ProposalNote />
      <IssueArticle issue={issue} />
      <IssueNav index={index} />
    </Container>
  );
}

/** 前と次の課題、一覧へのリンク */
function IssueNav({ index }: { index: number }) {
  const prev = issues[index - 1];
  const next = issues[index + 1];
  const card =
    "flex min-h-16 items-center gap-2 rounded-xl border border-black bg-white px-4 py-3 hover:bg-muted/50";
  return (
    <nav aria-label="ほかの課題" className="mt-8">
      <div className="grid gap-3 sm:grid-cols-2">
        {next && (
          <Link
            href={routes.issue(next.id)}
            className={`${card} justify-end text-right sm:order-2`}
          >
            <span>
              <span className="block text-xs">次の課題</span>
              <span className="font-bold">{next.title}</span>
            </span>
            <ChevronRight className="size-5 shrink-0" aria-hidden />
          </Link>
        )}
        {prev && (
          <Link href={routes.issue(prev.id)} className={card}>
            <ChevronLeft className="size-5 shrink-0" aria-hidden />
            <span>
              <span className="block text-xs">前の課題</span>
              <span className="font-bold">{prev.title}</span>
            </span>
          </Link>
        )}
      </div>
      <Link
        href={routes.issueList()}
        className="mt-4 block py-3 text-center font-bold text-primary-accent underline"
      >
        {issues.length}の課題の一覧へ
      </Link>
    </nav>
  );
}

function IssueArticle({ issue }: { issue: Issue }) {
  const focus = focusOf(issue.id);
  const survey = surveyOf(issue.id);
  return (
    <article className="mt-5 flex flex-col gap-6 rounded-2xl border border-mirai-border bg-white p-5 sm:p-7">
      <div>
        <h1 className="text-2xl font-bold">{issue.title}</h1>
        <p className="mt-2 w-fit rounded-md bg-mirai-brand-mint px-2.5 py-1 text-sm font-bold text-mirai-brand-teal-deep">
          いま:{issue.stage}
        </p>
        <p className="mt-4">{issue.summary}</p>
        <CommentNotice
          comments={issue.comments}
          initialToday={SITE.checkedOn}
        />
        <p className="mt-3 text-sm">
          {focus ? (
            <>
              「{focus.name}」に重点を置くべきと選んだ人:
              <strong>{focus.percent.toFixed(1)}%</strong>
              (2022年度の調査。3つまで選択)
            </>
          ) : (
            <>
              2022年度の「重点を置くべきこと」の調査では、選択肢になかった課題です。
              {IMPORTANCE[issue.id] &&
                `2018年度の調査では、「${IMPORTANCE[issue.id]}」が、市の45の取り組みの平均より重要とされました。`}
            </>
          )}
        </p>
        <p className="mt-2 text-sm text-mirai-text-secondary">
          {survey ? (
            <>
              できていると感じるか(2026年2月の調査):「{survey.name}」と思う人:
              {survey.percent.toFixed(1)}% (前回は
              {survey.lastPercent.toFixed(1)}%)。
              <Link href={routes.jikkan()} className="underline">
                47の質問
              </Link>
              で、低いほうから
              {survey.rank}番目です。
            </>
          ) : (
            "2026年2月の調査でも、直接は聞いていません。暮らしへの影響が大きいため、サイト作成者が加えました。"
          )}
        </p>
        <div className="mt-4 rounded-lg border border-mirai-border bg-mirai-surface px-4 py-3 text-sm">
          <p>
            <span className="font-bold">市の政策名:</span>
            <PolicyNameText issueId={issue.id} />
          </p>
          {survey?.grades?.[1] && (
            <p className="mt-2">
              <span className="font-bold">
                市の自己評価:
                <span className="text-lg">{survey.grades[1]}</span>
              </span>
              <span className="block">
                目標にどれだけ届いたかの評価。高い順に S・A・B・C・D
              </span>
            </p>
          )}
        </div>
      </div>
      <Block title="事実">
        <Points items={issue.facts} />
      </Block>
      <Block title="根っこにあるもの" isProposal>
        <p>{issue.cause}</p>
      </Block>
      <Block title="いまの状況">
        <Points items={issue.progress} />
        <h3 className="mt-4 mb-2 text-sm font-bold">まだ決まっていないこと</h3>
        <Points items={issue.open} />
      </Block>
      <Block title="市と市議会でできること" isProposal>
        <ol className="flex flex-col gap-4">
          {issue.solutions.map((solution) => (
            <SolutionItem key={solution.title} solution={solution} />
          ))}
        </ol>
      </Block>
      <Block title="国や兵庫県などに求めること">
        <ul className="flex flex-col gap-4">
          {issue.requests.map((request) => (
            <RequestItem key={request.ask} request={request} />
          ))}
        </ul>
      </Block>
      <Block title="次に見るところ">
        <p>{issue.watch}</p>
      </Block>
      <Block title="関係する議案">
        {issue.billIds.length === 0 && (
          <p className="text-[15px]">
            2025年6月からの議案に、この課題を主な内容とするものはありません。毎年の整備や手入れの費用は、市全体の予算の中で決まります。
          </p>
        )}
        <ul className="divide-y divide-mirai-border border-mirai-border not-empty:border-y">
          {issue.billIds.map((id) => (
            <li key={id}>
              <Link
                href={routes.billDetail(id)}
                className="flex items-center justify-between gap-3 py-3 text-sm font-bold text-primary-accent hover:underline"
              >
                {getBill(id)?.title}
                <ChevronRight className="size-4 shrink-0" aria-hidden />
              </Link>
            </li>
          ))}
        </ul>
        {survey?.tagId && survey.billCount > 0 && (
          <Link
            href={routes.billsWithTag(survey.tagId)}
            className="mt-3 inline-block py-1.5 text-sm font-bold text-primary-accent underline"
          >
            同じテーマの議案{survey.billCount}件を見る
          </Link>
        )}
      </Block>
      <p className="text-sm text-mirai-text-muted">
        出典:
        {(IMPORTANCE[issue.id]
          ? [IMPORTANCE_SURVEY, ...issue.sources]
          : issue.sources
        ).map((source, i) => (
          <span key={source.url}>
            {i > 0 && "、"}
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              {source.label}
            </a>
          </span>
        ))}
      </p>
    </article>
  );
}

function SolutionItem({ solution }: { solution: Solution }) {
  return (
    <li className="rounded-lg bg-mirai-surface px-5 py-4">
      <h3 className="font-bold">{solution.title}</h3>
      <p className="mt-1.5 text-[15px]">{solution.detail}</p>
      <p className="mt-2.5 border-t border-mirai-border pt-2.5 text-sm">
        <strong>引きかえになること:</strong>
        {solution.tradeoff}
      </p>
    </li>
  );
}

const STATUS_CLASS: Record<Request["status"], string> = {
  市が要望済み: "bg-mirai-brand-mint text-mirai-brand-teal-deep",
  市議会が可決: "bg-primary-accent text-white",
  "まだ(サイト作成者の案)": "bg-stance-neutral-badge-bg text-stance-neutral",
};

function RequestItem({ request }: { request: Request }) {
  return (
    <li className="rounded-lg border border-mirai-border px-5 py-4">
      <p className="mb-2 flex flex-wrap items-center gap-2 text-sm">
        <span className="font-bold">{request.to}へ</span>
        <span
          className={`rounded-md px-2 py-0.5 text-xs font-bold ${STATUS_CLASS[request.status]}`}
        >
          {request.status}
        </span>
      </p>
      <h3 className="font-bold">{request.ask}</h3>
      <p className="mt-1.5 text-[15px]">{request.why}</p>
      {request.billId && (
        <Link
          href={routes.billDetail(request.billId)}
          className="mt-2 inline-block text-sm font-bold text-primary-accent underline"
        >
          {getBill(request.billId)?.no}を読む
        </Link>
      )}
    </li>
  );
}

function Block({
  title,
  isProposal,
  children,
}: {
  title: string;
  /** 事実ではなく、サイト作成者の見立てや案であることを示す */
  isProposal?: boolean;
  children: ReactNode;
}) {
  return (
    <div>
      <h2 className="mb-2.5 flex items-center gap-2 text-lg font-bold">
        {title}
        {isProposal && (
          <span className="rounded-md bg-stance-neutral-badge-bg px-2 py-0.5 text-xs font-bold text-stance-neutral">
            サイト作成者の案
          </span>
        )}
      </h2>
      {children}
    </div>
  );
}

function Points({ items }: { items: string[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5 text-[15px]">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}
