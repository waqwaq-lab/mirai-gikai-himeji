import issuesJson from "@/data/generated/issues.json";

type Source = { label: string; url: string };

export type Solution = {
  /** 何をするか */
  title: string;
  detail: string;
  /** 引きかえになること。良いことだけを書かない */
  tradeoff: string;
};

/** 国・兵庫県などへの依頼が、いまどこまで進んでいるか */
export type RequestStatus =
  | "市が要望済み"
  | "市議会が可決"
  | "まだ(AI・サイト作成者の案)";

export type Request = {
  /** 頼む相手 */
  to: string;
  ask: string;
  /** なぜ市だけではできないか */
  why: string;
  status: RequestStatus;
  billId?: string;
};

export type PublicComment = {
  plan: string;
  /** 募集しているところ */
  by: "姫路市" | "兵庫県" | "国";
  /** 締め切りの日(この日まで受け付ける) */
  until: string;
  /** 締め切りの日までに届く必要があるか */
  mustArrive: boolean;
  url: string;
};

export type Issue = {
  id: string;
  title: string;
  /** いまどの段階か */
  stage: string;
  /** 一覧に出す1文 */
  summary: string;
  facts: string[];
  /** 根っこにある原因の見立て(分析) */
  cause: string;
  progress: string[];
  open: string[];
  /** 市と市議会で決められること */
  solutions: Solution[];
  /** 国や兵庫県などに求めること */
  requests: Request[];
  watch: string;
  /** 意見を募集している計画の案。締め切りを過ぎると、画面には出なくなる */
  comments?: PublicComment[];
  billIds: string[];
  sources: Source[];
};

const CITY = "https://www.city.himeji.lg.jp/shisei";
const FILES = `${CITY}/cmsfiles/contents`;
/** 最新の市民アンケート(2026年2月13日〜3月6日) */
export const SURVEY: Source = {
  label: "姫路市まちづくりのための市民アンケート(令和8年2月実施)",
  url: `${FILES}/0000015/15569/anke-tokekka_R07.pdf`,
};
/** 「重点を置くべきこと」を聞いた調査(2022年12月21日〜2023年1月31日)。アンケート結果のページに使う */
export const FOCUS_SURVEY: Source = {
  label: "姫路市のまちづくりに関するアンケート調査結果(令和4年度実施)",
  url: "https://www.city.himeji.lg.jp/sangyo/cmsfiles/contents/0000024/24488/annketokeekka.pdf",
};
/** 市の45の施策の「今後の重要性」を聞いた調査(2018年8月28日〜9月21日) */
export const IMPORTANCE_SURVEY: Source = {
  label: "姫路市まちづくりのためのアンケート報告書(平成30年度実施)",
  url: `${FILES}/0000003/3769/201932891943.pdf`,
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
 * 市の総合計画の9つの分野の順(fields.ts)。並びは順位ではない
 */
export const issues: Issue[] = issuesJson.map(
  ({ sourceKeys, requests, ...issue }) => ({
    ...issue,
    requests: requests as Request[],
    sources: [
      FOCUS_SURVEY,
      SURVEY,
      EVALUATION,
      ...sourceKeys.flatMap((key) => SOURCES[key] ?? []),
    ],
  })
);

export type IssueSearchItem = Pick<Issue, "id" | "title" | "summary"> & {
  body: string;
};
export const toIssueSearchItem = (issue: Issue): IssueSearchItem => ({
  id: issue.id,
  title: issue.title,
  summary: issue.summary,
  body: [
    issue.stage,
    ...issue.facts,
    issue.cause,
    ...issue.progress,
    ...issue.open,
    ...issue.solutions.flatMap((s) => [s.title, s.detail, s.tradeoff]),
    ...issue.requests.flatMap((r) => [r.ask, r.why]),
    issue.watch,
  ].join("\n"),
});
