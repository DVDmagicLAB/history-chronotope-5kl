import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Award,
  Search,
  CheckCircle2,
  XCircle,
  BookMarked,
  FileText,
  GraduationCap,
  ShieldAlert,
  Compass,
  Clock,
  Layers,
} from 'lucide-react';
import {
  ArchivalIllustration,
  AuxiliarySciencesExplorer,
  CulturalLayerDiagram,
  ChronologyVisualDiagram,
} from './TheoryInteractiveDiagrams';

interface SemesterTheoryStepProps {
  studentName: string;
  className: string;
  alreadySubmitted?: boolean;
  onBackToProfile: () => void;
  onStartExam: () => void;
}

type StudioTab = 'lessons' | 'glossary' | 'cheatsheet';

interface MiniQuestion {
  id: string;
  prompt: string;
  options: { id: string; label: string }[];
  correctId: string;
  explanation: string;
}

interface LessonMeta {
  id: string;
  num: string;
  section: string;
  paragraph: string;
  title: string;
  subtitle: string;
  questions: MiniQuestion[];
}

interface GlossaryTerm {
  term: string;
  section: 'part1' | 'part2';
  paragraph: string;
  definition: string;
  example: string;
}

const BASE = import.meta.env.BASE_URL || '/';
const IMG_SOURCES = `${BASE}src/assets/images/theory_historical_sources_1796920269891.jpg`;
const IMG_ARCHAEOLOGY = `${BASE}src/assets/images/theory_trypillian_archaeology_1796920269992.jpg`;
const IMG_TIME = `${BASE}src/assets/images/theory_historical_time_1796920271658.jpg`;
const IMG_CARTOGRAPHY = `${BASE}src/assets/images/theory_ukraine_cartography_1796920271102.jpg`;

const LESSONS: LessonMeta[] = [
  {
    id: 'l1',
    num: '01',
    section: 'Розділ І',
    paragraph: '§ 3',
    title: 'Історичні джерела та їх види',
    subtitle: 'Як історики дізнаються про минуле з речей, текстів, пісень і фотографій',
    questions: [
      {
        id: 'l1q1',
        prompt: 'До якого виду історичних джерел належить народна дума «В Цареграді на риночку»?',
        options: [
          { id: 'a', label: 'Речове джерело' },
          { id: 'b', label: 'Усне джерело' },
          { id: 'c', label: 'Візуальне джерело' },
        ],
        correctId: 'b',
        explanation: 'Народні думи, пісні, легенди й спогади передавалися з покоління в покоління усно, тому це усне історичне джерело.',
      },
      {
        id: 'l1q2',
        prompt: 'Акт проголошення незалежності України та давній літопис — це...',
        options: [
          { id: 'a', label: 'Писемні джерела' },
          { id: 'b', label: 'Речові джерела' },
          { id: 'c', label: 'Усні джерела' },
        ],
        correctId: 'a',
        explanation: 'Усі тексти (документи, закони, літописи, щоденники, листи) належать до писемних історичних джерел.',
      },
    ],
  },
  {
    id: 'l2',
    num: '02',
    section: 'Розділ І',
    paragraph: '§ 4',
    title: 'Науки-помічниці історії',
    subtitle: 'Нумізматика, геральдика, сфрагістика, боністика та хронологія',
    questions: [
      {
        id: 'l2q1',
        prompt: 'Яка спеціальна історична наука досліджує стародавні печатки та їх відбитки?',
        options: [
          { id: 'a', label: 'Нумізматика' },
          { id: 'b', label: 'Геральдика' },
          { id: 'c', label: 'Сфрагістика' },
        ],
        correctId: 'c',
        explanation: 'Сфрагістика вивчає печатки, якими скріплювали грамоти й угоди. Монети вивчає нумізматика, а герби — геральдика.',
      },
      {
        id: 'l2q2',
        prompt: 'Чим відрізняється боністика від нумізматики?',
        options: [
          { id: 'a', label: 'Боністика вивчає паперові гроші, а нумізматика — металеві монети' },
          { id: 'b', label: 'Боністика вивчає герби, а нумізматика — календарі' },
          { id: 'c', label: 'Це дві назви однієї й тієї самої науки' },
        ],
        correctId: 'a',
        explanation: 'Нумізматика працює з монетами та медалями з металу, тоді як боністика досліджує паперові грошові знаки.',
      },
    ],
  },
  {
    id: 'l3',
    num: '03',
    section: 'Розділ І',
    paragraph: '§ 2, 5, 6',
    title: 'Археологія, культурний шар і фейки',
    subtitle: 'Трипільська культура, стратиграфія розкопу та критична перевірка новин',
    questions: [
      {
        id: 'l3q1',
        prompt: 'Чому «чорна археологія» завдає непоправної шкоди історичній науці?',
        options: [
          { id: 'a', label: 'Тому що археологам не вистачає лопат' },
          { id: 'b', label: 'Руйнує культурний шар і знищує можливість точно датувати знахідку' },
          { id: 'c', label: 'Речі псуються лише на сонячному світлі' },
        ],
        correctId: 'b',
        explanation: 'Без фіксації глибини й сусідніх предметів у культурному шарі знахідка втрачає історичний контекст і точне датування.',
      },
      {
        id: 'l3q2',
        prompt: 'Що одразу викриває новину «Знайдено друковану газету трипільців!» як фейк?',
        options: [
          { id: 'a', label: 'Трипільці не мали писемності та друкарства — це анахронізм' },
          { id: 'b', label: 'Трипільці жили лише на території сучасної Франції' },
          { id: 'c', label: 'Газети не можна зберігати в музеях' },
        ],
        correctId: 'a',
        explanation: 'Трипільська культура існувала у 3900–2700 рр. до н.е., коли ані писемності на цих землях, ані книгодрукування ще не було.',
      },
    ],
  },
  {
    id: 'l4',
    num: '04',
    section: 'Розділ ІІ',
    paragraph: '§ 8–11',
    title: 'Історичний час, століття та межа ер',
    subtitle: 'Зворотний відлік до н.е., правило століть і «пастка нульового року»',
    questions: [
      {
        id: 'l4q1',
        prompt: 'До якого століття та половини належить 1700 рік н.е.?',
        options: [
          { id: 'a', label: 'XVIII ст., перша половина' },
          { id: 'b', label: 'XVII ст., друга половина' },
          { id: 'c', label: 'XVI ст., друга половина' },
        ],
        correctId: 'b',
        explanation: 'Століття триває з ..01 по ..00 рік: XVII століття охоплює 1601–1700 рр., тож 1700 рік є його завершальним роком (друга половина).',
      },
      {
        id: 'l4q2',
        prompt: 'Скільки років минуло від 100 р. до н.е. до 100 р. н.е.?',
        options: [
          { id: 'a', label: '200 років' },
          { id: 'b', label: '199 років' },
          { id: 'c', label: '201 рік' },
        ],
        correctId: 'b',
        explanation: 'Між 1 р. до н.е. та 1 р. н.е. немає нульового року! Застосовуємо формулу: 100 + 100 − 1 = 199 років.',
      },
    ],
  },
  {
    id: 'l5',
    num: '05',
    section: 'Розділ ІІ',
    paragraph: '§ 12–13',
    title: 'Картографічні пам’ятки України',
    subtitle: 'Межиріцька карта, Генеральна карта Г. де Боплана та робота з контурною картою',
    questions: [
      {
        id: 'l5q1',
        prompt: 'На чому вирізьблено найдавнішу карту на теренах України (Межиріч, Черкащина)?',
        options: [
          { id: 'a', label: 'На уламку бивня мамонта' },
          { id: 'b', label: 'На березовій корі' },
          { id: 'c', label: 'На мідній пластині' },
        ],
        correctId: 'a',
        explanation: 'Межиріцька карта вирізьблена на уламку бивня мамонта понад 14 тисяч років тому й показує річку, житла та місцевість.',
      },
      {
        id: 'l5q2',
        prompt: 'Як правильно підписувати об’єкти на контурній карті?',
        options: [
          { id: 'a', label: 'Яскравими маркерами будь-яким почерком без легенди' },
          { id: 'b', label: 'Друкованими літерами, зафарбовуючи кольоровими олівцями блідим тоном, та оформити легенду' },
          { id: 'c', label: 'Перекреслювати назви річок навскіс через увесь аркуш' },
        ],
        correctId: 'b',
        explanation: 'Культура картографа вимагає охайності: робота з атласом, блідий тон кольорових олівців, друковані літери й обов’язкова легенда.',
      },
    ],
  },
];

const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    term: 'Історичне джерело',
    section: 'part1',
    paragraph: '§ 3',
    definition: 'Усе створене людьми в минулому, що зберегло інформацію про їхнє життя, побут, думки й події.',
    example: 'Літопис, монета, фотографія 1914 р., народна дума, трипільський горщик.',
  },
  {
    term: 'Речові джерела',
    section: 'part1',
    paragraph: '§ 3',
    definition: 'Матеріальні предмети минулого: знаряддя праці, посуд, одяг, прикраси, житла, монети.',
    example: 'Розписний глиняний посуд трипільської культури.',
  },
  {
    term: 'Писемні джерела',
    section: 'part1',
    paragraph: '§ 3',
    definition: 'Історичні свідчення, зафіксовані за допомогою письма на пергаменті, папері, камені чи бересті.',
    example: 'Літописи, грамоти, закони, щоденники, Акт проголошення незалежності.',
  },
  {
    term: 'Усні джерела',
    section: 'part1',
    paragraph: '§ 3',
    definition: 'Перекази, легенди, думи, пісні, прислів’я та спогади очевидців, що передаються з вуст в уста.',
    example: 'Народна дума «В Цареграді на риночку», родинні спогади.',
  },
  {
    term: 'Візуальні джерела',
    section: 'part1',
    paragraph: '§ 3',
    definition: 'Зображальні свідчення епохи: картини, гравюри, фотографії, кінохроніка, плакати.',
    example: 'Старовинна світлина українських вишивальниць 1914 року.',
  },
  {
    term: 'Нумізматика',
    section: 'part1',
    paragraph: '§ 4',
    definition: 'Допоміжна історична наука, що вивчає давні монети, металеві гроші та медалі.',
    example: 'Дослідження срібників князя Володимира Великого.',
  },
  {
    term: 'Геральдика',
    section: 'part1',
    paragraph: '§ 4',
    definition: 'Наука про герби держав, міст, земель та родів, правила їх створення і тлумачення.',
    example: 'Вивчення походження Тризуба та гербів українських міст.',
  },
  {
    term: 'Сфрагістика',
    section: 'part1',
    paragraph: '§ 4',
    definition: 'Наука, що досліджує стародавні печатки, штемпелі та їхні відбитки на документах.',
    example: 'Князівські свинцеві печатки доби Русі-України.',
  },
  {
    term: 'Боністика',
    section: 'part1',
    paragraph: '§ 4',
    definition: 'Допоміжна дисципліна, яка вивчає паперові грошові знаки (банкноти, бони).',
    example: 'Дослідження українських гривень 1918 року.',
  },
  {
    term: 'Культурний шар',
    section: 'part1',
    paragraph: '§ 5',
    definition: 'Шари землі на місці давніх поселень із рештками матеріальної культури людини. Глибший шар є давнішим.',
    example: 'Горизонти поселення біля с. Трипілля, досліджені В. Хвойкою.',
  },
  {
    term: 'Трипільська культура',
    section: 'part1',
    paragraph: '§ 5',
    definition: 'Давня землеробська культура на землях України (3900–2700 рр. до н.е.), відома розписним посудом. Писемності не мала.',
    example: 'Відкрита українським археологом Вікентієм Хвойкою наприкінці ХІХ ст.',
  },
  {
    term: 'Фейк та анахронізм',
    section: 'part1',
    paragraph: '§ 2, 6',
    definition: 'Фейк — навмисна неправдива новина. Анахронізм — помилкове перенесення явища в іншу епоху, коли його ще не існувало.',
    example: 'Згадка про «друковані газети» або «телефони» у добі трипільців.',
  },
  {
    term: 'Григоріанський календар',
    section: 'part2',
    paragraph: '§ 8–10',
    definition: 'Сучасний міжнародний календар, запроваджений Папою Римським Григорієм XIII у 1582 році.',
    example: 'Використовується для сучасного літочислення в Україні та світі.',
  },
  {
    term: 'Ера та «пастка нульового року»',
    section: 'part2',
    paragraph: '§ 9–11',
    definition: 'Відлік часу поділяється на до н.е. (зворотний відлік) і н.е. Нульового року немає, тому відстань через межу ер = (до н.е.) + (н.е.) − 1.',
    example: 'Від 484 р. до н.е. до 2026 р. н.е. минуло 484 + 2026 − 1 = 2509 років.',
  },
  {
    term: 'Межиріцька карта',
    section: 'part2',
    paragraph: '§ 12',
    definition: 'Найдавніша відома карта на території України — план місцевості, вирізьблений на бивні мамонта понад 14 тис. років тому.',
    example: 'Знайдена археологами біля с. Межиріч на Черкащині.',
  },
  {
    term: 'Легенда карти',
    section: 'part2',
    paragraph: '§ 12–13',
    definition: 'Перелік умовних позначень, кольорів і значків із поясненням, що допомагає «прочитати» історичну карту.',
    example: 'Позначення кордонів держав, стрілок походів, місць битв і столиць.',
  },
];

export const SemesterTheoryStep: React.FC<SemesterTheoryStepProps> = ({
  studentName,
  className,
  alreadySubmitted = false,
  onBackToProfile,
  onStartExam,
}) => {
  const [studioTab, setStudioTab] = useState<StudioTab>('lessons');
  const [activeLessonIdx, setActiveLessonIdx] = useState<number>(0);
  const [miniAnswers, setMiniAnswers] = useState<Record<string, string>>({});
  const [glossaryQuery, setGlossaryQuery] = useState<string>('');
  const [glossaryFilter, setGlossaryFilter] = useState<'all' | 'part1' | 'part2'>('all');

  const activeLesson = LESSONS[activeLessonIdx];

  const isLessonCompleted = (lesson: LessonMeta) =>
    lesson.questions.every((q) => miniAnswers[q.id] === q.correctId);

  const completedLessonsCount = LESSONS.filter(isLessonCompleted).length;
  const totalMiniQuestions = LESSONS.reduce((acc, l) => acc + l.questions.length, 0);
  const correctMiniCount = LESSONS.reduce(
    (acc, l) => acc + l.questions.filter((q) => miniAnswers[q.id] === q.correctId).length,
    0
  );

  const filteredGlossary = GLOSSARY_TERMS.filter((item) => {
    if (glossaryFilter !== 'all' && item.section !== glossaryFilter) return false;
    if (!glossaryQuery.trim()) return true;
    const q = glossaryQuery.toLowerCase();
    return (
      item.term.toLowerCase().includes(q) ||
      item.definition.toLowerCase().includes(q) ||
      item.example.toLowerCase().includes(q)
    );
  });

  const handleSelectMiniOption = (qId: string, optId: string) => {
    setMiniAnswers((prev) => ({ ...prev, [qId]: optId }));
  };

  const renderLessonVisualAndBody = (lessonId: string) => {
    switch (lessonId) {
      case 'l1':
        return (
          <div className="space-y-6">
            <ArchivalIllustration
              src={IMG_SOURCES}
              alt="Речові, писемні та візуальні історичні джерела: трипільська кераміка, літописний сувій із восковою печаткою та монетами, світлина 1914 року"
              figureNumber="Іл. 1."
              caption="Чотири типи свідчень минулого: розписний посуд (речове), літопис і печатка (писемне / сфрагістика), монети (нумізматика) та світлина 1914 р. (візуальне)."
            />
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {[
                {
                  title: 'Речові джерела',
                  tone: 'border-amber-200 dark:border-[#E0A83B]/40 bg-amber-50/70 dark:bg-[#E0A83B]/10',
                  accent: 'text-amber-800 dark:text-[#E0A83B]',
                  text: 'Знаряддя праці, прикраси, монети, зброя, розписний глиняний посуд трипільців.',
                },
                {
                  title: 'Писемні джерела',
                  tone: 'border-indigo-200 dark:border-indigo-500/40 bg-indigo-50/70 dark:bg-indigo-950/30',
                  accent: 'text-[#4338CA] dark:text-indigo-300',
                  text: 'Літописи, грамоти, закони, листи, щоденники, Акт проголошення незалежності.',
                },
                {
                  title: 'Усні джерела',
                  tone: 'border-emerald-200 dark:border-emerald-600/40 bg-emerald-50/70 dark:bg-emerald-950/30',
                  accent: 'text-emerald-800 dark:text-emerald-300',
                  text: 'Народні думи (напр., «В Цареграді на риночку»), пісні, легенди, родинні спогади.',
                },
                {
                  title: 'Візуальні (фото/кіно)',
                  tone: 'border-sky-200 dark:border-sky-500/40 bg-sky-50/70 dark:bg-sky-950/30',
                  accent: 'text-sky-800 dark:text-sky-300',
                  text: 'Старовинні світлини (напр., вишивальниць 1914 р.), картини, гравюри, кінохроніка.',
                },
              ].map((card) => (
                <div key={card.title} className={`rounded-xl border p-4 ${card.tone}`}>
                  <h4 className={`font-display text-base font-semibold ${card.accent}`}>{card.title}</h4>
                  <p className="mt-1.5 text-[15px] text-slate-700 dark:text-[#E5E7EB] leading-relaxed">
                    {card.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        );

      case 'l2':
        return (
          <div className="space-y-5">
            <p className="text-base text-slate-700 dark:text-[#E5E7EB] leading-relaxed max-w-[70ch]">
              Щоб точно «розшифрувати» знахідку, історику допомагають спеціальні (допоміжні) історичні дисципліни. Натискай на кожну науку нижче, щоб запам’ятати її предмет і підказку до тесту:
            </p>
            <AuxiliarySciencesExplorer />
            <div className="rounded-xl border border-indigo-200 dark:border-[#E0A83B]/40 bg-[#EEF2FF]/70 dark:bg-[#E0A83B]/10 p-4 text-[15px] text-slate-800 dark:text-[#F3F4F6] leading-relaxed">
              <strong className="text-[#4338CA] dark:text-[#E0A83B]">Головна пастка тесту:</strong> не плутай{' '}
              <strong>нумізматику</strong> (металеві монети) з <strong>боністикою</strong> (паперові гроші) та{' '}
              <strong>сфрагістикою</strong> (печатки).
            </div>
          </div>
        );

      case 'l3':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-6">
                <ArchivalIllustration
                  src={IMG_ARCHAEOLOGY}
                  alt="Реконструйована розписна трипільська амфора зі спіральним орнаментом поруч з археологічним пензлем і штангенциркулем"
                  figureNumber="Іл. 2."
                  caption="Трипільський розписний глиняний посуд (3900–2700 рр. до н.е.) та інструменти археолога."
                  aspectClass="aspect-[4/3]"
                />
              </div>
              <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
                <div className="rounded-xl border border-slate-200 dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#1C232D] p-4.5 space-y-3 text-[15.5px] text-slate-700 dark:text-[#E5E7EB] leading-relaxed">
                  <p>
                    Наприкінці ХІХ ст. археолог <strong className="text-slate-950 dark:text-[#F3F4F6]">Вікентій Хвойка</strong> відкрив поселення трипільської культури біля с. Трипілля на Київщині. Трипільці майстерно розписували посуд, але <strong className="text-slate-950 dark:text-[#F3F4F6]">не мали писемності й друкарства</strong>.
                  </p>
                  <p>
                    <strong className="text-slate-950 dark:text-[#F3F4F6]">Родинна історія</strong> (світлини, листи, спогади) є важливою частиною історії України, але усні спогади завжди потрібно зіставляти з іншими джерелами.
                  </p>
                </div>

                <div className="rounded-xl border border-amber-200 dark:border-amber-700/60 bg-amber-50/70 dark:bg-amber-950/25 p-4.5">
                  <div className="flex items-center gap-2 font-display text-sm font-semibold text-amber-900 dark:text-[#E0A83B]">
                    <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Детектор фейку: 4 червоні прапорці (§ 2, 6)</span>
                  </div>
                  <ul className="mt-2.5 space-y-1.5 text-[14.5px] text-slate-700 dark:text-[#E5E7EB] leading-relaxed">
                    <li>• Крикливі заголовки: «Сенсація!», «Вчені приховують правду!».</li>
                    <li>• Історичний анахронізм (річ з іншої епохи, як-от «газети трипільців»).</li>
                    <li>• Відсутність посилань на музей, науковців або надійні джерела.</li>
                    <li>• Вигадка про «таємничо зниклий оригінал», який ніхто не може перевірити.</li>
                  </ul>
                </div>
              </div>
            </div>

            <CulturalLayerDiagram />
          </div>
        );

      case 'l4':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 items-stretch">
              <div className="lg:col-span-5">
                <ArchivalIllustration
                  src={IMG_TIME}
                  alt="Старовинна латунна армілярна сфера, кишеньковий сонячний годинник і пергаментний календарний сувій"
                  figureNumber="Іл. 3."
                  caption="Астрономічні інструменти вимірювання часу та реформа григоріанського календаря 1582 р."
                  aspectClass="aspect-[4/3]"
                />
              </div>
              <div className="lg:col-span-7 flex flex-col justify-between space-y-3.5">
                <div className="rounded-xl border border-slate-200 dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#1C232D] p-4.5 space-y-2.5 text-[15px] text-slate-700 dark:text-[#E5E7EB] leading-relaxed">
                  <p>
                    <strong className="text-slate-950 dark:text-[#F3F4F6]">Григоріанський календар</strong> запроваджений Папою Григорієм XIII у <span className="font-mono font-bold text-[#4338CA] dark:text-[#E0A83B]">1582 році</span> — основа сучасного міжнародного літочислення.
                  </p>
                  <p>
                    <strong className="text-slate-950 dark:text-[#F3F4F6]">Зворотний відлік до н.е.:</strong> що більше число року до н.е., то раніше відбулася подія (<span className="font-mono">753 р. до н.е.</span> було раніше, ніж <span className="font-mono">484 р. до н.е.</span>).
                  </p>
                  <p>
                    <strong className="text-slate-950 dark:text-[#F3F4F6]">Правило століть:</strong> століття триває з <span className="font-mono">..01</span> по <span className="font-mono">..00</span> рік. Роки <span className="font-mono">01–50</span> — перша половина, <span className="font-mono">51–00</span> — друга половина. Тому <span className="font-mono font-semibold">1700 р.</span> — це ще <strong className="text-slate-950 dark:text-[#F3F4F6]">XVII ст., II половина</strong>!
                  </p>
                </div>
                <div className="rounded-xl border border-indigo-200 dark:border-[#E0A83B]/40 bg-[#EEF2FF]/70 dark:bg-[#E0A83B]/10 p-4 text-[14.5px] text-slate-800 dark:text-[#F3F4F6] leading-relaxed">
                  <strong className="text-[#4338CA] dark:text-[#E0A83B]">Запам’ятай ланцюжок:</strong>{' '}
                  <span className="font-mono font-semibold">753 до н.е.</span> (Рим) →{' '}
                  <span className="font-mono font-semibold">бл. 150 н.е.</span> (Птолемей) →{' '}
                  <span className="font-mono font-semibold">476 н.е.</span> (падіння ЗРІ) →{' '}
                  <span className="font-mono font-semibold">1651</span> («Опис України» Боплана).
                </div>
              </div>
            </div>

            <ChronologyVisualDiagram />
          </div>
        );

      case 'l5':
      default:
        return (
          <div className="space-y-6">
            <ArchivalIllustration
              src={IMG_CARTOGRAPHY}
              alt="Різьблений бивень мамонта із геометричним планом місцевості (Межиріч) поруч із гравюрою Генеральної карти України XVII ст. Г. де Боплана"
              figureNumber="Іл. 4."
              caption="Від Межиріцької карти на бивні мамонта до «Генеральної карти України» Гійома де Боплана (XVII ст.)."
            />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div className="rounded-xl border border-amber-200 dark:border-[#E0A83B]/40 bg-amber-50/70 dark:bg-[#1C232D] p-4.5">
                <p className="font-mono text-xs font-semibold text-amber-800 dark:text-[#E0A83B]">Понад 14 тис. років тому</p>
                <h4 className="mt-1.5 font-display text-base font-semibold text-slate-950 dark:text-[#F3F4F6]">
                  Межиріцька карта (Черкащина)
                </h4>
                <p className="mt-1.5 text-[14.5px] text-slate-700 dark:text-[#E5E7EB] leading-relaxed">
                  Найдавніша карта на теренах України — схематичне зображення місцевості, вирізьблене на уламку бивня мамонта.
                </p>
              </div>
              <div className="rounded-xl border border-indigo-200 dark:border-indigo-500/40 bg-indigo-50/70 dark:bg-[#1C232D] p-4.5">
                <p className="font-mono text-xs font-semibold text-[#4338CA] dark:text-indigo-300">XVII ст. · 1651 р.</p>
                <h4 className="mt-1.5 font-display text-base font-semibold text-slate-950 dark:text-[#F3F4F6]">
                  «Генеральна карта України» Г. де Боплана
                </h4>
                <p className="mt-1.5 text-[14.5px] text-slate-700 dark:text-[#E5E7EB] leading-relaxed">
                  Перша детальна карта українських земель: 993 населені пункти, 160 річок, південна орієнтація аркуша.
                </p>
              </div>
              <div className="rounded-xl border border-emerald-200 dark:border-teal-500/40 bg-emerald-50/70 dark:bg-[#1C232D] p-4.5">
                <p className="font-mono text-xs font-semibold text-emerald-700 dark:text-teal-300">Практичні правила · § 13</p>
                <h4 className="mt-1.5 font-display text-base font-semibold text-slate-950 dark:text-[#F3F4F6]">
                  Легенда й контурна карта
                </h4>
                <p className="mt-1.5 text-[14.5px] text-slate-700 dark:text-[#E5E7EB] leading-relaxed">
                  Легенда пояснює умовні позначення. На контурній карті працюють з атласом, блідим тоном олівців і друкованими літерами.
                </p>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Studio Header */}
      <section className="rounded-2xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-6 sm:p-7 shadow-sm dark:shadow-none">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-[#2B3440] pb-5">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold text-[#4338CA] dark:text-[#E0A83B]">
              {alreadySubmitted ? 'Повторення матеріалу' : 'Крок 2 із 3'} · {studentName} · {className}
            </p>
            <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold text-slate-950 dark:text-[#F3F4F6]">
              Інтерактивна студія теорії за І семестр (§ 1–14)
            </h1>
            <p className="mt-2 text-base text-slate-600 dark:text-[#B4BCC8] leading-relaxed">
              Пройди 5 коротких інтерактивних уроків із міні-перевірками, зазирни у словник термінів або переглянь компактну шпаргалку перед початком діагностичної роботи.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#1C232D] px-4 py-3 text-right shrink-0">
            <div className="font-mono text-xs text-slate-500 dark:text-[#9CA3AF]">Тренувальний прогрес</div>
            <div className="mt-0.5 font-mono text-lg font-bold text-[#4338CA] dark:text-[#E0A83B] tabular-nums">
              {completedLessonsCount} / {LESSONS.length} уроків
            </div>
            <div className="font-mono text-[11px] text-emerald-700 dark:text-emerald-400 tabular-nums">
              Міні-тести: {correctMiniCount} / {totalMiniQuestions}
            </div>
          </div>
        </div>

        {/* Studio Mode Tabs + Primary CTA */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-1 rounded-xl bg-slate-100 dark:bg-[#0E1116] p-1 border border-slate-200/70 dark:border-[#2B3440]">
            {(
              [
                { id: 'lessons', label: 'Інтерактивні уроки (5)', icon: GraduationCap },
                { id: 'glossary', label: `Словник термінів (${GLOSSARY_TERMS.length})`, icon: BookMarked },
                { id: 'cheatsheet', label: 'Шпаргалка перед роботою', icon: FileText },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = studioTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStudioTab(tab.id)}
                  className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-white dark:bg-[#1C232D] text-[#4338CA] dark:text-[#E0A83B] shadow-xs'
                      : 'text-slate-600 dark:text-[#9CA3AF] hover:text-slate-900 dark:hover:text-[#F3F4F6]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onStartExam}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#4338CA] dark:bg-[#E0A83B] px-4 py-2 text-xs sm:text-sm font-semibold text-white dark:text-[#0E1116] transition-colors hover:bg-[#3730A3] dark:hover:bg-[#F0B94E] whitespace-nowrap shadow-sm"
          >
            {alreadySubmitted ? (
              <>
                <Award className="h-4 w-4" aria-hidden="true" />
                <span>Повернутися до результату</span>
              </>
            ) : (
              <>
                <span>Перейти до діагностичної роботи</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </section>

      {/* ==================== TAB 1: 5 INTERACTIVE LESSONS ==================== */}
      {studioTab === 'lessons' && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
          {/* Left Lesson Rail */}
          <aside className="lg:col-span-4 rounded-2xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-4 space-y-2 shadow-sm dark:shadow-none">
            <div className="px-2 pb-2 border-b border-slate-100 dark:border-[#2B3440]">
              <p className="text-xs font-semibold text-slate-500 dark:text-[#9CA3AF]">
                Маршрут повторення (5 міні-уроків)
              </p>
            </div>
            {LESSONS.map((lesson, idx) => {
              const active = idx === activeLessonIdx;
              const completed = isLessonCompleted(lesson);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => setActiveLessonIdx(idx)}
                  className={`flex w-full items-start gap-3 rounded-xl border p-3.5 text-left transition-all ${
                    active
                      ? 'border-[#4338CA] dark:border-[#E0A83B] bg-[#EEF2FF]/70 dark:bg-[#E0A83B]/10'
                      : 'border-transparent hover:border-slate-200 dark:hover:border-[#2B3440] hover:bg-slate-50 dark:hover:bg-[#1C232D]/70'
                  }`}
                >
                  <span
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold tabular-nums ${
                      completed
                        ? 'bg-emerald-600 text-white dark:bg-emerald-500 dark:text-[#0E1116]'
                        : active
                          ? 'bg-[#4338CA] text-white dark:bg-[#E0A83B] dark:text-[#0E1116]'
                          : 'bg-slate-100 dark:bg-[#1C232D] text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {completed ? <CheckCircle2 className="h-4 w-4" /> : lesson.num}
                  </span>
                  <div className="min-w-0">
                    <div className="font-mono text-[11px] text-slate-500 dark:text-[#9CA3AF]">
                      {lesson.section} · {lesson.paragraph}
                    </div>
                    <div
                      className={`text-sm font-semibold leading-snug ${
                        active
                          ? 'text-[#4338CA] dark:text-[#E0A83B]'
                          : 'text-slate-900 dark:text-[#F3F4F6]'
                      }`}
                    >
                      {lesson.title}
                    </div>
                  </div>
                </button>
              );
            })}
          </aside>

          {/* Right Active Lesson Stage */}
          <article className="lg:col-span-8 rounded-2xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-6 sm:p-7 space-y-6 shadow-sm dark:shadow-none">
            <div className="border-b border-slate-200 dark:border-[#2B3440] pb-4">
              <p className="font-mono text-xs font-semibold text-[#4338CA] dark:text-[#E0A83B]">
                Урок {activeLesson.num} із 05 · {activeLesson.section} ({activeLesson.paragraph})
              </p>
              <h2 className="mt-1 text-xl sm:text-2xl font-semibold text-slate-950 dark:text-[#F3F4F6]">
                {activeLesson.title}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-[#9CA3AF]">{activeLesson.subtitle}</p>
            </div>

            {renderLessonVisualAndBody(activeLesson.id)}

            {/* Mini-Check Section */}
            <div className="rounded-xl border border-indigo-200/80 dark:border-[#E0A83B]/35 bg-[#F6F7FB] dark:bg-[#1C232D] p-5 space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <p className="font-mono text-xs font-semibold text-[#4338CA] dark:text-[#E0A83B]">
                    Тренувальна міні-перевірка (не впливає на оцінку)
                  </p>
                  <h3 className="mt-0.5 font-display text-lg font-semibold text-slate-950 dark:text-[#F3F4F6]">
                    Перевір себе перед наступним кроком
                  </h3>
                </div>
                {isLessonCompleted(activeLesson) && (
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>Урок засвоєно</span>
                  </span>
                )}
              </div>

              <div className="space-y-4">
                {activeLesson.questions.map((q, qi) => {
                  const picked = miniAnswers[q.id];
                  const isCorrect = picked === q.correctId;
                  return (
                    <div
                      key={q.id}
                      className="rounded-xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-4.5 space-y-3"
                    >
                      <p className="text-base font-semibold text-slate-900 dark:text-[#F3F4F6] leading-snug">
                        {qi + 1}. {q.prompt}
                      </p>
                      <div className="space-y-2">
                        {q.options.map((opt) => {
                          const selected = picked === opt.id;
                          const rightOpt = opt.id === q.correctId;
                          let btnStyle =
                            'border-slate-200 dark:border-[#2B3440] bg-slate-50/70 dark:bg-[#1C232D] text-slate-800 dark:text-[#E5E7EB] hover:border-[#4338CA] dark:hover:border-[#E0A83B]';
                          if (selected && isCorrect) {
                            btnStyle =
                              'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 font-semibold';
                          } else if (selected && !isCorrect) {
                            btnStyle =
                              'border-red-400 bg-red-50 dark:bg-red-950/40 text-red-900 dark:text-red-200 font-semibold';
                          } else if (picked && rightOpt) {
                            btnStyle =
                              'border-emerald-300 dark:border-emerald-700 bg-emerald-50/40 dark:bg-emerald-950/20 text-emerald-900 dark:text-emerald-300';
                          }

                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handleSelectMiniOption(q.id, opt.id)}
                              className={`flex min-h-[46px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-left text-[15px] transition-colors ${btnStyle}`}
                            >
                              <span>{opt.label}</span>
                              {selected && isCorrect && (
                                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                              )}
                              {selected && !isCorrect && (
                                <XCircle className="h-4 w-4 text-red-600 dark:text-red-400 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                      {picked && (
                        <div
                          className={`rounded-xl px-4 py-3 text-[14.5px] leading-relaxed ${
                            isCorrect
                              ? 'bg-emerald-50 dark:bg-emerald-950/30 text-emerald-900 dark:text-emerald-200'
                              : 'bg-amber-50 dark:bg-amber-950/30 text-amber-950 dark:text-amber-200'
                          }`}
                        >
                          <strong>{isCorrect ? 'Правильно! ' : 'Підказка: '}</strong>
                          {q.explanation}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Lesson Prev / Next Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-[#2B3440] pt-4">
              <button
                type="button"
                disabled={activeLessonIdx === 0}
                onClick={() => setActiveLessonIdx((i) => Math.max(0, i - 1))}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-xl border border-slate-300 dark:border-[#2B3440] bg-white dark:bg-[#1C232D] px-4 py-2 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-[#252E3B] disabled:opacity-40 whitespace-nowrap"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Попередній урок</span>
              </button>

              {activeLessonIdx < LESSONS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setActiveLessonIdx((i) => Math.min(LESSONS.length - 1, i + 1))}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-[#4338CA] dark:bg-[#E0A83B] px-4 py-2 text-xs sm:text-sm font-semibold text-white dark:text-[#0E1116] hover:bg-[#3730A3] dark:hover:bg-[#F0B94E] whitespace-nowrap"
                >
                  <span>Наступний урок ({LESSONS[activeLessonIdx + 1].num})</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setStudioTab('cheatsheet')}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-emerald-600 dark:bg-emerald-500 px-4 py-2 text-xs sm:text-sm font-semibold text-white dark:text-[#0E1116] hover:bg-emerald-700 dark:hover:bg-emerald-400 whitespace-nowrap"
                >
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  <span>Відкрити шпаргалку перед роботою</span>
                </button>
              )}
            </div>
          </article>
        </div>
      )}

      {/* ==================== TAB 2: SEARCHABLE GLOSSARY ==================== */}
      {studioTab === 'glossary' && (
        <section className="rounded-2xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-6 sm:p-7 space-y-5 shadow-sm dark:shadow-none">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-[#2B3440] pb-4">
            <div className="relative flex-1 min-w-[230px] max-w-md">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="text"
                value={glossaryQuery}
                onChange={(e) => setGlossaryQuery(e.target.value)}
                placeholder="Пошук терміна або прикладу..."
                className="w-full min-h-[42px] rounded-xl border border-slate-300 dark:border-[#2B3440] bg-white dark:bg-[#0E1116] py-2 pr-3.5 pl-10 text-sm text-slate-900 dark:text-[#F3F4F6] placeholder:text-slate-400 focus:border-[#4338CA] dark:focus:border-[#E0A83B] focus:outline-none"
              />
            </div>

            <div className="inline-flex items-center gap-1 rounded-xl bg-slate-100 dark:bg-[#0E1116] p-1 border border-slate-200/70 dark:border-[#2B3440]">
              {(
                [
                  { id: 'all', label: `Усі (${GLOSSARY_TERMS.length})` },
                  { id: 'part1', label: 'Розділ І (§ 2–6)' },
                  { id: 'part2', label: 'Розділ ІІ (§ 8–13)' },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setGlossaryFilter(f.id)}
                  className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                    glossaryFilter === f.id
                      ? 'bg-white dark:bg-[#1C232D] text-[#4338CA] dark:text-[#E0A83B] shadow-xs'
                      : 'text-slate-600 dark:text-[#9CA3AF] hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {filteredGlossary.length === 0 ? (
            <p className="py-10 text-center text-sm text-slate-500 dark:text-[#9CA3AF]">
              За запитом «{glossaryQuery}» термінів не знайдено.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {filteredGlossary.map((item) => (
                <div
                  key={item.term}
                  className="rounded-xl border border-slate-200 dark:border-[#2B3440] bg-[#F6F7FB]/80 dark:bg-[#1C232D]/70 p-4 space-y-2"
                >
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-display text-base font-semibold text-slate-950 dark:text-[#F3F4F6]">
                      {item.term}
                    </h3>
                    <span className="font-mono text-xs font-semibold text-[#4338CA] dark:text-[#E0A83B] shrink-0">
                      {item.paragraph}
                    </span>
                  </div>
                  <p className="text-[15px] text-slate-700 dark:text-[#E5E7EB] leading-relaxed">
                    {item.definition}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-[#B4BCC8] border-t border-slate-200/80 dark:border-[#2B3440] pt-2">
                    <strong className="text-slate-800 dark:text-[#F3F4F6]">Приклад:</strong> {item.example}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* ==================== TAB 3: 1-SCREEN CHEAT SHEET ==================== */}
      {studioTab === 'cheatsheet' && (
        <section className="rounded-2xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-6 sm:p-7 space-y-6 shadow-sm dark:shadow-none">
          <div className="border-b border-slate-200 dark:border-[#2B3440] pb-4">
            <p className="font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              Експрес-повторення за 2 хвилини
            </p>
            <h2 className="mt-1 text-xl sm:text-2xl font-semibold text-slate-950 dark:text-[#F3F4F6]">
              Шпаргалка перед діагностичною роботою
            </h2>
          </div>

          {/* 1. Key Dates Strip */}
          <div className="space-y-3">
            <div className="flex items-center gap-2 font-display text-base font-semibold text-slate-900 dark:text-[#F3F4F6]">
              <Clock className="h-4 w-4 text-[#4338CA] dark:text-[#E0A83B]" aria-hidden="true" />
              <span>Опорні дати та віхи І семестру</span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {[
                { date: '753 до н.е.', desc: 'Заснування Рима (VIII ст. до н.е.)' },
                { date: '484 до н.е.', desc: 'Народження Геродота (V ст. до н.е.)' },
                { date: 'бл. 150 н.е.', desc: 'Карта світу Птолемея (II ст.)' },
                { date: '476 н.е.', desc: 'Падіння Західної Римської імперії' },
                { date: '1582 р.', desc: 'Григоріанський календар (XVI ст., II пол.)' },
                { date: '1651 / 1700', desc: '«Опис України» Боплана / кінець XVII ст.' },
              ].map((d) => (
                <div
                  key={d.date}
                  className="rounded-xl border border-slate-200 dark:border-[#2B3440] bg-[#F6F7FB] dark:bg-[#1C232D] p-3.5"
                >
                  <div className="font-mono text-[13px] font-bold text-[#4338CA] dark:text-[#E0A83B] tabular-nums">
                    {d.date}
                  </div>
                  <div className="mt-1.5 text-[13.5px] text-slate-700 dark:text-[#E5E7EB] leading-snug">
                    {d.desc}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 2. Formula & Rules Grid */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-indigo-200 dark:border-[#E0A83B]/40 bg-[#EEF2FF]/70 dark:bg-[#E0A83B]/10 p-4.5 space-y-2">
              <p className="font-mono text-xs font-bold text-[#4338CA] dark:text-[#E0A83B]">Формула межі ер</p>
              <div className="font-mono text-lg font-bold text-slate-950 dark:text-[#F3F4F6] tabular-nums">
                (до н.е.) + (н.е.) − 1
              </div>
              <p className="text-[14.5px] text-slate-700 dark:text-[#E5E7EB] leading-relaxed">
                Віднімаємо 1, бо між 1 р. до н.е. та 1 р. н.е. немає нульового року.
              </p>
            </div>

            <div className="rounded-xl border border-emerald-200 dark:border-teal-600/40 bg-emerald-50/70 dark:bg-[#1C232D] p-4.5 space-y-2">
              <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-emerald-800 dark:text-teal-300">
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>5 наук-помічниць (§ 4)</span>
              </div>
              <ul className="space-y-1.5 text-[14.5px] text-slate-700 dark:text-[#E5E7EB]">
                <li><strong>Нумізматика</strong> — монети</li>
                <li><strong>Геральдика</strong> — герби</li>
                <li><strong>Сфрагістика</strong> — печатки</li>
                <li><strong>Боністика</strong> — паперові гроші</li>
                <li><strong>Хронологія</strong> — лічба часу</li>
              </ul>
            </div>

            <div className="rounded-xl border border-amber-200 dark:border-amber-700/50 bg-amber-50/70 dark:bg-[#1C232D] p-4.5 space-y-2">
              <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-amber-800 dark:text-[#E0A83B]">
                <Compass className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Карти й джерела</span>
              </div>
              <ul className="space-y-1.5 text-[14.5px] text-slate-700 dark:text-[#E5E7EB]">
                <li><strong>Межиріч</strong> — бивень мамонта (&gt;14 тис. р.)</li>
                <li><strong>Боплан</strong> — 993 міста, 160 річок (XVII ст.)</li>
                <li><strong>Культурний шар</strong> — чим глибше, тим давніше</li>
                <li><strong>Трипілля</strong> — В. Хвойка, без писемності</li>
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Bottom Action Strip */}
      <section className="rounded-2xl border border-slate-200 dark:border-[#2B3440] bg-white dark:bg-[#161B22] p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm dark:shadow-none">
        <button
          type="button"
          onClick={onBackToProfile}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-xl border border-slate-300 dark:border-[#2B3440] bg-white dark:bg-[#1C232D] px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors hover:bg-slate-50 dark:hover:bg-[#252E3B] whitespace-nowrap"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{alreadySubmitted ? 'До мого результату' : 'Назад до профілю'}</span>
        </button>

        <div className="flex flex-wrap items-center gap-3">
          {!alreadySubmitted && (
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-[#9CA3AF]">
              <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
              <span>12 завдань · 1 спроба здачі · чернетка зберігається автоматично</span>
            </span>
          )}
          <button
            type="button"
            onClick={onStartExam}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#4338CA] dark:bg-[#E0A83B] px-5 py-2.5 text-sm font-semibold text-white dark:text-[#0E1116] transition-colors hover:bg-[#3730A3] dark:hover:bg-[#F0B94E] whitespace-nowrap shadow-sm"
          >
            {alreadySubmitted ? (
              <>
                <Award className="h-4 w-4" aria-hidden="true" />
                <span>Повернутися до мого результату</span>
              </>
            ) : (
              <>
                <span>Розпочати діагностичну роботу</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      </section>
    </div>
  );
};
