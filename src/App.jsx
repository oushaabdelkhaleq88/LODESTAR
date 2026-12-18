import { useState, useEffect } from 'react';
import GoogleMapLayout from './components/GoogleMapLayout';
import MapView2 from './components/mapview2';
import { MapNote, Kpis, Status, Compare, Test, Results, Progress, Next, Credits } from './Story';

const L = (p, lang) => (lang === 'ar' && p[1] ? p[1] : p[0]);
const BASE = import.meta.env.BASE_URL;
const NAV = {
  results: ['Results', 'النتائج'],
  progress: ['Since last year', 'منذ العام الماضي'],
  next: ['Roadmap', 'خارطة الطريق'],
};

/* Compass-star mark, drawn in SVG so it follows the text color */
function Logo({ className = 'h-9 w-9' }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="4" />
      <path fill="currentColor" d="M50 6 56 42 94 50 56 58 50 94 44 58 6 50 44 42Z M50 50 71 29 62 50 71 71 50 62 29 71 38 50 29 29Z" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  PHOTOS                                                             */
/*  Put your image files in /public/images and fill in the credit      */
/*  for each one (photographer + source + licence).                    */
/* ------------------------------------------------------------------ */
const PHOTOS = {
  hero: {
    src: `${BASE}images/cairo-traffic.jpg`,
    alt: 'Heavy traffic on a Cairo road',
    credit: '',
  },
  impact: {
    src: `${BASE}images/cairo-skyline.jpg`,
    alt: 'Cairo skyline',
    credit: '',
  },
};

/* ------------------------------------------------------------------ */
/*  REFERENCES (all figures on the page come from these)               */
/* ------------------------------------------------------------------ */
const REFS = [
  {
    id: 1,
    text: 'World Bank (2013). Cairo Traffic Congestion Study: Overview.',
    url: 'https://www.worldbank.org/content/dam/Worldbank/document/Cairo-Traffic-Congestion-Study-Overview-Final.pdf',
  },
  {
    id: 2,
    text: 'World Bank (21 August 2012). The new government has its eye on congestion, and the World Bank Group is ready to help tackle it.',
    url: 'https://www.worldbank.org/en/news/feature/2012/08/21/cairo-traffic-much-more-than-nuisance',
  },
  {
    id: 3,
    text: 'World Bank (May 2014). Cairo Traffic Congestion Study: Executive Note.',
    url: 'https://www.worldbank.org/en/country/egypt/publication/cairo-traffic-congestion-study-executive-note',
  },
  {
    id: 4,
    text: 'World Bank (29 August 2023). Electric buses will help Cairo move toward a greener future.',
    url: 'https://www.worldbank.org/en/news/feature/2023/08/29/electric-buses-will-help-cairo-move-toward-a-greener-future',
  },
  { id: 5, text: 'CAPMAS. Official statistics on transportation and urban mobility.' },
  { id: 6, text: 'CEIC Data (2023). Egypt Traffic Congestion Index, Cairo.' },
];

/* ------------------------------------------------------------------ */
/*  COPY                                                               */
/* ------------------------------------------------------------------ */
const T = {
  en: {
    switchLabel: 'العربية',
    nav: { solution: 'Solution', technology: 'Technology', impact: 'Impact' },
    heroTag: 'ISEF Egypt project',
    heroTitle: 'Stop traffic before it starts.',
    heroText:
      'An AI system that prevents traffic jams instead of reacting to them. It spreads drivers across several routes, based on how they are predicted to behave.',
    heroPrimary: 'See the demo',
    heroSecondary: 'Read the numbers',

    numbersTitle: 'Cairo’s traffic, in numbers',
    numbersIntro:
      'Every figure below comes from World Bank studies. Full sources are listed at the bottom of the page.',
    stats: [
      {
        fig: 'Up to 4%',
        text: 'of Egypt’s GDP could be lost to congestion every year, up to EGP 50 billion (USD 8 billion). That is about four times the 1% usually estimated for comparable large cities.',
        refs: [1, 2],
      },
      {
        fig: '19 million+',
        text: 'people live in Greater Cairo, more than one-fifth of Egypt’s population.',
        refs: [3],
      },
      {
        fig: '20–30%',
        text: 'of free-flow speed is how slow vehicles can get on local streets. On main corridors, most speeds sit at 50–60% of free flow.',
        refs: [3],
      },
      {
        fig: '22 million',
        text: 'motorized trips are made in Greater Cairo every day, and around 63% of them are on public transport.',
        refs: [4],
      },
      {
        fig: 'Up to 2 million',
        text: 'people a year get medical treatment for respiratory problems linked to bad air quality in Cairo, at a cost of about 1.4% of Egypt’s GDP.',
        refs: [4],
      },
    ],

    problemTitle: 'Navigation apps react. They don’t prevent.',
    problemText:
      'Today’s navigation apps send everyone down the fastest route at the same moment. By the time they reroute you, the jam has often already formed.',
    reactiveTitle: 'Reactive navigation',
    reactive: [
      'Everyone gets the same “fastest route”',
      'Jams form before anything is done',
      'Rerouting happens too late',
      'No prediction of driver behavior',
    ],
    predictiveTitle: 'Predictive distribution',
    predictive: [
      'Learns each driver’s patterns',
      'Predicts congestion before it happens',
      'Splits traffic across routes (30/30/30/10)',
      'Prevents jams instead of reacting to them',
    ],

    mapTitle: 'See it on the map',
    mapText: 'See how LodeStar’s routing keeps Cairo moving.',

    howTitle: 'How LodeStar works',
    howText: 'Three steps, in order.',
    steps: [
      {
        title: 'Learn behavior',
        text: 'The system learns each driver’s usual trips, destinations and route choices over time.',
      },
      {
        title: 'Predict congestion',
        text: 'It combines patterns from all drivers to forecast where jams will form before they do.',
      },
      {
        title: 'Spread drivers across routes',
        text: 'Drivers are split across several good routes (30/30/30/10) so no single road takes the full load.',
      },
    ],

    impactTitle: 'Built for Egypt, ready for the world',
    impactText:
      'The World Bank estimates that congestion could cost Egypt up to EGP 50 billion a year. LodeStar aims to give that time and money back.',
    impactButton: 'See the demo',

    refsTitle: 'Sources',
    footer: 'LodeStar, an ISEF Egypt project',
  },

  ar: {
    switchLabel: 'English',
    nav: { solution: 'الحل', technology: 'التقنية', impact: 'الأثر' },
    heroTag: 'مشروع آيسف مصر',
    heroTitle: 'أوقف الزحام قبل أن يبدأ.',
    heroText:
      'نظام ذكاء اصطناعي يمنع الاختناقات المرورية بدلًا من الاستجابة لها. يوزّع السائقين على عدة طرق بناءً على توقّع سلوكهم.',
    heroPrimary: 'شاهد العرض التجريبي',
    heroSecondary: 'اطّلع على الأرقام',

    numbersTitle: 'زحام القاهرة بالأرقام',
    numbersIntro:
      'كل الأرقام التالية مأخوذة من دراسات البنك الدولي، والمصادر الكاملة مدرجة أسفل الصفحة.',
    stats: [
      {
        fig: 'حتى 4%',
        text: 'من الناتج المحلي الإجمالي لمصر قد يضيع سنويًا بسبب الزحام، أي ما يصل إلى 50 مليار جنيه (8 مليارات دولار). وهذا يعادل نحو أربعة أضعاف نسبة 1% المقدّرة عادةً للمدن الكبرى المماثلة.',
        refs: [1, 2],
      },
      {
        fig: 'أكثر من 19 مليون',
        text: 'نسمة يعيشون في القاهرة الكبرى، أي أكثر من خُمس سكان مصر.',
        refs: [3],
      },
      {
        fig: '20–30%',
        text: 'من سرعة الطريق الحرة هي أبطأ سرعة قد تصل إليها المركبات في الشوارع المحلية. أما على المحاور الرئيسية فمعظم السرعات بين 50 و60%.',
        refs: [3],
      },
      {
        fig: '22 مليون',
        text: 'رحلة بالمركبات تُنفَّذ في القاهرة الكبرى كل يوم، ونحو 63% منها بوسائل النقل العام.',
        refs: [4],
      },
      {
        fig: 'حتى مليوني',
        text: 'شخص يتلقّون العلاج سنويًا من أمراض تنفسية مرتبطة بتلوث الهواء في القاهرة، بتكلفة تعادل نحو 1.4% من الناتج المحلي الإجمالي.',
        refs: [4],
      },
    ],

    problemTitle: 'تطبيقات الملاحة تتفاعل مع الزحام ولا تمنعه.',
    problemText:
      'تطبيقات الملاحة اليوم ترسل الجميع في نفس اللحظة عبر الطريق الأسرع نفسه. وبحلول الوقت الذي تغيّر فيه مسارك، يكون الزحام قد تكوّن بالفعل في أغلب الأحيان.',
    reactiveTitle: 'الملاحة التفاعلية',
    reactive: [
      'الجميع يحصل على «الطريق الأسرع» نفسه',
      'الزحام يتكوّن قبل أي تدخّل',
      'إعادة التوجيه تأتي متأخرة',
      'لا توقّع لسلوك السائقين',
    ],
    predictiveTitle: 'التوزيع التنبؤي',
    predictive: [
      'يتعلّم أنماط كل سائق',
      'يتوقّع الزحام قبل حدوثه',
      'يوزّع الحركة على عدة طرق (30/30/30/10)',
      'يمنع الاختناقات بدلًا من الاستجابة لها',
    ],

    mapTitle: 'شاهدها على الخريطة',
    mapText: 'شاهد كيف يحافظ توجيه لودستار على انسياب الحركة في القاهرة.',

    howTitle: 'كيف يعمل لودستار',
    howText: 'ثلاث خطوات متتالية.',
    steps: [
      {
        title: 'تعلّم السلوك',
        text: 'يتعلّم النظام رحلات كل سائق المعتادة ووجهاته واختياراته للطرق بمرور الوقت.',
      },
      {
        title: 'توقّع الزحام',
        text: 'يجمع أنماط جميع السائقين ليتوقّع أين ستتكوّن الاختناقات قبل حدوثها.',
      },
      {
        title: 'توزيع السائقين على الطرق',
        text: 'يُوزَّع السائقون على عدة طرق جيدة بنسبة 30/30/30/10 حتى لا يتحمّل طريق واحد الحِمل كله.',
      },
    ],

    impactTitle: 'صُمّم لمصر، وجاهز للعالم',
    impactText:
      'يقدّر البنك الدولي أن الزحام قد يكلّف مصر ما يصل إلى 50 مليار جنيه سنويًا. ويهدف لودستار إلى استعادة هذا الوقت وهذه الأموال.',
    impactButton: 'شاهد العرض التجريبي',

    refsTitle: 'المصادر',
    footer: 'لودستار، مشروع آيسف مصر',
  },
};

/* ------------------------------------------------------------------ */
/*  GLOBAL STYLES (identity palette, no gradients)                     */
/* ------------------------------------------------------------------ */
const CSS = `
:root {
  --ink: #1B2A1F;        /* dark forest */
  --ink-2: #263B2C;      /* raised panels on dark */
  --paper: #DED3D9;      /* mauve-grey */
  --paper-light: #F3EEF1;
  --gold: #E8BF6A;       /* headline numbers, labels on dark */
  --mint: #7EC8A0;       /* LodeStar / built and tested */
  --mint-deep: #4F9A78;
}
@media (prefers-reduced-motion: no-preference) {
  html { scroll-behavior: smooth; }
}
.bg-ink   { background-color: var(--ink); }
.bg-ink-2 { background-color: var(--ink-2); }
.bg-mint  { background-color: var(--mint); color: var(--ink); }
.text-gold { color: var(--gold); }
.eyebrow { font-size: 0.75rem; font-weight: 600; letter-spacing: 0.18em; text-transform: uppercase; margin-bottom: 1rem; }
.lang-ar .eyebrow { text-transform: none; }
.bg-paper { background-color: var(--paper); }
.text-ink   { color: var(--ink); }
.text-paper { color: var(--paper); }
.text-ink-dim   { color: color-mix(in srgb, var(--ink) 75%, transparent); }
.text-paper-dim { color: color-mix(in srgb, var(--paper) 78%, transparent); }
.rule-ink   { border-color: color-mix(in srgb, var(--ink) 30%, transparent); }
.rule-paper { border-color: color-mix(in srgb, var(--paper) 30%, transparent); }
.rule-ink-strong   { border-color: var(--ink); }
.rule-paper-strong { border-color: var(--paper); }
.photo-overlay { background-color: color-mix(in srgb, var(--ink) 82%, transparent); }
.anchor { scroll-margin-top: 72px; }

.btn {
  display: inline-block;
  padding: 0.9rem 1.75rem;
  font-weight: 600;
  border: 2px solid var(--paper);
  cursor: pointer;
  text-decoration: none;
}
.btn-solid   { background-color: var(--paper); color: var(--ink); }
.btn-outline { background-color: transparent; color: var(--paper); }
.btn-solid:hover   { background-color: transparent; color: var(--paper); }
.btn-outline:hover { background-color: var(--paper); color: var(--ink); }

a:focus-visible, button:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: 3px;
}

.lang-en { font-family: 'Stack Sans Notch', system-ui, sans-serif; }
.lang-ar { font-family: 'Lalezar', 'Stack Sans Notch', system-ui, sans-serif; }
/* Lalezar ships one weight only; stop the browser faking bold */
.lang-ar * { font-weight: 400 !important; letter-spacing: 0 !important; }

@keyframes rise {
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: none; }
}
@media (prefers-reduced-motion: no-preference) {
  .rise { animation: rise 0.7s ease-out both; }
}
`;

/* ------------------------------------------------------------------ */
/*  SMALL COMPONENTS                                                   */
/* ------------------------------------------------------------------ */
function Photo({ photo }) {
  return (
    <>
      <div
        role="img"
        aria-label={photo.alt}
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${photo.src})` }}
      />
      <div className="absolute inset-0 photo-overlay" />
      {photo.credit && (
        <span
          className="absolute bottom-3 text-xs text-paper-dim"
          style={{ insetInlineEnd: '1rem' }}
        >
          {photo.credit}
        </span>
      )}
    </>
  );
}

function Cite({ ids }) {
  return (
    <sup className="whitespace-nowrap" style={{ marginInlineStart: '0.35rem' }}>
      {ids.map((id, i) => (
        <span key={id}>
          <a href={`#ref-${id}`} className="underline">
            [{id}]
          </a>
          {i < ids.length - 1 ? ', ' : ''}
        </span>
      ))}
    </sup>
  );
}

/* ------------------------------------------------------------------ */
/*  APP                                                                */
/* ------------------------------------------------------------------ */
export default function App() {
  const [lang, setLang] = useState('en');
  const t = T[lang];
  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  return (
    <div dir={dir} lang={lang} className={`lang-${lang} bg-ink text-paper min-h-screen overflow-x-hidden`}>
      <style>{CSS}</style>

      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-ink border-b rule-paper">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-6 flex-wrap">
          <a href="#top" className="flex items-center gap-3 text-2xl font-bold">
            <Logo />
            {lang === 'ar' ? 'لودستار' : 'LodeStar'}
          </a>
          <div className="flex items-center gap-x-8 gap-y-2 flex-wrap">
            <a href="#solution" className="text-paper-dim hover:text-paper">{t.nav.solution}</a>
            <a href="#technology" className="text-paper-dim hover:text-paper">{t.nav.technology}</a>
            <a href="#results" className="text-paper-dim hover:text-paper">{L(NAV.results, lang)}</a>
            <a href="#progress" className="text-paper-dim hover:text-paper">{L(NAV.progress, lang)}</a>
            <a href="#next" className="text-paper-dim hover:text-paper">{L(NAV.next, lang)}</a>
            <a href="#impact" className="text-paper-dim hover:text-paper">{t.nav.impact}</a>
            <button
              type="button"
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="px-3 py-1 border rule-paper-strong hover:bg-paper hover:text-ink"
              style={{ fontFamily: lang === 'en' ? "'Lalezar', sans-serif" : "'Stack Sans Notch', sans-serif" }}
            >
              {t.switchLabel}
            </button>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <header id="top" className="relative bg-ink">
        <Photo photo={PHOTOS.hero} />
        <div className="relative max-w-7xl mx-auto px-6 py-20 lg:py-28 grid lg:grid-cols-2 gap-14 items-center">
          <div className="rise">
            <Logo className="h-20 w-20 mb-10 mt-4 text-paper" />
            <h1 className="text-5xl lg:text-7xl font-bold mb-6 leading-[1.15]">{t.heroTitle}</h1>
            <p className="text-xl text-paper-dim mb-10 leading-relaxed max-w-xl">{t.heroText}</p>
            <div className="flex gap-4 flex-wrap">
              <a href="#solution" className="btn btn-solid">{t.heroPrimary}</a>
              <a href="#numbers" className="btn btn-outline">{t.heroSecondary}</a>
            </div>
          </div>

          <div className="relative h-[640px] border-2 rule-paper-strong bg-ink">
            <GoogleMapLayout lang={lang} />
          </div>
        </div>
      </header>

      <Kpis lang={lang} />

      {/* Real numbers */}
      <section id="numbers" className="anchor bg-paper text-ink py-20 px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-4xl lg:text-5xl font-bold mb-4 max-w-2xl leading-tight">{t.numbersTitle}</h2>
          <p className="text-xl text-ink-dim max-w-2xl mb-12 leading-relaxed">{t.numbersIntro}</p>

          <ul className="border-t-2 rule-ink-strong">
            {t.stats.map((s) => (
              <li
                key={s.fig}
                className="grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 md:gap-10 py-8 border-b rule-ink items-baseline"
              >
                <div className="text-4xl lg:text-5xl font-bold">{s.fig}</div>
                <p className="text-lg leading-relaxed max-w-prose">
                  {s.text}
                  <Cite ids={s.refs} />
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Problem */}
      <section className="py-20 px-6 bg-ink text-paper">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl lg:text-5xl font-bold mb-5 max-w-3xl leading-tight">{t.problemTitle}</h2>
          <p className="text-xl text-paper-dim max-w-3xl mb-14 leading-relaxed">{t.problemText}</p>

          <div className="grid md:grid-cols-2 gap-12 md:gap-16">
            <div className="border-t-2 rule-paper pt-6">
              <h3 className="text-2xl font-bold mb-4 text-paper-dim">{t.reactiveTitle}</h3>
              <ul>
                {t.reactive.map((item) => (
                  <li key={item} className="py-3 border-b rule-paper text-paper-dim">{item}</li>
                ))}
              </ul>
            </div>
            <div className="bg-mint p-6">
              <h3 className="text-2xl font-bold mb-4">{t.predictiveTitle}</h3>
              <ul>
                {t.predictive.map((item) => (
                  <li key={item} className="py-3 border-b rule-ink">{item}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <Compare lang={lang} />

      {/* Map */}
      <section id="solution" className="anchor bg-paper text-ink py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl lg:text-5xl font-bold mb-4 leading-tight">{t.mapTitle}</h2>
          <p className="text-xl text-ink-dim max-w-3xl mb-10 leading-relaxed">{t.mapText}</p>
          <div className="h-[680px] border-2 rule-ink-strong bg-ink">
            <MapView2 lang={lang} />
          </div>
          <MapNote lang={lang} />
        </div>
      </section>

      {/* How it works (a real sequence, so numbered) */}
      <section id="technology" className="anchor py-20 px-6 bg-ink text-paper">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-4xl lg:text-5xl font-bold mb-4 leading-tight">{t.howTitle}</h2>
          <p className="text-xl text-paper-dim mb-12">{t.howText}</p>

          <ol className="border-t-2 rule-paper-strong">
            {t.steps.map((step, i) => (
              <li
                key={step.title}
                className="grid md:grid-cols-[4rem_minmax(0,2fr)_minmax(0,3fr)] gap-3 md:gap-8 py-8 border-b rule-paper items-baseline"
              >
                <span className="text-4xl font-bold text-gold">{i + 1}</span>
                <div>
                  <Status i={i} lang={lang} />
                  <h3 className="text-2xl font-bold">{step.title}</h3>
                </div>
                <p className="text-lg text-paper-dim leading-relaxed max-w-prose">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <Test lang={lang} />
      <Results lang={lang} />
      <Progress lang={lang} />
      <Next lang={lang} />

      {/* Impact */}
      <section id="impact" className="anchor relative">
        <Photo photo={PHOTOS.impact} />
        <div className="relative max-w-4xl mx-auto px-6 py-28">
          <h2 className="text-4xl lg:text-6xl font-bold mb-6 leading-[1.15]">{t.impactTitle}</h2>
          <p className="text-xl text-paper-dim mb-10 leading-relaxed max-w-2xl">
            {t.impactText}
            <Cite ids={[1]} />
          </p>
          <a href="#solution" className="btn btn-solid">{t.impactButton}</a>
        </div>
      </section>

      {/* Sources */}
      <section className="bg-paper text-ink py-14 px-6">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold mb-5">{t.refsTitle}</h2>
          <ol className="space-y-3">
            {REFS.map((r) => (
              <li key={r.id} id={`ref-${r.id}`} className="anchor flex gap-3 leading-relaxed" dir="auto">
                <span>[{r.id}]</span>
                <span>
                  {r.text}{' '}
                  {r.url && (
                    <a href={r.url} target="_blank" rel="noopener noreferrer" className="underline break-all">
                      {r.url}
                    </a>
                  )}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-10 px-6 bg-ink text-paper-dim border-t rule-paper">
        <div className="max-w-7xl mx-auto">
          <p>{t.footer}</p>
          <Credits lang={lang} />
        </div>
      </footer>
    </div>
  );
}