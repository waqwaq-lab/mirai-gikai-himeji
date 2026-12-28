Q='''1|地域づくり活動が活発に行われている|45.8|42.2|community
2|人権が尊重されているまちだ|42.7|43.2|rights
3|日常生活のなかで文化芸術に親しめている|39.0|37.2|culture
4|国籍や文化が異なる人々がともに暮らしやすい|38.7|36.0|global
5|地域での助け合いや支え合いに取り組めている|42.0|35.0|welfare
6|障害のある方やその家族にも暮らしやすい|32.6|29.6|disability
7|高齢者がいきいきと健やかに暮らせる|42.6|43.6|elderly
8|安心して子どもを産み、育てられる|46.0|39.7|childcare
9|自ら健康づくりに取り組めている|51.4|49.2|health
10|必要な時に適切に医療を受けられる|71.1|66.2|health
11|感染症や食中毒などに対し、安全と安心が確保されている|49.6|45.8|health
12|食品や飲食店、理美容室などを安心して利用できる|71.9|72.1|health
13|充実した教育環境が整っている|47.1|40.2|education
14|大学などと市や地域が連携し、地域に貢献している|25.7|21.2|education
15|図書館や公民館、博物館などが充実している|57.1|56.3|learning
16|生涯を通じて学ぶことができる|41.6|39.7|learning
17|子どもや青少年の成長を地域ぐるみで支えている|37.7|35.5|learning
18|文化財や伝統行事が大切にされ、受け継がれている|74.0|73.9|heritage
19|地球温暖化対策に寄与する取組が進んでいる|16.9|15.6|env
20|豊かな自然環境が保全されている|46.2|44.9|env
21|まちの美化活動が進められている|58.0|58.0|env
22|ごみの減量化・再資源化などで、資源が大切に使われている|40.4|38.1|waste
23|農林水産業に活気がある|25.3|21.1|agri
24|市内の農林水産業と関わる機会が多い|19.2|16.4|agri
25|農山漁村の自然や景観、防災などの働きが保たれている|22.4|17.2|agri
26|商業や工業など、経済に活気がある|38.7|25.3|economy
27|就職や創業の場として、魅力的な環境にある|27.0|19.7|economy
28|中心市街地に賑わいがある|47.7|38.3|economy
29|観光がまちの魅力となっている|68.9|62.7|tourism
30|観光が地域経済に良い影響を与えている|60.9|54.7|tourism
32|気軽にスポーツや運動を楽しめる場所や機会がある|44.2|39.7|sports
33|プロスポーツなどを楽しむ環境が整い、まちの魅力となっている|28.6|19.3|sports
35|地域特性を活かした土地利用が進み、暮らしやすくなっている|25.8|24.2|city
36|自然や歴史を活かした景観が保全されている|53.7|50.8|city
37|道路のバリアフリー化など、誰もが安心して生活できるまちづくりが進んでいる|28.5|28.3|city
38|利用しやすい公共交通が確保されている|41.8|39.1|transit
39|安全で快適に移動できる道路が整備されている|43.7|41.7|road
40|安心して暮らせる住環境が整っている|35.7|34.5|housing
41|憩いの場として利用できる公園が身近に整っている|44.8|43.6|housing
42|安全な上水道や、下水道サービスが安定的に提供されている|76.7|76.7|water
43|地震や台風などの災害に対する被害軽減対策が進んでいる|25.8|27.2|disaster
44|地域や企業が防災活動に取り組んでいる|33.6|30.9|disaster
46|消防・救急・救助体制が整い、安心して暮らせる|48.0|52.2|disaster
47|犯罪や交通事故の未然防止対策が図られ、安心して暮らせる|29.4|32.5|safety
48|消費者被害の未然防止や救済が図られ、安心して暮らせる|22.3|22.9|safety
49|市民ニーズに的確に対応し、信頼ある行財政運営が行われている|25.0|21.4|admin
50|オンライン行政サービスが充実している|36.7|23.2|admin'''
# 市の政策評価の5段階(市民アンケート, 成果指標)。S が最も高く、D が最も低い
G=dict(community='AA',rights='BB',culture='BA',welfare='SA',disability='AB',elderly='BB',childcare='SB',health='AB',education='SB',learning='AB',heritage='BB',env='AB',waste='AS',agri='SB',economy='SA',tourism='BB',sports='AA',city='AB',transit='AB',road='AB',housing='BA',water='BA',disaster='AB',safety='BB',admin='S-'); G['global']='AC'
rows=[l.split('|') for l in Q.split('\n')]; assert len(rows)==47
rows.sort(key=lambda r:(float(r[2]),int(r[0])))
o='''import { billsWithTag, tags } from "@/data";

/**
 * 姫路市まちづくりのための市民アンケート(2026年2月)。
 * [質問の番号, 質問の内容, 今回の%, 前回(2023年2月)の%, 関係する課題の id]
 * %は「思う」と「やや思う」の合計で、市の「政策評価」(令和6〜8年度)に載っている値。少ない順に並べた。
 * 50問のうち、行動や希望を聞いた3問(31・34・45)は、ほかの質問と意味が違うので入れない。
 * tools/himeji/survey.py が作る
 */
export const QUESTIONS: [number, string, number, number, string][] = [
'''+''.join(f'  [{a}, "{b}", {c}, {d}, "{e}"],\n' for a,b,c,d,e in rows)+'''];

/** 市の政策評価の5段階。S・A・B・C・D の順に高い。[アンケートの評価, 成果指標の評価] */
const GRADES: Record<string, [string, string | null]> = {
'''+''.join(f'  {k}: ["{v[0]}", {"null" if v[1]=="-" else chr(34)+v[1]+chr(34)}],\n' for k,v in G.items())+'''};

/** 課題に対応する質問。テーマの中で、いちばん割合の低い質問を代表にする。直接の質問がない課題は null */
export function surveyOf(issueId: string) {
  const questions = QUESTIONS.filter((row) => row[4] === issueId);
  if (questions.length === 0) return null;
  const [no, name, percent, lastPercent] = questions[0];
  const tag = tags.find((item) => item.id === issueId);
  return {
    no,
    name,
    percent,
    lastPercent,
    /** 47の質問の中で、低いほうから何番目か */
    rank: QUESTIONS.findIndex((row) => row[0] === no) + 1,
    questions,
    grades: GRADES[issueId] ?? null,
    tagId: tag?.id ?? null,
    billCount: tag ? billsWithTag(tag.id).length : 0,
  };
}
'''
open('web/src/features/issues/survey.ts','w',encoding='utf-8',newline='\n').write(o)
# アンケートの報告書の図の数字(思う+やや思う)と、四捨五入の差の範囲で合うかを確かめる
import re,sys
sys.stdout.reconfigure(encoding='utf-8')
if len(sys.argv)>1:
    t=open(sys.argv[1],encoding='utf-8').read(); ng=[]
    bl=re.split(r'(?=■ 前回比)',t)[1:51]
    for r in rows:
        ns=[float(x) for x in re.findall(r'(?<![\d.])\d{1,2}\.\d(?![\d])',bl[int(r[0])-1])]
        if not any(abs(a+b-float(r[2]))<=0.11 for i,a in enumerate(ns) for b in ns[i+1:]): ng.append(r[:3]+[ns])
    print('報告書の図と合わない質問',ng)
