# みらい議会＠姫路市

姫路市議会で何が決まったかを、議案ごとにわかりやすく伝える、市民向けの非公式サイトです。

- これは政党チームみらいが運営しているものではありません。姫路市・姫路市議会の公式サイトでもありません。
- [みらい議会](https://gikai.team-mir.ai/)([ソースコード](https://github.com/team-mirai/mirai-gikai)、版 a2a6e41)を札幌市議会用に改変した[みらい議会＠札幌市](https://github.com/waqwaq-lab/mirai-gikai-sapporo)を、2026年12月28日に姫路市議会用に改変したものです。ライセンスは [AGPL-3.0](./LICENSE) です。

## 札幌市版との違い

- 会派の賛否は、公式の「議員別の賛否一覧」を会派ごとの人数にまとめました(氏名は載せません)。
- テーマは、市の総合計画の26の政策をもとにした26の分野と、予算・税金、市役所・市議会の運営の2つです。
- 28の課題は、市の総合計画「ふるさと・ひめじプラン2030」の9つの分野に分け、計画の順に並べています。順位ではありません。2022年度と2018年度の調査は、アンケート結果のページと課題ごとのページに載せています。
- 「姫路市まちづくりのための市民アンケート」(2026年2月)は「できていると思うか」を聞いた調査で、重要さは分かりません。並び順には使わず、別のページ「市民実感の「市の総合計画」達成率」(`/jikkan/`)に載せています。
- 市長からの報告は入れていません。

## 動かし方

```bash
npx pnpm@10.34.9 install
npx pnpm@10.34.9 build            # データ作成 → 検算 → web/out に書き出し
node tools/check-site.mjs         # 内部リンクの点検
```

## 内容の直し方

| 直すもの | 場所 |
|---|---|
| 1件ずつ書いた議案の説明 | `tools/himeji/hand.txt`(直したら下の make.py) |
| 契約・購入・人事・指定管理・決算の、決まった形の説明 | `tools/himeji/make.py` |
| 会期の日程と件数 | `data/sessions.json` |
| テーマ、同じ事業の議案のつながり | `data/tags.json`、`data/related.json` |
| 暮らしの課題 | `data/issues.txt`(記号の意味は1行目) |
| アンケートの質問と割合 | `tools/himeji/survey.py`(`survey.ts` を作る) |
| 「重点を置くべきこと」(2022年度)、「今後の重要性」(2018年度)と、課題との対応 | `web/src/features/issues/priorities.ts` |
| トップの9つの分野と、入れる課題 | `web/src/features/issues/fields.ts`。並びを変えたら `data/issues.txt` と `data/tags.json` もそろえる |
| 更新の記録、確認日、リンク | `web/src/config/updates.ts`、`web/src/config/site.ts` |

`make.py` は、公式ページから取り出した一覧のある作業フォルダを渡して動かします(`python -I tools/himeji/make.py work`)。`work/` は氏名を伏せ字にした手元用の写しで、git には入れません。`data/articles/` は make.py が作り直すので、直接は直しません。

個人の名前は、データにも説明にも入れません。

## 公開するとき

`web/src/config/site.ts` の `sourceRepo`(ソースコードの公開先、AGPL-3.0 第13条)と `url` を必ず入れます。`budgetView` は姫路市予算ビュー(別のサイト)の住所で、メニューとフッターに出ます。
