import Link from "next/link";
import { routes } from "@/lib/routes";
import { EVALUATION, issues, SURVEY } from "./issues";
import { QUESTIONS } from "./survey";

const diff = (now: number, last: number) => {
  const value = Math.round((now - last) * 10) / 10;
  return value === 0
    ? "±0"
    : `${value > 0 ? "+" : "−"}${Math.abs(value).toFixed(1)}`;
};

export function SurveyRanking() {
  return (
    <section id="survey" className="mb-10 scroll-mt-28">
      <h2 className="text-[22px] font-bold">
        「できている」と感じるかを聞いた、47の質問
      </h2>
      <p className="mt-2 mb-3 text-sm">
        姫路市が2026年2〜3月に、15歳以上の市民3,000人に聞き、1,370人が答えました(回収率45.67%)。「実感の達成率」は、「思う」か「やや思う」と答えた人の割合です。少ない順に並べました。右端は、前回(2023年2月)からの増減です。
      </p>
      <p className="mb-4 rounded-lg border border-mirai-border bg-white px-4 py-3 text-sm">
        <strong>
          この調査からは、市民が何を重要と考えているかは分かりません。
        </strong>
        まちが今そうなっていると感じるかを聞いたものです。重要さに近いことは、
        <Link href={routes.issues()} className="text-primary-accent underline">
          アンケート
        </Link>
        のページを見てください。低い質問は「できていない」と感じる人が多いだけでなく、「どちらとも言えない」と答えた人が多いこともあります。
      </p>
      <table className="w-full border-collapse overflow-hidden rounded-lg bg-white text-sm">
        <thead>
          <tr className="border-b-2 border-mirai-border text-xs text-mirai-text-secondary">
            <th scope="col" className="w-11 py-2 text-center">
              低い順
            </th>
            <th scope="col" className="px-2 py-2 text-left">
              質問(要約)
            </th>
            <th scope="col" className="w-20 px-2 py-2 text-right">
              実感の
              <br />
              達成率
            </th>
            <th scope="col" className="w-14 px-2 py-2 text-right">
              増減
            </th>
          </tr>
        </thead>
        <tbody>
          {QUESTIONS.map(([no, name, percent, last, issueId], index) => (
            <tr key={no} className="border-b border-mirai-border">
              <td className="py-2.5 text-center font-bold">{index + 1}</td>
              <td className="px-2 py-2.5">
                <span className="font-medium">{name}</span>
                <span
                  className="mt-1 block h-1.5 rounded-full bg-primary"
                  style={{ width: `${percent}%` }}
                  aria-hidden
                />
                <Link
                  href={routes.issue(issueId)}
                  className="inline-block py-1.5 font-bold text-primary-accent underline"
                >
                  {issues.find(({ id }) => id === issueId)?.title}
                </Link>
              </td>
              <td className="px-2 py-2.5 text-right font-bold">
                {percent.toFixed(1)}%
              </td>
              <td className="px-2 py-2.5 text-right text-mirai-text-secondary">
                {diff(percent, last)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="mt-4 list-disc space-y-1.5 pl-5 text-sm">
        <li>
          <strong>大きく伸びた質問:</strong>
          「オンライン行政サービスが充実している」と「経済に活気がある」が、それぞれ13ポイント以上増えました。
        </li>
        <li>
          <strong>下がった質問:</strong>
          「消防・救急・救助体制が整い、安心して暮らせる」(4.2ポイント減)と「犯罪や交通事故の未然防止対策」(3.1ポイント減)が、下がり幅の大きい2つです。
        </li>
        <li>
          <strong>表に入れていない3問:</strong>
          「もっと観光客で賑わうまちになってほしい」60.9%(前回75.8%)、「週1日以上スポーツや運動をしている」37.4%(同36.0%)、「災害への備えをしている」46.0%(同42.0%)。希望や行動を聞いた質問なので、分けました。
        </li>
      </ul>
      <div className="mt-5 rounded-lg border border-mirai-border bg-white px-5 py-4 text-sm">
        <h3 className="font-bold">
          人口が減ることについて(今回から加わった質問)
        </h3>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>暮らす地域の人口が減ってきていると思う:58.5%</li>
          <li>
            商店・病院・バス路線・金融機関などに、人口減少の影響が出ていると思う:52.1%
          </li>
          <li>公共施設・学校の規模や配置の見直しが必要だと思う:58.9%</li>
          <li>
            協力して取り組めば、これからも希望のあるまちにできると思う:63.8%
          </li>
        </ul>
      </div>
      <p className="mt-3 text-sm text-mirai-text-muted">
        出典:
        <a
          href={SURVEY.url}
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          {SURVEY.label}
        </a>
        。割合と前回の値は、市が同じ調査をまとめた
        <a
          href={EVALUATION.url}
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          {EVALUATION.label}
        </a>
        によります。質問28番の文は、報告書では27番と同じ文になっているため、政策評価の「中心市街地に賑わいがあると思いますか」としました。並べ替えと課題への分類は、サイト作成者によるものです。
      </p>
    </section>
  );
}
