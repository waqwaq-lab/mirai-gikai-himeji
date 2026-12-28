import re,sys
def sub(p,*rs):
    s=open(p,encoding='utf-8').read()
    for a,b in rs:
        if a not in s: raise SystemExit(f'{p}: 見つからない {a[:70]!r}')
        s=s.replace(a,b)
    open(p,'w',encoding='utf-8',newline='\n').write(s)
sub('data/issues.txt',('2025年6月から2026年12月までの3回の定例会で、合わせて167路線','2025年10月、2026年3月、2026年10月の議決で、合わせて167路線'),('補助を使って付けたカメラの更新が必要になっています。','市は、防犯カメラを付けたいという需要が高いままだとしています。'),('播磨臨海地域などの広い範囲の道路網','広い範囲を結ぶ道路網'),('目標まであと約490ktが残る段階','目標まであと約49万トンの段階'),('から883万トンに減りました。2025年度の目標は834万2千トンです。','から883万トンに減りました。目標は834万2千トンです。'),('学校給食の費用など、国の制度の変更に合わせた予算も組んでいます。','2026年度の当初予算には、小学校の給食を無償にする国の財源措置も入っています。'))
# 課題の変換を、データ作成に加える
sub('tools/build-data.mjs',('const dir = new URL("../web/src/data/generated/", import.meta.url);','''// 暮らしの課題。data/issues.txt の1行目が見出し、2行目からが記号つきの中身
const SOURCE_KEYS = ["KUNI", "KEN", "HOSEI", "YOSAN", "KIGYO", "KESSAN", "SHIHYO", "PLAN", "HOSHIN"];
const issues = readFileSync(new URL("../data/issues.txt", import.meta.url), "utf8").replaceAll("\\r\\n", "\\n").split(/^#(?=[a-z])/m).slice(1).map((block) => {
  const [head, ...lines] = block.trim().split("\\n");
  const [id, title, stage, summary] = head.split("|");
  const pick = (key) => lines.filter((l) => l.startsWith(`${key}:`)).map((l) => l.slice(2));
  const issue = {
    id, title, stage, summary, facts: pick("F"), cause: pick("C").join(""), progress: pick("P"), open: pick("O"),
    solutions: pick("S").map((l) => { const [t, detail, tradeoff] = l.split("|"); return { title: t, detail, tradeoff }; }),
    requests: pick("R").map((l) => { const [to, ask, why, status, billId] = l.split("|"); return { to, ask, why, status, ...(billId ? { billId } : {}) }; }),
    watch: pick("W")[0], billIds: pick("B")[0].split(",").filter(Boolean), sourceKeys: pick("U")[0].split(","),
  };
  if (!summary || !issue.cause || !issue.watch || issue.facts.length < 3 || issue.solutions.some((s) => !s.tradeoff) || issue.requests.some((r) => !["市が要望済み", "市議会が可決", "まだ(AI・サイト作成者の案)"].includes(r.status))) throw new Error(`課題の項目が足りない: ${id}`);
  for (const b of [...issue.billIds, ...issue.requests.flatMap((r) => r.billId ?? [])]) if (!known.has(b)) throw new Error(`課題の議案が無い: ${id} ${b}`);
  for (const k of issue.sourceKeys) if (!SOURCE_KEYS.includes(k)) throw new Error(`知らない出典: ${id} ${k}`);
  return issue;
});
const ranked = tags.filter((t) => t.rank).map((t) => t.id).join();
if (issues.map((i) => i.id).slice(0, -2).join() !== ranked) throw new Error("課題とテーマの並びが違う");

const dir = new URL("../web/src/data/generated/", import.meta.url);'''),
('writeFileSync(new URL("tags.json", dir)','writeFileSync(new URL("issues.json", dir), `${JSON.stringify(issues, null, 1)}\\n`);\nwriteFileSync(new URL("tags.json", dir)'))
W='web/src/'
sub(W+'features/bills/shared/types.ts',('"議案" | "諮問" | "意見書案" | "決議案" | "報告"','"議案" | "諮問" | "議員提出議案"'),
('  committees: string[];\n  referred: string | null;\n  committeeDate: string | null;\n  opposed: string[];\n  proposers: string[] | "全議員";\n','  /** 反対がいた会派。会派の中で分かれたときは「(3人のうち1人)」が付く */\n  opposed: string[];\n  parties: PartyVote[];\n'),
('export type BillTag =','/** 会派ごとの人数。議員の氏名は載せない */\nexport type PartyVote = {\n  party: string;\n  for: number;\n  against: number;\n  absent: number;\n  left: number;\n  excluded: number;\n  /** 議長(採決に加わらない) */\n  chair: number;\n};\n\nexport type BillTag ='),
('rank は市民意識調査(2026年度)の順位。調査にないテーマは null','rank は、市民アンケート(2026年2月)で「そう思う」が少ない順。調査にないテーマは null'))
sub(W+'data/index.ts',(re.search(r'\n/\*\* 会派の一覧。.*',open(W+'data/index.ts',encoding='utf-8').read(),re.S)[0],'\n'))
s=open(W+'data/index.ts',encoding='utf-8').read().rstrip()+'\n'; open(W+'data/index.ts','w',encoding='utf-8',newline='\n').write(s)
sub(W+'features/bills/client/components/bill-detail/bill-status-progress.tsx',('''  if (bill.committees.length > 0) {
    steps.push({
      label: "委員会で審査",
      date: bill.committeeDate,
      note: bill.committees.join("、"),
    });
  }
''',''))
open(W+'features/bills/server/components/vote-section.tsx','w',encoding='utf-8',newline='\n').write('''import { OFFICIAL } from "@/config/site";
import { getSession } from "@/data";
import type { Bill, PartyVote } from "@/features/bills/shared/types";

const others = (row: PartyVote) =>
  [
    row.absent && `欠席${row.absent}`,
    row.left && `退席${row.left}`,
    row.excluded && `除斥${row.excluded}`,
    row.chair && `議長${row.chair}`,
  ]
    .filter(Boolean)
    .join("、");

/** 会派ごとの賛否の人数。公式の「議員別の賛否一覧」を会派でまとめ、氏名は載せない */
export function VoteSection({ bill }: { bill: Bill }) {
  const sum = (key: "for" | "against") =>
    bill.parties.reduce((total, row) => total + row[key], 0);

  return (
    <section>
      <h2 className="mb-4 text-[22px] font-bold">会派の賛否</h2>
      <div className="flex flex-col gap-4 rounded-lg border bg-white px-5 py-6">
        <p className="font-bold">
          賛成{sum("for")}人、反対{sum("against")}人
        </p>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b-2 border-mirai-border text-xs text-mirai-text-secondary">
              <th scope="col" className="py-2 text-left">
                会派
              </th>
              <th scope="col" className="w-12 py-2 text-right">
                賛成
              </th>
              <th scope="col" className="w-12 py-2 text-right">
                反対
              </th>
              <th scope="col" className="w-24 py-2 pl-3 text-left">
                そのほか
              </th>
            </tr>
          </thead>
          <tbody>
            {bill.parties.map((row) => (
              <tr
                key={row.party}
                className={`border-b border-mirai-border ${row.against > 0 ? "bg-stance-against-bg" : ""}`}
              >
                <th scope="row" className="py-2 pl-1 text-left font-medium">
                  {row.party}
                </th>
                <td className="py-2 text-right">{row.for}</td>
                <td
                  className={`py-2 text-right ${row.against > 0 ? "font-bold text-stance-against" : ""}`}
                >
                  {row.against}
                </td>
                <td className="py-2 pl-3 text-mirai-text-secondary">
                  {others(row)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-sm leading-relaxed text-mirai-text-muted">
          <a
            href={getSession(bill.session)?.resultPdf ?? OFFICIAL.results}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            公式の「議員別の賛否一覧」
          </a>
          を、会派ごとの人数にまとめました。議員の氏名は載せていません。議長は採決に加わりません。除斥は、自分に関係する議案のため審議に加われないことです。
        </p>
      </div>
    </section>
  );
}
''')
sub(W+'config/site.ts',('みらい議会＠札幌市','みらい議会＠姫路市'),('札幌市議会で','姫路市議会で'),('"2026-12-27"','"2026-12-28"'),('(process.env.SITE_URL ??\n    "https://waqwaq-lab.github.io/mirai-gikai-sapporo/") as string | null','(process.env.SITE_URL ?? null) as string | null'),('"https://github.com/waqwaq-lab/mirai-gikai-sapporo" as\n    | string\n    | null','null as string | null'),('budgetView: "https://waqwaq-lab.github.io/sapporo-yosan-view/"','/** 姫路市予算ビュー。公開するまでは null(メニューに出さない) */\n  budgetView: (process.env.NEXT_PUBLIC_BUDGET_VIEW ?? null) as string | null'))
s=open(W+'config/site.ts',encoding='utf-8').read(); s=s[:s.index('const GIKAI')]+'''const CITY = "https://www.city.himeji.lg.jp";

export const OFFICIAL = {
  gikai: `${CITY}/shisei/category/5-15-0-0-0-0-0-0-0-0.html`,
  billList: `${CITY}/shisei/0000032787.html`,
  billList2025: `${CITY}/shisei/0000030105.html`,
  results: `${CITY}/shisei/category/5-15-6-0-0-0-0-0-0-0.html`,
  schedule: `${CITY}/shisei/category/5-15-1-0-0-0-0-0-0-0.html`,
  opinions: `${CITY}/shisei/0000005232.html`,
  petitions: `${CITY}/shisei/0000005705.html`,
  budget: `${CITY}/shisei/0000032701.html`,
  hosei: `${CITY}/shisei/category/5-5-7-0-0-0-0-0-0-0.html`,
  settlement: `${CITY}/shisei/0000034440.html`,
} as const;
'''; open(W+'config/site.ts','w',encoding='utf-8',newline='\n').write(s)
open(W+'config/updates.ts','w',encoding='utf-8',newline='\n').write('''import { routes } from "@/lib/routes";

export type Update = {
  /** 直した日(YYYY-MM-DD)。公開する日が決まったら、公開の日に合わせる */
  on: string;
  /** トップにも出る1文 */
  title: string;
  /** 変えたこと。変えたページがあれば href を付ける */
  items: { text: string; href?: string }[];
};

/** 更新の記録。新しいものを上に足す。変更がなかった月も「変更なし」と書く */
export const UPDATES: [Update, ...Update[]] = [
  {
    on: "2026-12-28",
    title: "サイトを作りました",
    items: [
      {
        text: "2025年6月から2026年12月までの議案など333件の説明を載せました。",
        href: routes.billsList(),
      },
      {
        text: "市民アンケート(2026年2月)の結果と、暮らしの28の課題を載せました。",
        href: routes.issues(),
      },
    ],
  },
];
''')
# 課題の型と出典
s=open(W+'features/issues/issues.ts',encoding='utf-8').read()
types=s[s.index('type Source ='):s.index('const CITY =')]
types=types.replace('国・北海道への依頼が','国・兵庫県などへの依頼が').replace('"札幌市" | "国"','"姫路市" | "兵庫県" | "国"').replace('/** 国や北海道に求めること */','/** 国や兵庫県などに求めること */')
tail=s[s.index('/** 検索'):] if '/** 検索' in s else ''
m=re.search(r'(/\*\*[^/]*\*/\n)?export (const|function) toIssueSearchItem.*',s,re.S); tail=m[0]
open(W+'features/issues/issues.ts','w',encoding='utf-8',newline='\n').write('import issuesJson from "@/data/generated/issues.json";\n\n'+types+'''const CITY = "https://www.city.himeji.lg.jp/shisei";
const FILES = `${CITY}/cmsfiles/contents`;
/** 最新の市民アンケート(2026年2月13日〜3月6日) */
export const SURVEY: Source = {
  label: "姫路市まちづくりのための市民アンケート(令和8年2月実施)",
  url: `${FILES}/0000015/15569/anke-tokekka_R07.pdf`,
};
/** 市が自分でまとめた、アンケートの割合の比較と、成果の評価 */
export const EVALUATION: Source = {
  label: "総合計画「ふるさと・ひめじプラン2030」政策評価(令和6〜8年度)",
  url: `${FILES}/0000015/15569/seisakuhyouka_R06-08.pdf`,
};
const SOURCES: Record<string, Source> = {
  KUNI: {
    label: "令和8年度 国の施策・予算編成に対する提案・要望",
    url: `${FILES}/0000004/4179/R8kuni_youbou.pdf`,
  },
  KEN: {
    label: "令和8年度 県の施策・予算編成に対する提案・要望",
    url: `${FILES}/0000004/4179/R8ken_youbou.pdf`,
  },
  HOSEI: {
    label: "補正予算の概要",
    url: `${CITY}/category/5-5-7-0-0-0-0-0-0-0.html`,
  },
  YOSAN: {
    label: "令和8年度 一般会計予算",
    url: `${FILES}/0000032/32701/R8ippankaikeiyosan.pdf`,
  },
  KIGYO: {
    label: "令和8年度 公営企業会計予算",
    url: `${FILES}/0000032/32701/R8koueikigyoukaikeiyosan.pdf`,
  },
  KESSAN: {
    label: "令和7年度決算の概要",
    url: `${CITY}/0000034440.html`,
  },
  SHIHYO: {
    label: "令和7年度決算における各種財政指標からみた姫路市",
    url: `${CITY}/0000034490.html`,
  },
  PLAN: {
    label: "姫路市行財政改革プラン2029",
    url: `${FILES}/0000002/2486/plan2029.pdf`,
  },
  HOSHIN: {
    label: "令和9年度予算編成方針(2026年9月)",
    url: `${CITY}/0000034381.html`,
  },
};

/**
 * 暮らしの課題。中身は data/issues.txt に書く。
 * 先頭の26は、アンケートで「そう思う」が少ない順。そのあとは、調査で直接は聞いていない課題
 */
export const issues: Issue[] = issuesJson.map(
  ({ sourceKeys, requests, ...issue }) => ({
    ...issue,
    requests: requests as Request[],
    sources: [
      SURVEY,
      EVALUATION,
      ...sourceKeys.flatMap((key) => SOURCES[key] ?? []),
    ],
  })
);

'''+tail)
print(tail[:900])
