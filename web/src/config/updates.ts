import { routes } from "@/lib/routes";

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
        text: "市民アンケート(2026年2月)の47の質問の結果を載せました。",
        href: routes.jikkan(),
      },
      {
        text: "暮らしの28の課題を、市の総合計画の9つの分野に分けて載せました。",
        href: routes.issueList(),
      },
      {
        text: "市の予算の流れを見る「姫路市予算ビュー」へのリンクを、メニューに足しました。",
      },
    ],
  },
];
