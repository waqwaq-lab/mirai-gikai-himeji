// 公開前の検算。1つでも合わなければ止まる
import { readFileSync } from "node:fs";
const read = (n) => JSON.parse(readFileSync(new URL(`../web/src/data/generated/${n}.json`, import.meta.url), "utf8"));
const bills = read("bills"), sessions = read("sessions"), tagList = read("tags"), issues = read("issues");
let bad = 0;
const ok = (cond, msg) => { console.log(`${cond ? "○" : "×"} ${msg}`); if (!cond) bad++; };

ok(new Set(bills.map((b) => b.id)).size === bills.length, "番号の重複がない");
for (const s of sessions) {
  const rows = bills.filter((b) => b.session === s.slug);
  for (const [kind, n] of Object.entries(s.expected)) ok(rows.filter((b) => b.kind === kind).length === n, `${s.name} ${kind} ${n}件(公式の一覧と同じ)`);
  const nos = rows.filter((b) => b.kind === "議案").map((b) => Number(b.no.match(/\d+/)[0])).sort((a, b) => a - b);
  ok(nos.every((n, i) => n === nos[0] + i), `${s.name} 議案の番号に抜けがない(${nos[0]}〜${nos.at(-1)})`);
  ok(rows.every((b) => [b.submitted, b.decided].filter(Boolean).every((d) => d >= s.start && d <= s.end)), `${s.name} 日付が会期の中にある`);
}
ok(bills.filter((b) => !b.decided).map((b) => b.id).join() === "r8-1t-g12", "議決の日が確かめられないのは、令和8年第1回の議案第12号だけ");
ok(bills.filter((b) => b.outcome === "rejected").map((b) => b.id).sort().join() === "r7-4t-m7,r8-1t-m1", "否決は議員定数の2件だけ");
ok(bills.every((b) => ["passed", "rejected"].includes(b.outcome)), "すべての議案に結果がある");
// 賛否の人数。議員は、令和8年第1回までは45人、第2回からは44人(1人欠員)
const total = (b) => b.parties.reduce((t, p) => t + p.for + p.against + p.absent + p.left + p.excluded + p.chair, 0);
const odd = bills.filter((b) => total(b) !== (["r8-2t", "r8-3t", "r8-4t"].includes(b.session) ? 44 : 45));
ok(odd.length === 0, `賛否の人数の合計が議員の数と一致する${odd.length ? `(違う: ${odd.map((b) => `${b.id}=${total(b)}`)})` : ""}`);
ok(bills.every((b) => { const f = b.parties.reduce((t, p) => t + p.for, 0), a = b.parties.reduce((t, p) => t + p.against, 0); return (b.outcome === "rejected") === (a > f); }), "多数決の結果と、可決・否決が合う");
// 表の画像を目で見て確かめた反対
const X = { "r8-4t-g140": "改革無所属の会(3人のうち1人)", "r7-4t-g164": "改革無所属の会" };
ok(Object.entries(X).every(([k, v]) => bills.find((b) => b.id === k).opposed.join() === v), "目で確かめた反対の会派と一致する");
ok(bills.every((b) => b.explained), "すべての議案に解説がある");
ok(bills.every((b) => b.tags.length > 0 && b.tags.every((t) => tagList.some((x) => x.id === t))), "すべての議案にテーマがある");
ok(tagList.filter((t) => t.rank).map((t) => t.rank).join() === Array.from({ length: 26 }, (_, i) => i + 1).join(), "26の分野が順番どおりにそろう");
ok(issues.length === 28, "課題が28そろう");
ok(bills.every((b) => /^https:\/\/www\.city\.himeji\.lg\.jp\/shisei\/.+\.(pdf|html)$/.test(b.pdf)), "すべての議案に公式へのリンクがある");
// 解説に書いた金額の足し算
const sum = (a, t, m) => ok(a.reduce((x, y) => x + y, 0) === t, m);
sum([26700, 336000], 362700, "令和8年第2回 議案81号の使い道の合計(千円)");
sum([172000, 190700], 362700, "令和8年第2回 議案81号の財源の合計(千円)");
sum([3411, 16804, 3000], 23215, "令和8年第3回 議案114号の使い道の合計(千円)");
sum([8520, 324080, 574270, 1030000], 1936870, "令和8年第1回 議案12号の使い道の合計(千円)");
sum([120, 79550, 61410, 183000], 324080, "令和8年第1回 議案12号の福祉などの合計(千円)");
sum([1122900, 220600, 1779876, 2870000], 5993376, "令和7年第4回 議案164号の使い道の合計(千円)");
sum([61000, 226000, 50000], 337000, "令和7年第2回 議案85号の使い道の合計(千円)");
sum([72000, 10000, 10800, 50000], 142800, "令和7年第4回 議案135号の使い道の合計(千円)");
sum([73236, 10581, 24000, 71220], 179037, "令和7年第3回 議案100号の使い道の合計(千円)");
sum([18876, 25262, 2078], 46216, "令和7年第2回 議案65号の使い道の合計(千円)");
if (bad) { console.error(`${bad}項目が不合格`); process.exit(1); }
console.log("すべて合格");
