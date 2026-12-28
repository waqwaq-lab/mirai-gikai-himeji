import { issues } from "./issues";

/**
 * トップの見出し。市の総合計画「ふるさと・ひめじプラン2030」の9つの分野と、入れる課題の id。
 * 並びは計画のとおりで、順位ではない。「物価高への支援」は当てはまる分野がないので「そのほか」に置く。
 * ここの並びを変えたら、data/issues.txt と data/tags.json の並びもそろえる
 */
const FIELDS: [field: string, issueIds: string[]][] = [
  ["市民活動", ["community", "rights", "culture", "global"]],
  ["健康福祉", ["welfare", "disability", "elderly", "childcare", "health"]],
  ["教育", ["education", "learning", "heritage"]],
  ["環境", ["env", "waste"]],
  ["産業", ["agri", "economy"]],
  ["観光・スポーツ", ["tourism", "sports"]],
  ["都市基盤", ["city", "transit", "road", "housing", "water"]],
  ["防災・安全安心", ["disaster", "safety"]],
  ["行財政運営", ["admin", "finance"]],
  ["そのほか", ["prices"]],
];

export const issueFields = FIELDS.map(([field, ids]) => ({
  field,
  items: issues.filter(({ id }) => ids.includes(id)),
}));
