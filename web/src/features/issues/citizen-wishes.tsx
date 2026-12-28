import Link from "next/link";
import { routes } from "@/lib/routes";
import { FOCUS_SURVEY, IMPORTANCE_SURVEY, issues } from "./issues";
import { FOCUS, IMPORTANCE, importantIssues } from "./priorities";

export function CitizenWishes() {
  return (
    <section id="wishes" className="mb-10 scroll-mt-28">
      <h2 className="text-[22px] font-bold">
        2022年度アンケート
        <span className="mt-1 block text-base">
          （「今後のまちづくりにおいて、どれに重点を置くべきと思いますか」）
        </span>
      </h2>
      <p className="mt-2 mb-3 text-sm">
        姫路市が2022年12月〜2023年1月に、18歳以上の市民3,000人に聞き、1,297人が答えました(回収率43.2%)。この質問に、3つまで選んだ結果です。
      </p>
      <p className="mb-4 rounded-lg border border-mirai-border bg-white px-4 py-3 text-sm">
        <strong>
          都市計画のための調査で、介護、子育て、医療、障がい福祉、防犯は選択肢にありません。
        </strong>
        表にないことは、望む人が少ないという意味ではありません。最近の物価高なども反映されていません。
      </p>
      <table className="w-full border-collapse overflow-hidden rounded-lg bg-white text-sm">
        <thead>
          <tr className="border-b-2 border-mirai-border text-xs text-mirai-text-secondary">
            <th scope="col" className="w-11 py-2 text-center">
              順位
            </th>
            <th scope="col" className="px-2 py-2 text-left">
              選択肢(要約)
            </th>
            <th scope="col" className="w-20 px-2 py-2 text-right">
              選んだ人
            </th>
          </tr>
        </thead>
        <tbody>
          {FOCUS.map(([name, percent, issueIds], index) => (
            <tr key={name} className="border-b border-mirai-border">
              <td className="py-2.5 text-center font-bold">{index + 1}</td>
              <td className="px-2 py-2.5">
                <span className="font-medium">{name}</span>
                <span
                  className="mt-1 block h-1.5 rounded-full bg-primary"
                  style={{ width: `${percent}%` }}
                  aria-hidden
                />
                <span className="flex flex-wrap gap-x-4">
                  {issueIds.map((id) => (
                    <IssueLink key={id} id={id} />
                  ))}
                </span>
              </td>
              <td className="px-2 py-2.5 text-right font-bold">
                {percent.toFixed(1)}%
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 text-sm text-mirai-text-muted">
        出典:
        <a
          href={FOCUS_SURVEY.url}
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          {FOCUS_SURVEY.label}
        </a>
        の26ページ。「その他」(4.1%)は表に入れていません。課題へのリンクは、サイト作成者が付けたものです。
      </p>

      <h2 className="mt-10 text-[22px] font-bold">
        2018年度アンケート
        <span className="mt-1 block text-base">
          （2022年度に聞いていない分野で、2018年度に重要とされたこと）
        </span>
      </h2>
      <div className="mt-3 rounded-lg border border-mirai-border bg-white px-5 py-4 text-sm">
        <p>
          姫路市が2018年8〜9月に、市の45の取り組みを1つずつ、「これからどれくらい重要か」と聞いた調査です。15歳以上の4,980人が5段階で答えました。上の表にない分野のうち、関係する取り組みの点数がすべて平均(5点満点で3.92点)より高かった
          {importantIssues.length}つの課題を載せました。
          <strong>
            8年前の結果で、点数の差も小さいので、順位は付けていません。
          </strong>
        </p>
        <ul className="mt-2">
          {importantIssues.map(({ id }) => (
            <li
              key={id}
              className="flex flex-wrap items-baseline justify-between gap-x-4 border-t border-mirai-border py-1"
            >
              <span>{IMPORTANCE[id]}</span>
              <IssueLink id={id} />
            </li>
          ))}
        </ul>
        <p className="mt-2">
          医療保険、救急医療、雇用なども平均より高い点数でしたが、関係する課題が上の表にあるので省きました。「住まい・空き家・公園」は公園の整備に合わせたもので、住まいについての結果ではありません。
        </p>
        <p className="mt-2 text-mirai-text-muted">
          出典:
          <a
            href={IMPORTANCE_SURVEY.url}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            {IMPORTANCE_SURVEY.label}
          </a>
          の62ページ
        </p>
      </div>
    </section>
  );
}

function IssueLink({ id }: { id: string }) {
  return (
    <Link
      href={routes.issue(id)}
      className="inline-block py-1.5 font-bold text-primary-accent underline"
    >
      {issues.find((issue) => issue.id === id)?.title}
    </Link>
  );
}
