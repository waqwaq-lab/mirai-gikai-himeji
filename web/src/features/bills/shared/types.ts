export type BillKind = "議案" | "諮問" | "議員提出議案";
/** 議案の種類(予算・条例など)。テーマとは別に絞り込む */
export type BillType =
  | "budget"
  | "rule"
  | "contract"
  | "claim"
  | "people"
  | "opinion"
  | "other";
export type BillOutcome = "passed" | "rejected" | "answered" | "report";

export type Bill = {
  id: string;
  session: string;
  no: string;
  kind: BillKind;
  /** 正式な件名 */
  name: string;
  /** わかりやすい題名。解説がなければ件名と同じ */
  title: string;
  summary: string | null;
  explained: boolean;
  featured: boolean;
  tags: string[];
  type: BillType;
  submitted: string | null;
  decided: string | null;
  result: string;
  outcome: BillOutcome;
  /** 反対がいた会派。会派の中で分かれたときは「(3人のうち1人)」が付く */
  opposed: string[];
  parties: PartyVote[];
  pdf: string;
  reason: string | null;
  normal: string | null;
  hard: string | null;
};

/** 会派ごとの人数。議員の氏名は載せない */
export type PartyVote = {
  party: string;
  for: number;
  against: number;
  absent: number;
  left: number;
  excluded: number;
  /** 議長(採決に加わらない) */
  chair: number;
};

export type BillTag = { id: string; label: string };
/** rank は、画面に並べる順(28の課題と同じ)。調査と関係のないテーマは null */
export type Tag = BillTag & { description: string; rank: number | null };

/** 同じ事業や同じ話題の議案のまとまり */
export type RelatedGroup = { label: string; billIds: string[] };

export type Session = {
  slug: string;
  name: string;
  start: string;
  end: string;
  resultPdf: string | null;
  /** 会計年度(4月から翌年3月まで) */
  year: string;
};

/** 一覧と検索に必要な分だけ */
export type BillListItem = Pick<
  Bill,
  | "id"
  | "session"
  | "no"
  | "name"
  | "title"
  | "summary"
  | "explained"
  | "outcome"
  | "result"
  | "submitted"
  | "tags"
  | "type"
> & {
  split: boolean;
  featured: boolean;
  /** 検索だけに使う、説明の本文 */
  body: string;
};
