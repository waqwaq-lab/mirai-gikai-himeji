import re
def sub(p,*rs):
    s=open(p,encoding='utf-8').read()
    for a,b in rs:
        if a not in s: raise SystemExit(f'{p}: 見つからない {a[:70]!r}')
        s=s.replace(a,b)
    open(p,'w',encoding='utf-8',newline='\n').write(s)
def cut(p,a,b,new):
    s=open(p,encoding='utf-8').read(); i=s.index(a); j=s.index(b,i); open(p,'w',encoding='utf-8',newline='\n').write(s[:i]+new+s[j:])
W='web/src/'
sub(W+'app/page.tsx',('市民へのアンケート（2026年度）で要望の多い順に22項目と、市の財政、物価高を取り上げています。','市民アンケート（2026年2月）で「そう思う」と答えた人が少ない分野から順に26の課題と、市の財政、物価高を取り上げています。'),
('`${survey.rank}位 ${survey.percent.toFixed(1)}%`','`${survey.percent.toFixed(1)}%`'),('"調査にない課題"','"調査で直接聞いていない課題"'),
('%は、市に「力を入れてほしい」と答えた人の割合です。','%は、その分野の質問のうち、「できている」と思う人の割合がいちばん低いものです。要望の順位ではありません。'))
sub(W+'app/issues/page.tsx',('CITY_REQUEST, issues','EVALUATION, issues'),('`札幌市民の要望が多い順に22項目と、市の財政、物価高の${issues.length}の課題について、公式資料による事実と、解決策の案をまとめました。`','`姫路市の市民アンケートの47の質問と、暮らしの${issues.length}の課題について、公式資料による事実と、解決策の案をまとめました。`'),('国や北海道','国や兵庫県'))
cut(W+'app/issues/page.tsx','        <p>\n          多くの課題が、','      </section>\n    </Container>','''        <p>
          多くの課題が、
          <strong>働く人が減ることと、費用が増えること</strong>
          につながっています。市の資料では、15〜64歳の人口は2010年の34万人から、2050年には22万8,500人へ、32.8%減る見込みです。
        </p>
        <p>
          そのため、「全部をこれまでどおり続ける」という答えは選びにくくなっています。解決策の案には、良くなることだけでなく、
          <strong>引きかえになること</strong>も書きました。
        </p>
        <h3 className="pt-2 font-bold">課題の選び方</h3>
        <p>
          1から26までは、
          <a href="#survey" className="text-primary-accent underline">
            アンケートの47の質問
          </a>
          を、市の総合計画の政策をもとに26の分野に分けたものです。分野の中でいちばん割合の低い質問を代表にして、低い順に並べました。27の市の財政と28の物価高は調査で直接は聞いていませんが、どの分野にも影響するため、AI・サイト作成者が加えました。
        </p>
        <h3 className="pt-2 font-bold">市の自己評価</h3>
        <p>
          市は、総合計画の26の政策を、アンケートの結果と成果指標の2つで、S・A・B・C・Dの5段階に分けて評価しています。課題ごとのページに、その記号を載せました。アンケートの評価は「前回から伸びたか」で決まるので、割合が低くても高い評価になることがあります。
        </p>
        <h3 className="pt-2 font-bold">
          国や兵庫県に頼むときに大事なこと(AI・サイト作成者の案)
        </h3>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            「足りない額」を数字で示す。障がい福祉や介護の地域区分のように、近くの市との差を出すと、何を直せばよいかが伝わります。
          </li>
          <li>
            同じ悩みの市と組む。人の確保や老朽化は、播磨の市町や、ほかの中核市と一緒に求めます。
          </li>
          <li>
            返事を待つ間も、市でできることを進める。要望や意見書に、国が従う義務はありません。
          </li>
        </ul>
        <p className="text-sm">
          出典:
          <ExternalLink href="https://www.city.himeji.lg.jp/shisei/cmsfiles/contents/0000002/2486/plan2029.pdf">
            姫路市行財政改革プラン2029
          </ExternalLink>
          (人口の見込み)、
          <ExternalLink href={EVALUATION.url}>{EVALUATION.label}</ExternalLink>
        </p>
''')
cut(W+'app/issues/[id]/page.tsx','              市民の要望の順位:','            </>',"""              「{survey.name}」と思う人:
              <strong>{survey.percent.toFixed(1)}%</strong>
              (前回は{survey.lastPercent.toFixed(1)}%)。47の質問で、低いほうから
              {survey.rank}番目です。
              {survey.grades && (
                <span className="block text-mirai-text-secondary">
                  市の自己評価(S〜Dの5段階):アンケート {survey.grades[0]}
                  {survey.grades[1] && `、成果指標 ${survey.grades[1]}`}
                </span>
              )}
""")
sub(W+'app/issues/[id]/page.tsx',('市民意識調査では聞いていない課題です。','市民アンケートでは直接聞いていない課題です。'),('国や北海道に求めること','国や兵庫県などに求めること'),('2025年4月からの議案','2025年6月からの議案'))
sub(W+'app/issues/page.tsx',('「国や兵庫県に求めること」','「国や兵庫県などに求めること」'))
sub(W+'app/bills/page.tsx',('札幌市議会','姫路市議会'),('2025年4月から{','2025年6月から{'),('議案・意見書案・報告など','議案・諮問・議員提出議案'),('請願と陳情\n          </a>\n          は入っていません。','請願\n          </a>\n          と陳情、市長からの報告は入っていません。'))
sub(W+'app/sessions/[slug]/page.tsx',('札幌市議会','姫路市議会'),('公式の審議結果(PDF)','公式の審議結果'),('  { kind: "意見書案", note: "市議会として国などに求めることの案" },\n  { kind: "決議案", note: "市議会としての意思を示すものの案" },\n  { kind: "報告", note: "市長から議会への報告(議決はなし)" },','  {\n    kind: "議員提出議案",\n    note: "議員が出した、条例の改正や、意見書・決議の案",\n  },'),('市長が議会に意見を求めるもの','市長が議会に意見を求めるもの(人権擁護委員の候補者)'))
sub(W+'components/layouts/footer/footer.tsx',('札幌市議会(公式)','姫路市議会(公式)'),('OFFICIAL.billList','OFFICIAL.gikai'),('  { label: "札幌市予算ビュー", href: SITE.budgetView },\n','  ...(SITE.budgetView\n    ? [{ label: "姫路市予算ビュー", href: SITE.budgetView }]\n    : []),\n'),('札幌市・札幌市議会','姫路市・姫路市議会'))
sub(W+'features/bills/server/components/bill-disclaimer.tsx',('札幌市・札幌市議会','姫路市・姫路市議会'))
s=open(W+'components/header/index.tsx',encoding='utf-8').read(); i=s.index('          <a\n            href={SITE.budgetView}'); j=s.index('</a>',i)+5
blk=s[i:j]; s=s[:i]+'          {SITE.budgetView && (\n'+'\n'.join('  '+l if l else l for l in blk.rstrip('\n').split('\n'))+'\n          )}\n'+s[j:]; open(W+'components/header/index.tsx','w',encoding='utf-8',newline='\n').write(s)
p=W+'app/about/page.tsx'; cut(p,'const SOURCES = [','export default function','''const SOURCES = [
  { label: "令和8年 市議会提出議案", href: OFFICIAL.billList },
  { label: "令和7年 市議会提出議案", href: OFFICIAL.billList2025 },
  { label: "議案の一覧と審議結果", href: OFFICIAL.results },
  { label: "意見書・決議", href: OFFICIAL.opinions },
  { label: "議会・委員会の開催日程", href: OFFICIAL.schedule },
  { label: "令和8年度 予算の概要", href: OFFICIAL.budget },
  { label: "予算・補正予算の概要", href: OFFICIAL.hosei },
  { label: "令和7年度 決算の概要", href: OFFICIAL.settlement },
  { label: EVALUATION.label, href: EVALUATION.url },
];

''')
sub(p,('import { SURVEY }','import { EVALUATION, SURVEY }'),('札幌市・札幌市議会の公式','姫路市・姫路市議会の公式'),('2025年度と2026年度(2025年4月から','2025年6月から'),('まで)の議案・諮問・意見書案・決議案・報告の','までの7回の定例会に出された、議案・諮問・議員提出議案の'),('請願と陳情、議員ごとの賛否、質問した議員の名前は載せていません。','請願と陳情、市長からの報告、質問した議員の名前は載せていません。賛否は、公式の議員別の一覧を、会派ごとの人数にまとめました。'),('で市民に聞いた22の項目に、「予算・税金」「水道・下水道」「市役所の運営・手続き」「国の政治・外交」の4つを足したものです。','の質問を、市の総合計画の政策をもとに26の分野に分け、「予算・税金」「市役所・市議会の運営」の2つを足したものです。'),('議案の件数と番号、令和8年第3回定例会の会派の賛否、主な補正予算の合計は、公式資料と一致することをプログラムで確かめています。会計ごとの決算書は、市がまとめた「決算の概要」の部分をもとにしました。','333件のうち178件は1件ずつ書き、契約・購入・人事・指定管理者・決算などの155件は、議案書から取り出した金額や期限を決まった形の文に入れました。議案の件数と賛否の人数の合計は、プログラムで確かめています。契約の変更で、公式の一覧の説明と議案書の金額が食い違うものは、議案書の金額で書き、そのことを説明に記しました。'),('月に1回をめどに公式資料を確かめ、変わったところを直します。','公式資料を確かめて、変わったところを直します。'),('2026年12月26日に札幌市議会用に改変したものです。','札幌市議会用に改変した「みらい議会＠札幌市」を、2026年12月28日に姫路市議会用に改変したものです。'))
sub(W+'features/bills/shared/utils/search-bills.ts',('  // 「札幌市電子〜」などを路面電車と読まない\n  [/市電(?![子話気力])/g, "路面電車"],\n',''),('  [/雪かき/g, "除雪"],\n  [/自治会/g, "町内会"],\n  // 会社名の「タクマ」は熊と読まない\n  [/ヒグマ|熊|(?<!タ)クマ/g, "ヒグマ"],\n','  [/町内会/g, "自治会"],\n  [/学童保育|学童/g, "放課後児童クラブ"],\n  [/ボーナス/g, "期末手当"],\n'))
sub(W+'features/issues/related.ts',('// 市の財政は調査の項目ではないので、「予算・税金」のテーマに合わせる','// 市の財政は調査の質問がないので、「予算・税金」のテーマに合わせる'))
s=open(W+'app/icon.svg',encoding='utf-8').read(); print(s)
