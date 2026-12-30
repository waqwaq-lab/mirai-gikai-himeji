import { EVALUATION, issues } from "./issues";

type PolicyName = {
  /** 市の総合計画の政策名。政策評価の表記のまま */
  names: string[];
  /** 1つの政策と1つずつ対応しない課題の説明 */
  note?: string;
};

const TRAFFIC = "交流連携を支える交通環境の充実";
const RELIABLE = "信頼ある行財政運営の推進";

/** 課題の id と、市の総合計画「ふるさと・ひめじプラン2030」の26の政策名の対応 */
const POLICY_NAMES: Record<string, PolicyName> = {
  community: { names: ["多様なコミュニティ活動の推進"] },
  rights: { names: ["人権尊重社会の形成"] },
  culture: { names: ["市民文化活動の推進"] },
  global: { names: ["国際交流・多文化共生の推進"] },
  welfare: { names: ["地域に根ざしたきめ細かな福祉の充実"] },
  disability: { names: ["いきいきと暮らせる障害者福祉の充実"] },
  elderly: { names: ["健康で安心して暮らせる高齢者福祉の充実"] },
  childcare: { names: ["健やかな成長を支える子育て環境の充実"] },
  health: { names: ["健康で安心な市民生活の充実"] },
  education: { names: ["魅力ある教育の推進"] },
  learning: { names: ["いきいきとした生涯学習社会の実現"] },
  heritage: { names: ["歴史文化遺産の保存・継承と活用"] },
  env: { names: ["自然とひとが調和した快適な空間の保全と創出"] },
  waste: { names: ["持続可能な循環型社会の形成"] },
  agri: { names: ["地域の特性を活かした農林水産業の振興"] },
  economy: { names: ["活力ある商工業の振興"] },
  tourism: { names: ["おもてなし観光交流都市の推進"] },
  sports: { names: ["スポーツを通じた活気あふれる社会の実現"] },
  city: { names: ["地域の特性を活かしたまちづくりの推進"] },
  transit: {
    names: [TRAFFIC],
    note: "1つの政策を「バスと鉄道」と「道路と橋」に分けました",
  },
  road: {
    names: [TRAFFIC],
    note: "1つの政策を「バスと鉄道」と「道路と橋」に分けました",
  },
  housing: { names: ["緑と調和した快適な住環境の形成"] },
  water: { names: ["持続可能な上下水道サービスの提供"] },
  disaster: {
    names: ["災害等に強いまちづくりの推進"],
    note: "消防・救急は、市の計画では「安全安心な暮らしの確保」に入ります",
  },
  safety: { names: ["安全安心な暮らしの確保"] },
  admin: {
    names: [RELIABLE, "スマート自治体の推進"],
    note: "2つの政策をまとめました",
  },
  finance: {
    names: [],
    note: `サイト作成者が加えた課題です。近い政策は「${RELIABLE}」です`,
  },
  prices: {
    names: [],
    note: "サイト作成者が加えた課題です。当てはまる政策はありません",
  },
};

/** 市の政策名と、対応の説明 */
export function PolicyNameText({ issueId }: { issueId: string }) {
  const { names, note } = POLICY_NAMES[issueId];
  return (
    <>
      {names.join("/")}
      {note && (
        <span className={names.length > 0 ? "block text-xs" : undefined}>
          {names.length > 0 ? `(${note})` : note}
        </span>
      )}
    </>
  );
}

/** 課題名と市の政策名の対応表。初めは閉じておく */
export function PolicyNameTable() {
  return (
    <details className="rounded-lg border border-mirai-border bg-white text-sm">
      <summary className="cursor-pointer px-4 py-3 font-bold text-primary-accent">
        市の政策名との対応を見る
      </summary>
      <div className="border-t border-mirai-border px-4 py-3">
        <p className="mb-3">
          課題名は、サイト作成者がわかりやすい言葉で付けました。市の総合計画の政策名とは、次のように対応します。
        </p>
        <table className="w-full table-fixed border-collapse text-left">
          <thead>
            <tr className="border-b border-black">
              <th scope="col" className="w-2/5 py-2 pr-3">
                サイトの課題名
              </th>
              <th scope="col" className="py-2">
                市の政策名
              </th>
            </tr>
          </thead>
          <tbody>
            {issues.map(({ id, title }) => (
              <tr key={id} className="border-b border-mirai-border align-top">
                <th scope="row" className="py-2 pr-3 font-normal">
                  {title}
                </th>
                <td className="py-2">
                  <PolicyNameText issueId={id} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3">
          出典:
          <a
            href={EVALUATION.url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-accent underline"
          >
            {EVALUATION.label}
          </a>
        </p>
      </div>
    </details>
  );
}
