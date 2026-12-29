export const SITE = {
  name: "わかる議会＠姫路市",
  description:
    "姫路市議会で何が決まったかを、議案ごとにわかりやすく伝える市民向けの非公式サイトです。",
  /** 資料を確かめた日 */
  checkedOn: "2026-12-28",
  /**
   * 公開するアドレス(フォルダ名まで。最後は / )。SNS用の画像の場所に使う。
   * 公開するときは必ず入れる。環境変数 SITE_URL でも指定できる
   */
  url: (process.env.SITE_URL ??
    "https://waqwaq-lab.github.io/mirai-gikai-himeji/") as string | null,
  /** この版のソースコードの公開先。AGPL-3.0 により、公開するときは必ず入れる */
  sourceRepo: "https://github.com/waqwaq-lab/mirai-gikai-himeji" as
    | string
    | null,
  upstreamSite: "https://gikai.team-mir.ai/",
  upstreamRepo: "https://github.com/team-mirai/mirai-gikai",
  /** 姫路市予算ビュー(別のサイト)。null にするとメニューとフッターに出ない */
  budgetView: "https://waqwaq-lab.github.io/himeji-yosan-view/" as
    | string
    | null,
} as const;

const CITY = "https://www.city.himeji.lg.jp";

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
