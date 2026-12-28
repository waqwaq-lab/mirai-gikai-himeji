import { OFFICIAL } from "@/config/site";
import { getSession } from "@/data";
import type { Bill, PartyVote } from "@/features/bills/shared/types";

const others = (row: PartyVote) =>
  [
    row.absent && `欠席${row.absent}`,
    row.left && `退席${row.left}`,
    row.excluded && `除斥${row.excluded}`,
    row.chair && `議長${row.chair}`,
  ]
    .filter(Boolean)
    .join("、");

/** 会派ごとの賛否の人数。公式の「議員別の賛否一覧」を会派でまとめ、氏名は載せない */
export function VoteSection({ bill }: { bill: Bill }) {
  const sum = (key: "for" | "against") =>
    bill.parties.reduce((total, row) => total + row[key], 0);

  return (
    <section>
      <h2 className="mb-4 text-[22px] font-bold">会派の賛否</h2>
      <div className="flex flex-col gap-4 rounded-lg border bg-white px-5 py-6">
        <p className="font-bold">
          賛成{sum("for")}人、反対{sum("against")}人
        </p>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b-2 border-mirai-border text-xs text-mirai-text-secondary">
              <th scope="col" className="py-2 text-left">
                会派
              </th>
              <th scope="col" className="w-12 py-2 text-right">
                賛成
              </th>
              <th scope="col" className="w-12 py-2 text-right">
                反対
              </th>
              <th scope="col" className="w-24 py-2 pl-3 text-left">
                そのほか
              </th>
            </tr>
          </thead>
          <tbody>
            {bill.parties.map((row) => (
              <tr
                key={row.party}
                className={`border-b border-mirai-border ${row.against > 0 ? "bg-stance-against-bg" : ""}`}
              >
                <th scope="row" className="py-2 pl-1 text-left font-medium">
                  {row.party}
                </th>
                <td className="py-2 text-right">{row.for}</td>
                <td
                  className={`py-2 text-right ${row.against > 0 ? "font-bold text-stance-against" : ""}`}
                >
                  {row.against}
                </td>
                <td className="py-2 pl-3 text-mirai-text-secondary">
                  {others(row)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="text-sm leading-relaxed text-mirai-text-muted">
          <a
            href={getSession(bill.session)?.resultPdf ?? OFFICIAL.results}
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            公式の「議員別の賛否一覧」
          </a>
          を、会派ごとの人数にまとめました。議員の氏名は載せていません。議長は採決に加わりません。除斥は、自分に関係する議案のため審議に加われないことです。
        </p>
      </div>
    </section>
  );
}
