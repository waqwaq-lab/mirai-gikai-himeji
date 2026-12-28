// 公式資料から取り出した data/source と、解説文 data/articles から、画面用のデータを作る
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";

const read = (p) => JSON.parse(readFileSync(new URL(`../data/${p}`, import.meta.url), "utf8"));
const source = read("source/bills.json");
const votes = read("source/votes.json");
const reasons = read("source/reasons.json");
const sessions = read("sessions.json");
const tags = read("tags.json");
const related = read("related.json");

const KIND = { 議案: "g", 諮問: "q", 議員提出議案: "m" };
const PASSED = /^(可決|認定|同意|承認|剰余金処分を可決及び決算を認定)$/;
// 議案の種類。テーマ(市民意識調査の項目)とは別の絞り込みに使う
const TYPE_RULES = [
  ["opinion", /意見書|決議について/],
  ["rule", /条例|規約/],
  ["people", /委員候補者の推薦|委員の(選任|任命)|辞職勧告/],
  ["claim", /損害賠償|和解|訴えの提起|調停|審査請求/],
  ["contract", /契約|協定の締結|議決更正|(建物|土地|施設)の取得|動産の購入|無償譲渡/],
  ["budget", /予算|決算|剰余金|余剰金/],
  ["other", /./],
];

function parseArticles() {
  const out = new Map();
  for (const file of readdirSync(new URL("../data/articles/", import.meta.url))) {
    const prefix = file.replace(".txt", "");
    const text = readFileSync(new URL(`../data/articles/${file}`, import.meta.url), "utf8").replaceAll("\r\n", "\n");
    for (const block of text.split(/^@/m).slice(1)) {
      const [head, ...rest] = block.split("\n");
      const [key, tagText, star] = head.split("|").map((s) => s.trim());
      const body = rest.join("\n");
      const pick = (re) => body.match(re)?.[1].trim() ?? null;
      const id = `${prefix}-${key}`;
      if (out.has(id)) throw new Error(`解説が重複: ${id}`);
      const article = {
        tags: tagText.split(","),
        featured: star === "★",
        title: pick(/^T: (.*)$/m),
        summary: pick(/^S: (.*)$/m),
        normal: pick(/^N:\n([\s\S]*?)(?=^H:\n|(?![\s\S]))/m),
        hard: pick(/^H:\n([\s\S]*)/m),
      };
      if (!article.title || !article.summary || !article.normal) throw new Error(`解説の項目が足りない: ${id}`);
      out.set(id, article);
    }
  }
  return out;
}

const articles = parseArticles();
const used = new Set();
const bills = [];
for (const row of source) {
  const m = row.no.match(/^(議案|諮問|議員提出議案)第(\d+)号$/);
  if (!m) throw new Error(`知らない種類: ${row.no}`); // 請願・陳情・報告は対象外(サイトにも明記)
  const session = row.session;
  const id = `${session}-${KIND[m[1]]}${m[2]}`;
  const parties = votes[id];
  if (!parties) throw new Error(`賛否の一覧に無い: ${id}`);
  // 反対がいた会派。会派の中で分かれたときは人数も書く
  const opposed = parties.filter((p) => p.against > 0).map((p) => {
    const all = p.for + p.against + p.absent + p.left + p.excluded + p.chair;
    return p.against === all ? p.party : `${p.party}(${all}人のうち${p.against}人)`;
  });
  const result = row.result === "-" ? "" : row.result;
  const outcome = !result ? "report" : result === "否決" ? "rejected" : PASSED.test(result) ? "passed" : "answered";
  const article = articles.get(id);
  if (article) used.add(id);
  const reason = reasons[id] ?? null;
  bills.push({
    id, session, no: row.no, kind: m[1], name: row.title,
    title: article?.title ?? row.title,
    summary: article?.summary ?? reason ?? null,
    explained: Boolean(article),
    featured: article?.featured ?? false,
    tags: article?.tags ?? [], // 解説を書くまではテーマなし(画面には「解説は準備中」と出る)
    type: TYPE_RULES.find(([, re]) => re.test(`${row.no}${row.title}`))[0],
    submitted: row.submitted, decided: row.decided,
    result, outcome, opposed, parties,
    pdf: row.pdf,
    reason, normal: article?.normal ?? null, hard: article?.hard ?? null,
  });
}
for (const id of articles.keys()) if (!used.has(id)) throw new Error(`議案の無い解説: ${id}`);
for (const b of bills) for (const t of b.tags) if (!tags.some((x) => x.id === t)) throw new Error(`知らないタグ ${t}: ${b.id}`);

const known = new Set(bills.map((b) => b.id));
for (const { label, billIds } of related) for (const id of billIds) if (!known.has(id)) throw new Error(`関連する議案が無い: ${label} ${id}`);
for (const s of sessions) if (!s.year) throw new Error(`年度が無い会期: ${s.slug}`);

// 暮らしの課題。data/issues.txt の1行目が見出し、2行目からが記号つきの中身
const SOURCE_KEYS = ["KUNI", "KEN", "HOSEI", "YOSAN", "KIGYO", "KESSAN", "SHIHYO", "PLAN", "HOSHIN"];
const issues = readFileSync(new URL("../data/issues.txt", import.meta.url), "utf8").replaceAll("\r\n", "\n").split(/^#(?=[a-z])/m).slice(1).map((block) => {
  const [head, ...lines] = block.trim().split("\n");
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

const dir = new URL("../web/src/data/generated/", import.meta.url);
mkdirSync(dir, { recursive: true });
writeFileSync(new URL("bills.json", dir), `${JSON.stringify(bills, null, 1)}\n`);
writeFileSync(new URL("sessions.json", dir), `${JSON.stringify(sessions, null, 1)}\n`);
writeFileSync(new URL("related.json", dir), `${JSON.stringify(related, null, 1)}\n`);
writeFileSync(new URL("issues.json", dir), `${JSON.stringify(issues, null, 1)}\n`);
writeFileSync(new URL("tags.json", dir), `${JSON.stringify(tags, null, 1)}\n`);
console.log(`議案 ${bills.length}件(解説あり ${used.size}件)`);
