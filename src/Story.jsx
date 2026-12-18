/* ------------------------------------------------------------------ */
/*  LodeStar story sections: everything from the ISEF poster and deck.  */
/*  Strings are plain text, or [English, Arabic] pairs.                 */
/* ------------------------------------------------------------------ */

const L = (p, lang) => (typeof p === 'string' ? p : lang === 'ar' && p[1] ? p[1] : p[0]);

const KPIS = [
  ['4,000', ['vehicles', 'مركبة']],
  ['30', ['random seeds', 'تجربة عشوائية']],
  ['−29.6%', ['trip time', 'زمن الرحلة'], true],
];

const COMPARE = {
  e: ['The problem', 'المشكلة'],
  title: ['None splits demand before a jam forms', 'لا أحد يوزّع الطلب قبل تكوّن الزحام'],
  sub: [
    'Navigation apps send every driver down the same fastest route. The road fills up, the estimate turns wrong, and rerouting only starts after the jam has formed. Selfish route choice is known to be worse than a shared plan. Today every driver takes the same route, as everyday navigation apps such as Google Maps and Petal Maps do.',
    'تطبيقات الملاحة ترسل كل سائق عبر الطريق الأسرع نفسه. فيمتلئ الطريق ويصبح التقدير خاطئًا، ولا تبدأ إعادة التوجيه إلا بعد تكوّن الزحام. ومن المعروف أن اختيار كل سائق لطريقه بأنانية أسوأ من خطة مشتركة. واليوم يسلك كل سائق الطريق نفسه، كما تفعل تطبيقات الملاحة اليومية مثل خرائط جوجل وPetal Maps.',
  ],
  head: [['Approach', 'الأسلوب'], ['Acts on', 'يؤثر في'], ['Main limitation', 'أهم قيد']],
  rows: [
    [['New roads and metro', 'الطرق الجديدة والمترو'], ['Supply', 'العرض'], ['Slow, costly, new capacity fills with new traffic', 'بطيء ومكلف، والسعة الجديدة تمتلئ بحركة مرور جديدة']],
    [['Congestion pricing', 'تسعير الازدحام'], ['Demand', 'الطلب'], ['Needs enforcement and good alternatives', 'يحتاج إلى إنفاذ وبدائل جيدة']],
    [['Adaptive signals', 'الإشارات التكيفية'], ['Intersections', 'التقاطعات'], ['Does not change which road drivers use', 'لا يغيّر الطريق الذي يسلكه السائقون']],
    [['Navigation apps', 'تطبيقات الملاحة'], ['Each driver’s route', 'طريق كل سائق'], ['Same answer for all, reactive', 'الإجابة نفسها للجميع، وتفاعلية']],
    [['LodeStar', 'لودستار'], ['Route distribution', 'توزيع السائقين على الطرق'], ['Prototype only, simulated', 'نموذج أولي فقط، بالمحاكاة']],
  ],
};

const ROUTES = [
  { n: ['Express', 'السريع'], road: ['Salah Salem', 'صلاح سالم'], km: 24.6, min: 29.6, c: '#E8C06B', share: 30 },
  { n: ['Balanced', 'المتوازن'], road: ['Downtown', 'وسط البلد'], km: 25.4, min: 30.4, c: '#7CC6A0', share: 30 },
  { n: ['Riverside', 'الكورنيش'], road: ['Maadi Corniche', 'كورنيش المعادي'], km: 30.9, min: 37.0, c: '#86B5E0', share: 30 },
  { n: ['Relief', 'التخفيف'], road: ['Rod El Farag', 'روض الفرج'], km: 29.7, min: 35.7, c: '#D5A0C8', share: 10 },
];

const POLICIES = [
  [['Single route', 'طريق واحد'], ['Everyone takes the fastest route, as today.', 'يسلك الجميع الطريق الأسرع، كما يحدث اليوم.']],
  [['Reactive', 'تفاعلي'], ['Fastest route from a 3-minute-old traffic report.', 'الطريق الأسرع بحسب تقرير مروري عمره 3 دقائق.']],
  [['LodeStar', 'لودستار'], ['Fixed shares 30/30/30/10 over four routes.', 'حصص ثابتة 30/30/30/10 على أربعة طرق.'], true],
];

const SETUP = [
  ['4,000 vehicles (100 groups of 40)', '4,000 مركبة (100 مجموعة، في كل منها 40)'],
  ['30 random seeds', '30 تجربة عشوائية'],
  ['3 hours, simulated', '3 ساعات بالمحاكاة'],
  ['Car-following rule', 'قاعدة تتبّع السيارة الأمامية'],
];
const FLOW = [
  ['Enter destination', 'أدخل الوجهة'],
  ['Check traffic', 'افحص الحركة'],
  ['Predict congestion', 'توقّع الزحام'],
  ['Redistribute drivers', 'أعد توزيع السائقين'],
  ['Suggest route', 'اقترح الطريق'],
];
const STACK = [
  [['Frontend', 'الواجهة الأمامية'], 'React (Vite), TailwindCSS 4'],
  [['Maps', 'الخرائط'], 'Leaflet, OpenStreetMap'],
  [['Backend', 'الواجهة الخلفية'], 'Python (Flask)'],
  [['Database', 'قاعدة البيانات'], 'SQLite'],
];

const G1 = [
  [['Single route', 'طريق واحد'], 47.5, '#E8BF6A'],
  [['Reactive', 'تفاعلي'], 34.9, '#DED3D9'],
  [['LodeStar', 'لودستار'], 33.5, '#7EC8A0'],
];
const XS = [1600, 2400, 3200, 4000, 4800, 6000];
const G2 = [
  [['Single route', 'طريق واحد'], '#E8BF6A', [31.2, 31.3, 37.4, 47.5, 57, 70.5]],
  [['Reactive', 'تفاعلي'], '#DED3D9', [31.6, 32.1, 32.7, 34.9, 36.2, 43.5]],
  [['LodeStar', 'لودستار'], '#7EC8A0', [32.9, 33.2, 33.3, 33.5, 33.5, 33.7]],
];
const FINDINGS = [
  ['At 4,000 vehicles LodeStar saves 14 minutes per trip (mean of 30 seeds, 95% interval within ±0.1 min).', 'عند 4,000 مركبة يوفّر لودستار 14 دقيقة في كل رحلة (متوسط 30 تجربة، وفترة الثقة 95% ضمن ±0.1 دقيقة).'],
  ['At 4,000 vehicles a reactive policy is 1.4 min behind LodeStar; at 6,000 it is 9.8 min behind.', 'عند 4,000 مركبة تتأخر السياسة التفاعلية 1.4 دقيقة عن لودستار، وعند 6,000 مركبة تتأخر 9.8 دقيقة.'],
  ['Distribution pays off above about 3,200 vehicles; below about 2,400 the single route is 1.7 min faster.', 'يؤتي التوزيع ثماره فوق نحو 3,200 مركبة، وتحت نحو 2,400 مركبة يكون الطريق الواحد أسرع بمقدار 1.7 دقيقة.'],
  ['At low demand a 50/50/0/0 split (31.5 min) beat 30/30/30/10 (33.5 min).', 'عند الطلب المنخفض تفوّق توزيع 50/50/0/0 (31.5 دقيقة) على 30/30/30/10 (33.5 دقيقة).'],
];
const CONCLUSIONS = [
  ['Spreading drivers before a jam forms keeps trip times flat as traffic grows.', 'توزيع السائقين قبل تكوّن الزحام يُبقي أزمنة الرحلات ثابتة مع ازدياد الحركة.'],
  ['Results come from simulation; routes do not interact yet and prediction is still to be built.', 'النتائج مصدرها المحاكاة؛ فالطرق لا تتفاعل معًا بعد، والتنبؤ ما زال قيد البناء.'],
];

const SINCE = {
  intro: ['From a 100-car demo to a measured 4,000-vehicle test on a real Cairo corridor.', 'من عرض بـ100 سيارة إلى اختبار مقيس بـ4,000 مركبة على محور حقيقي في القاهرة.'],
  head: [['', ''], ['Last year', 'العام الماضي'], ['This year', 'هذا العام']],
  rows: [
    [['Vehicles', 'المركبات'], ['100 virtual cars', '100 سيارة افتراضية'], ['4,000 (100 groups of 40)', '4,000 (100 مجموعة، في كل منها 40)']],
    [['Runs', 'التشغيلات'], ['One simulation', 'محاكاة واحدة'], ['30 random seeds, 95% interval within ±0.1 min', '30 تجربة عشوائية، وفترة الثقة 95% ضمن ±0.1 دقيقة']],
    [['Setting', 'السيناريو'], ['Generic Routes A to D', 'طرق عامة من A إلى D'], ['Heliopolis Square to Monib Station, four named routes', 'من ميدان هليوبوليس إلى محطة المنيب، عبر أربعة طرق مسمّاة']],
    [['Compared with', 'قورن بـ'], ['Google Maps, 70 cars on one route', 'خرائط جوجل، 70 سيارة على طريق واحد'], ['Single route and a reactive policy with 3-minute-old reports', 'طريق واحد وسياسة تفاعلية بتقارير عمرها 3 دقائق']],
    [['Headline', 'العنوان الرئيسي'], ['35% faster', 'أسرع بنسبة 35%'], ['29.6% less trip time', 'زمن رحلة أقل بنسبة 29.6%']],
  ],
  lessons: [
    [['Choose a fair baseline', 'اختر خط أساس عادلًا'], ['Against a reactive policy the gap at 4,000 vehicles is 1.4 min (34.9 vs 33.5), against a single route it is 14.', 'أمام السياسة التفاعلية تبلغ الفجوة عند 4,000 مركبة 1.4 دقيقة (34.9 مقابل 33.5)، وأمام الطريق الواحد تبلغ 14 دقيقة.']],
    [['Demand decides', 'الطلب هو الحَكَم'], ['Distribution pays off above about 3,200 vehicles. Below about 2,400 the single route is 1.7 min faster.', 'يؤتي التوزيع ثماره فوق نحو 3,200 مركبة. وتحت نحو 2,400 مركبة يكون الطريق الواحد أسرع بمقدار 1.7 دقيقة.']],
    [['Fixed shares are not always best', 'الحصص الثابتة ليست الأفضل دائمًا'], ['At low demand a 50/50/0/0 split took 31.5 min against 33.5 for 30/30/30/10, so we are building an adaptive split.', 'عند الطلب المنخفض استغرق توزيع 50/50/0/0 زمن 31.5 دقيقة مقابل 33.5 لتوزيع 30/30/30/10، ولذلك نبني توزيعًا تكيفيًا.']],
    [['State the limits', 'اذكر الحدود بوضوح'], ['It is a simulation, routes do not interact yet, and the AI needs far more real data.', 'إنه محاكاة، والطرق لا تتفاعل معًا بعد، ويحتاج الذكاء الاصطناعي إلى بيانات حقيقية أكثر بكثير.']],
  ],
  challenges: [
    [['Simulation, not measurement', 'محاكاة لا قياس'], ['Results are model outputs and experimental data, not real Cairo travel times. We need consent to use real data.', 'النتائج مخرجات نموذج وبيانات تجريبية، وليست أزمنة رحلات حقيقية في القاهرة. ونحتاج إلى موافقة لاستخدام بيانات حقيقية.']],
    [['Routes do not interact', 'الطرق لا تتفاعل'], ['Making our generated routes interact is a great modification. We are working on it, and it would improve our numbers.', 'جعل الطرق التي نولّدها تتفاعل تعديل مهم. نعمل عليه، وسيحسّن أرقامنا.']],
    [['Jams are not always there', 'الزحام ليس موجودًا دائمًا'], ['Low demand favours one route, so we are building an adaptive split that handles this case.', 'الطلب المنخفض يفضّل طريقًا واحدًا، ولذلك نبني توزيعًا تكيفيًا يعالج هذه الحالة.']],
    [['The AI needs a lot more data', 'الذكاء الاصطناعي يحتاج إلى بيانات أكثر بكثير'], ['Learning and precise prediction need a wide range of real data, and accuracy grows directly with the amount of data.', 'التعلّم والتنبؤ الدقيق يتطلبان طيفًا واسعًا من البيانات الحقيقية، وتزداد الدقة طرديًا مع حجم البيانات.']],
  ],
};

const PLANNED = ['planned', 'مخطط'];
const BUILT = ['built and tested', 'مبني ومُختبَر'];
const GOALS = [
  [['Collect real-time GPS data', 'اجمع بيانات GPS لحظية'], PLANNED],
  [['Predict congestion before it occurs', 'توقّع الزحام قبل حدوثه'], PLANNED],
  [['Distribute drivers over several routes to cut delay', 'وزّع السائقين على عدة طرق لتقليل التأخير'], BUILT],
  [['Stay scalable, secure and private', 'حافظ على قابلية التوسع والأمان والخصوصية'], null],
];
const ROADMAP = [
  [['Last year', 'العام الماضي'], ['Idea and first demo', 'الفكرة والعرض الأول'], ['100 virtual cars, fixed 30/30/30/10 split', '100 سيارة افتراضية وتوزيع ثابت 30/30/30/10']],
  [['This year', 'هذا العام'], ['Measured proof of concept', 'إثبات مفهوم مقيس'], ['4,000 vehicles, 30 seeds, a real Cairo corridor, honest limits', '4,000 مركبة و30 تجربة ومحور حقيقي في القاهرة وحدود معلنة بأمانة']],
  [['1 to 3 months', 'من شهر إلى 3 أشهر'], ['Sharper model', 'نموذج أدق'], ['Real OSRM lengths, adaptive split, a second origin and destination', 'أطوال طرق حقيقية من OSRM، وتوزيع تكيفي، ونقطة انطلاق ووجهة ثانية']],
  [['3 to 9 months', 'من 3 إلى 9 أشهر'], ['Shared roads and prediction', 'طرق مشتركة وتنبؤ'], ['SUMO network with shared roads, behaviour-learning and prediction prototype', 'شبكة SUMO بطرق مشتركة، ونموذج أولي لتعلّم السلوك والتنبؤ']],
  [['9 to 18 months', 'من 9 إلى 18 شهرًا'], ['Pilot', 'تجربة تشغيلية'], ['Managed-fleet pilot and privacy review under Law 151 of 2020', 'تجربة على أسطول مُدار ومراجعة للخصوصية بموجب القانون 151 لسنة 2020']],
];

/* ------------------------------------------------------------------ */
/*  Building blocks                                                    */
/* ------------------------------------------------------------------ */
function Section({ id, dark, children }) {
  return (
    <section id={id} className={`anchor py-20 px-6 ${dark ? 'bg-ink text-paper' : 'bg-paper text-ink'}`}>
      <div className="max-w-6xl mx-auto">{children}</div>
    </section>
  );
}

function Head({ e, title, sub, lang, dark }) {
  return (
    <div className="mb-12">
      <p className={`eyebrow ${dark ? 'text-gold' : 'text-ink-dim'}`}>{L(e, lang)}</p>
      <h2 className="text-4xl lg:text-5xl font-bold mb-4 max-w-3xl leading-tight" dir="auto">{L(title, lang)}</h2>
      {sub && (
        <p className={`text-xl max-w-3xl leading-relaxed ${dark ? 'text-paper-dim' : 'text-ink-dim'}`} dir="auto">
          {L(sub, lang)}
        </p>
      )}
    </div>
  );
}

const Box = ({ dark, hot, dashed, className = '', children }) => (
  <div
    className={`border-2 p-6 ${hot ? 'bg-mint border-transparent' : dark ? 'rule-paper' : 'rule-ink'} ${dashed ? 'border-dashed' : ''} ${className}`}
  >
    {children}
  </div>
);

function Table({ head, rows, dark, lang }) {
  const line = dark ? 'rule-paper' : 'rule-ink';
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-start border-collapse min-w-[600px]">
        <thead>
          <tr className={`border-b-2 ${dark ? 'rule-paper-strong' : 'rule-ink-strong'}`}>
            {head.map((h, i) => (
              <th key={i} className="py-3 px-3 text-start text-sm font-semibold opacity-75">{L(h, lang)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, ri) => {
            const hot = r.hot ?? false;
            return (
              <tr key={ri} className={`border-b ${line} ${hot ? 'bg-mint' : ''}`}>
                {r.map((c, ci) => (
                  <td key={ci} className={`py-4 px-3 align-top ${ci === 0 ? 'font-bold' : ''}`} dir="auto">{L(c, lang)}</td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Charts (inline SVG, themed to the identity)                        */
/* ------------------------------------------------------------------ */
function BarChart({ lang }) {
  const W = 520, H = 320, base = 270, top = 40, max = 50, bw = 110;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Mean trip time in minutes: single route 47.5, reactive 34.9, LodeStar 33.5" className="w-full h-auto">
      <line x1="30" x2={W - 30} y1={base} y2={base} stroke="var(--paper)" strokeOpacity=".4" />
      {G1.map(([n, v, c], i) => {
        const h = ((base - top) * v) / max;
        const x = 55 + i * 150;
        return (
          <g key={n}>
            <rect x={x} y={base - h} width={bw} height={h} fill={c} />
            <text x={x + bw / 2} y={base - h - 10} textAnchor="middle" fontSize="22" fontWeight="700" fill="var(--paper)">{v}</text>
            <text x={x + bw / 2} y={base + 28} textAnchor="middle" fontSize="15" fill="var(--paper)">{L(n, lang)}</text>
          </g>
        );
      })}
    </svg>
  );
}

function LineChart() {
  const W = 640, H = 340, l = 48, r = 70, t = 20, b = 46;
  const x = (v) => l + ((v - 1600) / 4400) * (W - l - r);
  const y = (v) => t + ((72 - v) / 42) * (H - t - b);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Mean trip time against vehicles in the system. At 6,000 vehicles: single route 70.5, reactive 43.5, LodeStar 33.7 minutes" className="w-full h-auto">
      {[30, 50, 70].map((v) => (
        <g key={v}>
          <line x1={l} x2={W - r} y1={y(v)} y2={y(v)} stroke="var(--paper)" strokeOpacity=".25" />
          <text x={l - 8} y={y(v) + 5} textAnchor="end" fontSize="14" fill="var(--paper)">{v}</text>
        </g>
      ))}
      {XS.map((v) => (
        <text key={v} x={x(v)} y={H - 18} textAnchor="middle" fontSize="13" fill="var(--paper)">{v.toLocaleString('en-US')}</text>
      ))}
      {G2.map(([n, c, ys]) => (
        <g key={n}>
          <polyline fill="none" stroke={c} strokeWidth="3" points={ys.map((v, i) => `${x(XS[i])},${y(v)}`).join(' ')} />
          {ys.map((v, i) => <circle key={i} cx={x(XS[i])} cy={y(v)} r="4" fill={c} />)}
          <text x={x(6000) + 10} y={y(ys[5]) + 5} fontSize="16" fontWeight="700" fill={c}>{ys[5]}</text>
        </g>
      ))}
    </svg>
  );
}

function Donut() {
  const R = 70, C = 2 * Math.PI * R;
  return (
    <svg viewBox="0 0 200 200" role="img" aria-label="Route shares: 30, 30, 30 and 10 percent" className="w-44 h-44 shrink-0">
      {ROUTES.map((r, i) => {
        const len = (C * r.share) / 100;
        const off = ROUTES.slice(0, i).reduce((n, x) => n + (C * x.share) / 100, 0);
        const el = (
          <circle key={r.road} cx="100" cy="100" r={R} fill="none" stroke={r.c} strokeWidth="26"
            strokeDasharray={`${len - 2} ${C - len + 2}`} strokeDashoffset={-off} transform="rotate(-90 100 100)" />
        );
        return el;
      })}
      <text x="100" y="96" textAnchor="middle" fontSize="18" fontWeight="700" fill="var(--paper)">30/30</text>
      <text x="100" y="118" textAnchor="middle" fontSize="18" fontWeight="700" fill="var(--paper)">30/10</text>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Sections                                                           */
/* ------------------------------------------------------------------ */
export function Kpis({ lang }) {
  return (
    <section className="bg-ink-2 text-paper py-10 px-6" aria-label="Key results">
      <div className="max-w-6xl mx-auto grid sm:grid-cols-3 gap-4">
        {KPIS.map(([n, l, hot]) => (
          <Box key={n} dark hot={hot} className="flex items-baseline gap-4">
            <span className={`text-4xl font-bold ${hot ? '' : 'text-gold'}`}>{n}</span>
            <span dir="auto">{L(l, lang)}</span>
          </Box>
        ))}
      </div>
    </section>
  );
}

export function Status({ i, lang }) {
  const built = i === 2;
  return (
    <p className={`eyebrow ${built ? '' : 'text-paper-dim'}`} style={built ? { color: 'var(--mint)' } : null}>
      {L(built ? ['Built and tested', 'مبني ومُختبَر'] : ['Planned', 'مخطط'], lang)}
    </p>
  );
}

export function Compare({ lang }) {
  const rows = COMPARE.rows.map((r, i) => Object.assign([...r], { hot: i === 4 }));
  return (
    <section className="bg-ink-2 text-paper py-20 px-6">
      <div className="max-w-6xl mx-auto">
        <Head dark lang={lang} e={COMPARE.e} title={COMPARE.title} sub={COMPARE.sub} />
        <Table dark lang={lang} head={COMPARE.head} rows={rows} />
      </div>
    </section>
  );
}

export function Test({ lang }) {
  return (
    <Section id="test">
      <Head lang={lang} e={['The test', 'التجربة']} title={['Heliopolis Square to Monib Station', 'من ميدان هليوبوليس إلى محطة المنيب']}
        sub={['18.7 km in a straight line, four routes. A software prototype tested in simulation.', '18.7 كم في خط مستقيم، وأربعة طرق. نموذج برمجي أولي مُختبَر بالمحاكاة.']} />
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        {ROUTES.map((r) => (
          <Box key={r.road}>
            <p className="flex items-center gap-2 font-bold text-xl mb-3" dir="auto">
              <span className="inline-block w-4 h-4" style={{ background: r.c }} aria-hidden="true" />
              {L(r.n, lang)}
            </p>
            <p dir="auto">{L(r.road, lang)}</p>
            <p className="text-ink-dim" dir="auto">~{r.km} {L(['km', 'كم'], lang)} · {r.min} {L(['min empty', 'دقيقة والطريق خالٍ'], lang)}</p>
          </Box>
        ))}
      </div>
      <p className="text-ink-dim max-w-3xl mb-12" dir="auto">
        {L(['The map is zoomed out and not to time scale, so the routes look as if they share roads. In the simulation they do not share common roads. Route lengths are estimates (via-point distance × 1.30), to be replaced with OSRM road lengths.', 'الخريطة مصغّرة وغير مرسومة بمقياس زمني، لذلك تبدو الطرق وكأنها تتشارك الشوارع. أما في المحاكاة فلا تتشارك الطرق شوارع مشتركة. أطوال الطرق تقديرات (مسافة نقاط العبور × 1.30) وستُستبدل بأطوال OSRM الحقيقية.'], lang)}{' '}
        <a href="#solution" className="underline">{L(['Open the live map', 'افتح الخريطة الحية'], lang)}</a>.
      </p>

      <h3 className="text-2xl font-bold mb-2" dir="auto">{L(['Three routing policies, 30 simulated runs each', 'ثلاث سياسات توجيه، 30 تشغيلًا لكل منها'], lang)}</h3>
      <ul className="flex flex-wrap gap-3 my-5">
        {SETUP.map((s) => <li key={s} className="border-2 rule-ink px-3 py-1" dir="auto">{L(s, lang)}</li>)}
      </ul>
      <div className="grid md:grid-cols-3 gap-4 mb-12">
        {POLICIES.map(([n, d, hot]) => (
          <Box key={d} hot={hot}>
            <p className="font-bold text-xl mb-2" dir="auto">{L(n, lang)}</p>
            <p dir="auto">{L(d, lang)}</p>
          </Box>
        ))}
      </div>

      <h3 className="text-2xl font-bold mb-5" dir="auto">{L(['How the product flows', 'كيف يعمل المنتج'], lang)}</h3>
      <ol className="flex flex-wrap gap-3 mb-12">
        {FLOW.map((s, i) => (
          <li key={s} className={`border-2 rule-ink px-4 py-3 ${i === 2 ? 'border-dashed' : ''}`} dir="auto">
            {i + 1} · {L(s, lang)}{i === 2 ? ` ${L(['(planned)', '(مخطط)'], lang)}` : ''}
          </li>
        ))}
      </ol>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {STACK.map(([k, v]) => (
          <Box key={k}><p className="eyebrow text-ink-dim">{L(k, lang)}</p><p dir="auto" style={{ unicodeBidi: 'plaintext' }}>{v}</p></Box>
        ))}
      </div>
    </Section>
  );
}

export function Results({ lang }) {
  return (
    <Section id="results" dark>
      <Head dark lang={lang} e={['Results', 'النتائج']} title={['LodeStar cut trip time by 29.6%', 'خفّض لودستار زمن الرحلة بنسبة 29.6%']}
        sub={['At 4,000 vehicles: 14 minutes saved per trip. Mean of 30 seeds, 95% confidence interval within ±0.1 min.', 'عند 4,000 مركبة: توفير 14 دقيقة في كل رحلة. متوسط 30 تجربة، وفترة الثقة 95% ضمن ±0.1 دقيقة.']} />
      <div dir="ltr" className="grid lg:grid-cols-2 gap-6 mb-6">
        <Box dark className="bg-ink-2">
          <h3 className="font-bold mb-4" dir="auto">{L(['Graph 1: Mean trip time (min)', 'الرسم 1: متوسط زمن الرحلة (دقيقة)'], lang)}</h3>
          <BarChart lang={lang} />
        </Box>
        <Box dark className="bg-ink-2">
          <h3 className="font-bold mb-4" dir="auto">{L(['Graph 2: Trip time by demand (vehicles in the system)', 'الرسم 2: زمن الرحلة حسب الطلب (عدد المركبات في النظام)'], lang)}</h3>
          <LineChart />
          <ul className="flex flex-wrap gap-5 mt-3 text-sm">
            {G2.map(([n, c]) => (
              <li key={n} className="flex items-center gap-2"><span className="inline-block w-3 h-3" style={{ background: c }} />{L(n, lang)}</li>
            ))}
          </ul>
        </Box>
      </div>
      <p className="text-paper-dim text-sm mb-12 max-w-3xl" dir="auto">
        {L(['Points at 4,000 and 6,000 vehicles are the reported values. The other points were read off the original graph and are approximate. At 6,000 vehicles: 70.5, 43.5 and 33.7 min.', 'نقطتا 4,000 و6,000 مركبة هما القيمتان المعلنتان، أما بقية النقاط فمقروءة من الرسم الأصلي وهي تقريبية. وعند 6,000 مركبة: 70.5 و43.5 و33.7 دقيقة.'], lang)}
      </p>

      <div className="grid lg:grid-cols-2 gap-6 mb-12">
        <Box dark className="bg-ink-2">
          <h3 className="font-bold mb-4" dir="auto">{L(['Delay vs empty road', 'التأخير مقارنةً بالطريق الخالي'], lang)}</h3>
          {[[['Single route', 'طريق واحد'], 60.9, '#E8BF6A'], [['LodeStar', 'لودستار'], 2.7, '#7EC8A0']].map(([n, v, c]) => (
            <div key={n} className="mb-3" dir="ltr">
              <div className="flex justify-between"><span>{L(n, lang)}</span><b>{v}%</b></div>
              <div style={{ background: c, width: `${Math.max(v, 1.5)}%`, height: 14 }} />
            </div>
          ))}
        </Box>
        <Box dark className="bg-ink-2 flex items-center gap-6" >
          <Donut />
          <div dir="ltr">
            <h3 className="font-bold mb-3">{L(['LodeStar shares 30/30/30/10', 'حصص لودستار 30/30/30/10'], lang)}</h3>
            <ul className="space-y-1 text-sm">
              {ROUTES.map((r) => (
                <li key={r.road} className="flex items-center gap-2"><span className="inline-block w-3 h-3" style={{ background: r.c }} />{L(r.n, lang)} · {r.share}%</li>
              ))}
            </ul>
          </div>
        </Box>
      </div>

      <ul className="border-t-2 rule-paper-strong mb-10">
        {FINDINGS.map((f) => <li key={f[0]} className="py-4 border-b rule-paper text-lg" dir="auto">{L(f, lang)}</li>)}
      </ul>
      <Box hot>
        <h3 className="font-bold text-xl mb-3" dir="auto">{L(['Conclusions', 'الخلاصة'], lang)}</h3>
        <ul className="space-y-2">{CONCLUSIONS.map((c) => <li key={c[0]} dir="auto">{L(c, lang)}</li>)}</ul>
      </Box>
    </Section>
  );
}

export function Progress({ lang }) {
  const rows = SINCE.rows.map((r, i) => Object.assign([...r], { hot: i === 4 }));
  return (
    <Section id="progress">
      <Head lang={lang} e={['Since last year', 'منذ العام الماضي']} title={['Same idea, a much harder test', 'الفكرة نفسها، واختبار أصعب بكثير']} sub={SINCE.intro} />
      <div className="grid md:grid-cols-2 gap-4 mb-12">
        <Box>
          <p className="eyebrow text-ink-dim">{L(['Last year', 'العام الماضي'], lang)}</p>
          <p className="text-6xl font-bold">35%</p>
          <p dir="auto">{L(['One simulation, 100 cars', 'محاكاة واحدة، 100 سيارة'], lang)}</p>
        </Box>
        <Box hot>
          <p className="eyebrow">{L(['This year', 'هذا العام'], lang)}</p>
          <p className="text-6xl font-bold">29.6%</p>
          <p dir="auto">{L(['Mean of 30 seeds, 47.5 min down to 33.5 min', 'متوسط 30 تجربة، من 47.5 إلى 33.5 دقيقة'], lang)}</p>
        </Box>
      </div>
      <p className="text-ink-dim max-w-3xl mb-12" dir="auto">
        {L(['A smaller headline on firmer ground. Last year’s 78% prediction figure is not repeated: the prototype now measures distribution, and prediction is a planned stage.', 'عنوان أصغر على أرضية أثبت. لم نكرر رقم التنبؤ 78% من العام الماضي: فالنموذج الأولي يقيس الآن التوزيع، أما التنبؤ فمرحلة مخططة.'], lang)}
      </p>
      <div className="mb-16"><Table lang={lang} head={SINCE.head} rows={rows} /></div>

      <h3 className="text-3xl font-bold mb-6" dir="auto">{L(['A year of testing taught us four things', 'عام من الاختبار علّمنا أربعة أشياء'], lang)}</h3>
      <div className="grid md:grid-cols-2 gap-4 mb-16">
        {SINCE.lessons.map(([t, d], i) => (
          <Box key={t[0]}><p className="eyebrow text-ink-dim">0{i + 1}</p><p className="font-bold text-xl mb-2" dir="auto">{L(t, lang)}</p><p dir="auto">{L(d, lang)}</p></Box>
        ))}
      </div>

      <p className="eyebrow text-ink-dim">{L(['Humbly and honestly', 'بتواضع وأمانة'], lang)}</p>
      <h3 className="text-3xl font-bold mb-6" dir="auto">{L(['Challenges we are still working through', 'تحديات ما زلنا نعمل عليها'], lang)}</h3>
      <div className="grid md:grid-cols-2 gap-4">
        {SINCE.challenges.map(([t, d]) => (
          <Box key={t[0]}><p className="font-bold text-xl mb-2" dir="auto">{L(t, lang)}</p><p dir="auto">{L(d, lang)}</p></Box>
        ))}
      </div>
    </Section>
  );
}

export function Next({ lang }) {
  return (
    <Section id="next" dark>
      <Head dark lang={lang} e={['What’s next', 'الخطوة التالية']} title={['From first demo to a real pilot', 'من العرض الأول إلى تجربة حقيقية']} />
      <h3 className="text-2xl font-bold mb-4" dir="auto">{L(['Engineering goals', 'الأهداف الهندسية'], lang)}</h3>
      <ul className="border-t-2 rule-paper-strong mb-14">
        {GOALS.map(([g, s]) => (
          <li key={g[0]} className="py-4 border-b rule-paper flex justify-between gap-4 flex-wrap" dir="auto">
            <span>{L(g, lang)}</span>
            {s && <span className="eyebrow mb-0" style={{ color: s === PLANNED ? 'var(--gold)' : 'var(--mint)' }}>{L(s, lang)}</span>}
          </li>
        ))}
      </ul>
      <ol className="grid md:grid-cols-5 gap-4">
        {ROADMAP.map(([when, t, d], i) => (
          <li key={when[0]}><Box dark hot={i === 1} className="h-full">
            <p className={`eyebrow ${i === 1 ? '' : 'text-gold'}`}>{L(when, lang)}</p>
            <p className="font-bold text-lg mb-2" dir="auto">{L(t, lang)}</p>
            <p className={i === 1 ? '' : 'text-paper-dim'} dir="auto">{d}</p>
          </Box></li>
        ))}
      </ol>
    </Section>
  );
}

export function Credits({ lang }) {
  return (
    <div className="mt-6 space-y-1" dir="auto">
      <p>Ashraf Elsayed Ahmed Abdelkhaleq · Mahmoud Mohammed Fawzy Elsayed</p>
      <p>{L(['ISEF Egypt · Systems Software · 25 January Language School', 'آيسف مصر · برمجيات النظم · مدرسة 25 يناير للغات'], lang)}</p>
      <p>{L(['Live demo', 'العرض التجريبي'], lang)}: oushaabdelkhaleq88.github.io/LODESTAR</p>
    </div>
  );
}

export function MapNote({ lang }) {
  return (
    <div role="note" className="mt-6 bg-ink text-paper p-6 lg:p-8">
      <p className="eyebrow text-gold">{L(['Please note', 'تنبيه'], lang)}</p>
      <p className="text-2xl lg:text-3xl font-bold leading-snug max-w-4xl" dir="auto">
        {L(['The map is zoomed out and not to time scale, so the routes look as if they share roads. In the simulation they do not share common roads.', 'الخريطة مصغّرة وغير مرسومة بمقياس زمني، لذلك تبدو الطرق وكأنها تتشارك الشوارع. أما في المحاكاة فلا تتشارك الطرق أي شوارع مشتركة.'], lang)}
      </p>
    </div>
  );
}
