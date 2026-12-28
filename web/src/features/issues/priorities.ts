import { issues } from "./issues";

/**
 * 「今後のまちづくりにおいて、どれに重点を置くべきと思いますか」(2022年度の調査、3つまで選ぶ)。
 * [選択肢(短くしたもの), 選んだ人の%, 関係する課題の id]。報告書26ページの図表3.25の全10項目(「その他」4.1%を除く)。
 * 課題との対応は、サイト作成者が付けた
 */
export const FOCUS: [name: string, percent: number, issueIds: string[]][] = [
  ["買い物、通院などの日常生活の便利さ", 58.5, ["city"]],
  ["自然災害に対する安全性", 40.4, ["disaster"]],
  ["公共交通の充実(バリアフリー化を含む)", 38.2, ["transit"]],
  ["駅前、支所周辺などの地域拠点の活性化", 17.8, ["city"]],
  ["教育・文化の振興", 16.7, ["education", "culture"]],
  ["健康づくりやスポーツの振興", 16.2, ["health", "sports"]],
  ["良好な景観の形成", 15.7, ["city"]],
  ["脱炭素社会・循環型社会の実現", 7.6, ["env", "waste"]],
  ["製造業・地場産業の振興", 6.6, ["economy"]],
  ["農林水産業の振興", 6.3, ["agri"]],
];

/** 課題に対応する選択肢。2つ以上あるときは、選んだ人がいちばん多いもの。選択肢になかった課題は null */
export function focusOf(issueId: string) {
  const row = FOCUS.find(([, , ids]) => ids.includes(issueId));
  return row ? { name: row[0], percent: row[1] } : null;
}

/**
 * 2018年度の調査で重要とされた施策(短くしたもの)と、関係する課題の id。順位は付けない。
 * 入れる基準:2022年度の調査の選択肢になく、関係する施策の「今後の重要性」がどれも、
 * 45施策の平均(3.92点)を上回ること。報告書62ページの図表Ⅲ-54による
 */
export const IMPORTANCE: Record<string, string> = {
  welfare: "支え合う地域づくり(福祉人材の育成など)",
  disability: "障害者福祉(日常生活・就労の支援など)",
  elderly: "高齢者福祉(介護・福祉サービスなど)",
  childcare: "子育て支援(保育サービスなど)",
  heritage: "姫路城と、歴史文化資源の保存・活用",
  housing: "都市基盤の整備(河川・公園・上下水道など)",
  water: "都市基盤の整備(河川・公園・上下水道など)",
  safety: "安全な暮らし(防犯・交通安全意識の普及など)",
};

/** 選択肢になく、2018年度の調査で重要とされた課題。アンケート結果のページに載せる */
export const importantIssues = issues.filter(
  ({ id }) => !focusOf(id) && IMPORTANCE[id]
);
