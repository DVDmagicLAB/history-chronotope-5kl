export interface StudentProfile {
  name: string;
  school: string;
  date: string;
  note: string;
  oopNoTimer: boolean;
}

export interface StudentAnswers {
  q1a: string;
  q1b: string;
  q2: string[];
  q3_1: string;
  q3_2: string;
  q3_formula: string;
  q3_num: string;
  q4_1: string;
  q4_2: string;
  q4_3: string;
  q5a: string;
  q5b: string;
  q6_1: string;
  q6_2: string;
  q6_3: string;
  q7_1: string;
  q7_2: string;
  q7_3: string;
  q8: string;
  q9: string[];
  q10: string[];
  q11: string;
  q12: string;
}

export interface AutoGradeRow {
  id: string;
  gr: 'ГР1' | 'ГР2' | 'ГР3';
  got: string;
  key: string;
  pts: number;
  max: number;
}

export interface AutoGradeSummary {
  rows: AutoGradeRow[];
  gr1: number;
  gr2: number;
  gr3: number;
  totalAuto: number;
}

export interface SubmissionPayload {
  schemaVersion: string;
  exportedAt: string;
  student: StudentProfile;
  answers: StudentAnswers;
  autoSummary?: AutoGradeSummary;
  checksum?: string;
  _integrityOk?: boolean;
}

export interface RubricCriterion {
  key: 'c1' | 'c2' | 'c3' | 'c4';
  pts: number;
  text: string;
}

export interface OpenRubricItem {
  id: 'q8' | 'q11' | 'q12';
  gr: 'ГР2' | 'ГР3';
  title: string;
  model: string;
  acceptableRange: string;
  criteria: RubricCriterion[];
}

export type RubricMarks = Record<'q8' | 'q11' | 'q12', Record<'c1' | 'c2' | 'c3' | 'c4', boolean>>;

export interface TimelineEvent {
  id: string;
  year: number;
  era: 'BCE' | 'CE';
  label: string;
  shortTitle: string;
  description: string;
  taskRef: string;
}

export const STORAGE_KEY = 'externat_history_5kl_2026_v1';
export const TEACHER_PIN_STORAGE_KEY = 'externat_history_5kl_teacher_pin_v1';
export const DEFAULT_TEACHER_PIN = '2026';

export const Q2_ITEMS: Record<string, string> = {
  A: 'А. Вихід у Франції книги Гійома Левассера де Боплана «Опис України» (1651 р.)',
  B: 'Б. Створення карти світу давньогрецьким ученим Клавдієм Птолемеєм (бл. 150 р. н.е.)',
  C: 'В. Традиційна дата заснування міста Рима (753 р. до н.е.)',
  D: 'Г. Падіння Західної Римської імперії — межа Стародавнього світу й Середньовіччя (476 р. н.е.)',
};

export const Q2_CORRECT = ['C', 'B', 'D', 'A']; // В → Б → Г → А

export const Q3_CENTURY_OPTIONS = [
  { val: 'XV_2', text: 'XV ст., друга половина' },
  { val: 'XVI_1', text: 'XVI ст., перша половина' },
  { val: 'XVI_2', text: 'XVI ст., друга половина' },
  { val: 'XVII_1', text: 'XVII ст., перша половина' },
  { val: 'XVII_2', text: 'XVII ст., друга половина' },
  { val: 'XVIII_1', text: 'XVIII ст., перша половина' },
];

export const Q3_1_OPTIONS = [
  { val: '', text: '— Обери відповідь —' },
  { val: 'XVII_1', text: 'XVII ст., перша половина' },
  { val: 'XVII_2', text: 'XVII ст., друга половина' },
  { val: 'XVIII_1', text: 'XVIII ст., перша половина' },
  { val: 'XVI_2', text: 'XVI ст., друга половина' },
];

export const Q3_2_OPTIONS = [
  { val: '', text: '— Обери відповідь —' },
  { val: 'XV_2', text: 'XV ст., друга половина' },
  { val: 'XVI_1', text: 'XVI ст., перша половина' },
  { val: 'XVI_2', text: 'XVI ст., друга половина' },
  { val: 'XVII_1', text: 'XVII ст., перша половина' },
];

export const Q3_CENTURY_LABELS: Record<string, string> = {
  XV_2: 'XV ст., 2-га пол.',
  XVI_1: 'XVI ст., 1-ша пол.',
  XVI_2: 'XVI ст., 2-га пол.',
  XVII_1: 'XVII ст., 1-ша пол.',
  XVII_2: 'XVII ст., 2-га пол.',
  XVIII_1: 'XVIII ст., 1-ша пол.',
};

export const Q3_FORMULA_OPTIONS = [
  { val: '', text: '— Обери формулу —' },
  { val: 'sub', text: '2026 − 753' },
  { val: 'add', text: '753 + 2026' },
  { val: 'add_minus_1', text: '753 + 2026 − 1 (урахування відсутності 0-го року)' },
  { val: 'add_plus_1', text: '753 + 2026 + 1' },
];

export const Q3_FORMULA_LABELS: Record<string, string> = {
  sub: '2026 − 753',
  add: '753 + 2026',
  add_minus_1: '753 + 2026 − 1',
  add_plus_1: '753 + 2026 + 1',
};

export const Q4_OPTIONS = [
  { val: '', text: '— Обери характеристику —' },
  { val: 'A', text: 'А) Перша детальна карта України (993 н.п., 160 річок, південна орієнтація)' },
  { val: 'B', text: 'Б) Вимога зафарбовувати контурну карту яскравими фломастерами без умовних позначень' },
  { val: 'C', text: 'В) Схематичне зображення місцевості, вирізьблене на уламку бивня мамонта понад 14 тис. років тому' },
  { val: 'D', text: 'Г) Система умовних позначень і пояснень до них, яка допомагає «прочитати» зміст карти' },
];

export const Q6_OPTIONS = [
  { val: '', text: '— Обери предмет вивчення —' },
  { val: 'A', text: 'А) Герби та кольорові емблеми держав, міст, спільнот і родів' },
  { val: 'B', text: 'Б) Паперові грошові знаки' },
  { val: 'C', text: 'В) Давні монети, гроші та медалі' },
  { val: 'D', text: 'Г) Стародавні печатки та штемпелі' },
];

export const Q7_OPTIONS = [
  { val: '', text: '— Обери вид джерела —' },
  { val: 'material', text: 'Речове джерело' },
  { val: 'written', text: 'Писемне джерело' },
  { val: 'oral', text: 'Усне джерело' },
  { val: 'visual', text: 'Візуальне джерело (фотодокумент)' },
];

export const OPEN_RUBRICS: OpenRubricItem[] = [
  {
    id: 'q8',
    gr: 'ГР2',
    title: 'Завдання 8. Критичний аналіз медіаповідомлення (факт чи фейк)',
    model:
      '«Це повідомлення є фейком — навмисно вигаданою або спотвореною неправдивою інформацією (1 б.). Про недостовірність свідчать щонайменше дві ознаки: по-перше, трипільська культура (3900–2700 рр. до н.е.) була безписемною, а паперового друкарства тоді не існувало; по-друге, текст використовує типові маніпулятивні прийоми — гучне слово "сенсація", заяву про "приховування науковцями" і "зниклий оригінал", який неможливо перевірити (2 б.). Щоб перевірити цю інформацію, потрібно звернутися до надійних наукових джерел — енциклопедій, підручника чи офіційних ресурсів історичних музеїв і наукових установ (1 б.).»',
    acceptableRange:
      'Допустимі альтернативні аргументи: відсутність імен археологів, точної локації чи дати знахідки; аналогія зі спірною «Велесовою книгою», оригінали якої також нібито зникли.',
    criteria: [
      { key: 'c1', pts: 1, text: 'Правильно визначено як фейк і коректно пояснено поняття «фейк» (1 б.)' },
      { key: 'c2', pts: 1, text: 'Наведено 1-шу обґрунтовану ознаку сумнівності (історична або медійна) (1 б.)' },
      { key: 'c3', pts: 1, text: 'Наведено 2-гу обґрунтовану ознаку сумнівності (1 б.)' },
      { key: 'c4', pts: 1, text: 'Запропоновано реалістичний надійний спосіб перевірки інформації (1 б.)' },
    ],
  },
  {
    id: 'q11',
    gr: 'ГР3',
    title: 'Завдання 11. Кейс зі збереження археологічної спадщини',
    model:
      '«Пропозиція знайомого є неприпустимою та шкодить спільній культурній спадщині (1 б.). Якщо викопати посудину й монети самотужки, буде зруйновано культурний шар — шари ґрунту, за якими археологи визначають вік знахідки, час існування поселення та побут давніх людей; поза контекстом артефакт втрачає більшість наукової цінності, а продаж перекриває доступ суспільства до пам’ятки (2 б.). Правильно залишити місце недоторканим, за потреби зафіксувати знахідку на фото й негайно повідомити місцевий краєзнавчий музей, органи місцевої влади або професійних археологів (1 б.).»',
    acceptableRange:
      'Комісія оцінює змістову повноту й аргументованість, не знижуючи оцінку за вікові стилістичні особливості мовлення п’ятикласника.',
    criteria: [
      { key: 'c1', pts: 1, text: 'Надано чітку громадянську оцінку пропозиції як неприпустимої (1 б.)' },
      { key: 'c2', pts: 1, text: 'Пояснено поняття/роль культурного шару або контексту знахідки (1 б.)' },
      { key: 'c3', pts: 1, text: 'Обґрунтовано непоправну наукову чи суспільну шкоду від самовільного вилучення (1 б.)' },
      { key: 'c4', pts: 1, text: 'Описано коректний алгоритм дій (звернення до музею / археологів / влади) (1 б.)' },
    ],
  },
  {
    id: 'q12',
    gr: 'ГР3',
    title: 'Завдання 12. Мініесе (синтез часу, простору й джерел)',
    model:
      '«Важливою подією в історії нашої країни та моєї родини є проголошення незалежності України (1 б.). Вона відбулася 24 серпня 1991 року (друга половина XX століття) у Києві, столиці України (1 б.). Дізнатися про цю подію можна з писемного джерела — Акта проголошення незалежності України, а також з усних джерел (спогадів дідуся й бабусі) та відео- і фотодокументів того дня (1 б.). Берегти пам’ять про такі події важливо, щоб майбутні покоління знали своє коріння, цінували здобуту свободу й відчували відповідальність за долю держави (1 б.).»',
    acceptableRange:
      'Допустимий діапазон: будь-яка реальна родинна подія (спогад чи родинна світлина) або краєзнавча пам’ятка — наприклад, Київська брама у Глухові (1766–1769 рр., XVIII ст.) чи Басівське городище на Сумщині (VI–III ст. до н.е.) — за наявності всіх чотирьох елементів.',
    criteria: [
      { key: 'c1', pts: 1, text: 'Названо реальну подію чи пам’ятку родини, громади або України (1 б.)' },
      { key: 'c2', pts: 1, text: 'Коректно вказано час (рік і століття) та простір (населений пункт/регіон) (1 б.)' },
      { key: 'c3', pts: 1, text: 'Указано конкретне історичне джерело й правильно названо його вид (1 б.)' },
      { key: 'c4', pts: 1, text: 'Сформульовано зв’язний висновок про значення збереження пам’яті (4–6 речень) (1 б.)' },
    ],
  },
];

export const SPECIFICATION_ROWS = [
  { num: '1', block: 'Блок А (ГР1)', section: 'Розділ ІІ (§ 8–9)', type: 'Тест із 2 підпитань (вибір 1 відповіді)', mode: 'Автоматична', max: 2 },
  { num: '2', block: 'Блок А (ГР1)', section: 'Розділ ІІ (§ 10–11)', type: 'Встановлення хронологічної послідовності (4 події)', mode: 'Автоматична', max: 3 },
  { num: '3', block: 'Блок А (ГР1)', section: 'Розділ ІІ (§ 9–11)', type: 'Визначення століть (2 дати) + задача через межу ер', mode: 'Автоматична', max: 4 },
  { num: '4', block: 'Блок А (ГР1)', section: 'Розділ ІІ (§ 12–13)', type: 'Встановлення відповідності (3 з 4, карти й легенда)', mode: 'Автоматична', max: 3 },
  { num: '5', block: 'Блок Б (ГР2)', section: 'Розділ І (§ 3, § 5)', type: 'Тест із 2 підпитань (терміни й археологія)', mode: 'Автоматична', max: 2 },
  { num: '6', block: 'Блок Б (ГР2)', section: 'Розділ І (§ 4)', type: 'Встановлення відповідності (3 з 4, науки-помічниці)', mode: 'Автоматична', max: 3 },
  { num: '7', block: 'Блок Б (ГР2)', section: 'Розділ І (§ 3, § 6)', type: 'Класифікація 3 прикладів історичних джерел', mode: 'Автоматична', max: 3 },
  { num: '8', block: 'Блок Б (ГР2)', section: 'Розділ І (§ 3, § 5)', type: 'Відкритий критичний аналіз медіатексту (факт/фейк)', mode: 'Комісійна (рубрика)', max: 4 },
  { num: '9', block: 'Блок В (ГР3)', section: 'Розділ І (§ 2, § 6)', type: 'Множинний вибір (2 правильні з 4, родинна історія)', mode: 'Автоматична', max: 2 },
  { num: '10', block: 'Блок В (ГР3)', section: 'Розділ ІІ (§ 13)', type: 'Множинний вибір (2 правильні з 4, культура картографа)', mode: 'Автоматична', max: 2 },
  { num: '11', block: 'Блок В (ГР3)', section: 'Розділ І (§ 5–6)', type: 'Відкритий громадянський кейс (охорона спадщини)', mode: 'Комісійна (рубрика)', max: 4 },
  { num: '12', block: 'Блок В (ГР3)', section: 'Інтегроване (І + ІІ)', type: 'Творче мініесе (4–6 речень, час, простір і джерела)', mode: 'Комісійна (рубрика)', max: 4 },
];

export const CONVERSION_SCALE = [
  {
    level: 'І. Початковий',
    grade: 1,
    range: '1–4',
    pct: '2,8–11,1%',
    descriptor: 'Фрагментарно розпізнає поодинокі терміни або дати; допускає системні помилки у лічбі часу й класифікації джерел; відкриті завдання не виконано або виконано поза темою.',
  },
  {
    level: 'І. Початковий',
    grade: 2,
    range: '5–7',
    pct: '13,9–19,4%',
    descriptor: 'Відтворює окремі елементарні відомості про історію та карти; впізнає 1–2 види джерел або наук-помічниць без встановлення взаємозв’язків.',
  },
  {
    level: 'І. Початковий',
    grade: 3,
    range: '8–10',
    pct: '22,2–27,8%',
    descriptor: 'Виконує найпростіші тестові завдання за зразком, має загальне уявлення про ери й археологію, але не може самостійно розв’язати хронологічну задачу чи аргументувати позицію.',
  },
  {
    level: 'ІІ. Середній',
    grade: 4,
    range: '11–13',
    pct: '30,6–36,1%',
    descriptor: 'Відтворює базовий зміст обох розділів; правильно виконує частину тестових завдань і встановлення відповідностей, але припускається помилок на межі ер і в аналізі фейків.',
  },
  {
    level: 'ІІ. Середній',
    grade: 5,
    range: '14–16',
    pct: '38,9–44,4%',
    descriptor: 'Правильно класифікує основні види джерел і допоміжні дисципліни, частково впорядковує хронологію, дає короткі неаргументовані відповіді у відкритих кейсах.',
  },
  {
    level: 'ІІ. Середній',
    grade: 6,
    range: '17–19',
    pct: '47,2–52,8%',
    descriptor: 'Самостійно оперує базовими поняттями Розділів І та ІІ, безпомилково працює з датами нашої ери й легендою карти, наводить поодинокі аргументи у відкритих завданнях.',
  },
  {
    level: 'ІІІ. Достатній',
    grade: 7,
    range: '20–22',
    pct: '55,6–61,1%',
    descriptor: 'Упевнено застосовує знання в типових завданнях: коректно визначає століття, розпізнає ознаки фейку та пояснює цінність родинної історії з окремими неточностями.',
  },
  {
    level: 'ІІІ. Достатній',
    grade: 8,
    range: '23–25',
    pct: '63,9–69,4%',
    descriptor: 'Послідовно впорядковує події до н.е. та н.е., розрізняє картографічні джерела, формулює обґрунтовану громадянську позицію щодо охорони археологічних знахідок.',
  },
  {
    level: 'ІІІ. Достатній',
    grade: 9,
    range: '26–28',
    pct: '72,2–77,8%',
    descriptor: 'Самостійно розв’язує більшість завдань усіх трьох блоків, аргументовано спростовує фейк, поєднує часові й просторові характеристики у власному мініесе.',
  },
  {
    level: 'IV. Високий',
    grade: 10,
    range: '29–31',
    pct: '80,6–86,1%',
    descriptor: 'Системно володіє матеріалом обох розділів, безпомилково враховує відсутність нульового року, критично аналізує медіаповідомлення та дає чіткий алгоритм дій у кейсі.',
  },
  {
    level: 'IV. Високий',
    grade: 11,
    range: '32–34',
    pct: '88,9–94,4%',
    descriptor: 'Демонструє вільне володіння хронологією, картографією й джерелознавством; аргументація у відкритих завданнях логічна, структурована, спирається на точні історичні факти.',
  },
  {
    level: 'IV. Високий',
    grade: 12,
    range: '35–36',
    pct: '97,2–100%',
    descriptor: 'Виконує роботу практично бездоганно: демонструє глибоке розуміння взаємозв’язків часу, простору й джерел, критично мислить і переконливо формулює зрілу громадянську позицію.',
  },
];

export const AUTO_KEYS_REFERENCE = [
  { task: '1а', max: 1, key: 'Б (Григоріанський календар)', rationale: 'Запроваджений Папою Римським Григорієм XIII у 1582 р. для усунення похибки юліанського календаря.' },
  { task: '1б', max: 1, key: 'А (753 р. до н.е.)', rationale: 'У добі до н.е. діє зворотний відлік: що більше число року до н.е., то раніше відбулася подія.' },
  { task: '2', max: 3, key: 'В → Б → Г → А', rationale: '753 р. до н.е. (Рим) → бл. 150 р. н.е. (Птолемей) → 476 р. н.е. (Середньовіччя) → 1651 р. н.е. (Боплан).' },
  { task: '3.1', max: 1, key: 'XVII ст., друга половина', rationale: '1700 рік завершує XVII ст. (1601–1700 рр.), належить до другої половини (1651–1700).' },
  { task: '3.2', max: 1, key: 'XVI ст., друга половина', rationale: '1582 рік належить до XVI ст. (1501–1600 рр.), друга половина (1551–1600).' },
  { task: '3.3', max: 2, key: 'Формула: 753 + 2026 − 1; відповідь: 2778 років', rationale: 'Через відсутність нульового року при переході через межу ер від суми дат віднімається 1 рік.' },
  { task: '4', max: 3, key: '1 — В, 2 — А, 3 — Г (зайвий Б)', rationale: 'Межиріцька карта — на бивні мамонта (>14 тис. років); карта Боплана — 993 н.п., 160 річок, південна орієнтація; легенда — умовні позначення.' },
  { task: '5а', max: 1, key: 'Б (Культурний шар)', rationale: 'Визначення з § 5 підручника: шари землі з рештками матеріальної культури давніх людей.' },
  { task: '5б', max: 1, key: 'А (Вікентій Хвойка)', rationale: 'Відкрив поселення трипільської культури біля с. Трипілля на Київщині наприкінці ХІХ ст.' },
  { task: '6', max: 3, key: '1 — В, 2 — А, 3 — Г (зайвий Б)', rationale: 'Нумізматика — монети; геральдика — герби; сфрагістика — печатки (Б — паперові гроші — боністика).' },
  { task: '7', max: 3, key: '1 — Речове, 2 — Усне, 3 — Візуальне', rationale: 'Приклади відповідають класифікації історичних джерел у § 3 підручника.' },
  { task: '9', max: 2, key: 'А, В', rationale: 'Родинні документи є джерелами історії й формують повагу до Малої Батьківщини; усні спогади потребують критики джерел.' },
  { task: '10', max: 2, key: 'А, В', rationale: 'Оформлення легенди, олівці, друковані підписи та послідовна звірка з атласом — базові правила роботи з контурною картою.' },
];

export const GRADING_RULES = [
  {
    title: 'Завдання 2 (хронологічна послідовність, 0–3 б.)',
    text: '3 бали — повністю правильний порядок усіх чотирьох подій; 2 бали — правильно визначено найдавнішу та найновішу події, але переплутано дві середні; 1 бал — правильно визначено лише найдавнішу або лише найновішу подію; 0 балів — усі інші варіанти.',
  },
  {
    title: 'Завдання 3 (століття та хронологічна задача, 0–4 б.)',
    text: 'По 1 балу за точне визначення століття (римськими цифрами) і його половини для кожної з двох дат (часткові 0,5 бала не нараховуються); у задачі 1 бал за вибір правильної формули з урахуванням відсутності нульового року та 1 бал за точний числовий результат (2778).',
  },
  {
    title: 'Завдання 9 та 10 (множинний вибір 2 із 4, 0–2 б. кожне)',
    text: 'По 1 балу за кожен правильно обраний варіант за умови вибору не більше двох позицій; якщо на паперовому бланку позначено 3 або 4 варіанти, бал обнуляється (у вебзастосунку вибір програмно обмежено двома опціями).',
  },
  {
    title: 'Завдання 8 (критичний аналіз фейку, 0–4 б.)',
    text: '1 бал — чітке визначення повідомлення як фейку та пояснення поняття; 2 бали (по 1 б.) — дві обґрунтовані ознаки недостовірності (відсутність писемності й друкарства у трипільців, емоційна маніпуляція, «зниклий оригінал»); 1 бал — реалістичний спосіб перевірки.',
  },
  {
    title: 'Завдання 11 (кейс зі збереження спадщини, 0–4 б.)',
    text: '1 бал — чітка оцінка пропозиції як неприпустимої; 2 бали (по 1 б.) — розуміння ролі культурного шару й обґрунтування непоправної наукової шкоди; 1 бал — правильний алгоритм громадянських дій (не чіпати, зафіксувати, повідомити музей/археологів/владу).',
  },
  {
    title: 'Завдання 12 (мініесе-синтез часу й простору, 0–4 б.)',
    text: '1 бал — реальна подія чи пам’ятка; 1 бал — коректно зазначено час (рік і століття) та простір (населений пункт/регіон); 1 бал — реальне джерело й правильно названий його вид; 1 бал — зв’язний висновок (4–6 речень) про значення пам’яті.',
  },
];

export const TIMELINE_EVENTS: TimelineEvent[] = [
  {
    id: 'rome',
    year: 753,
    era: 'BCE',
    label: '753 р. до н.е.',
    shortTitle: 'Заснування Рима',
    description: 'Традиційна дата заснування міста Рима — опорна дата до нашої ери у завданнях 1б, 2 і 3.3.',
    taskRef: 'Завдання 1б, 2, 3.3',
  },
  {
    id: 'herodotus',
    year: 484,
    era: 'BCE',
    label: '484 р. до н.е.',
    shortTitle: 'Доба Геродота',
    description: 'Близько 484 р. до н.е. народився давньогрецький історик Геродот («батько історії»). Зворотний відлік до н.е.: пізніше за 753 р. до н.е.',
    taskRef: 'Завдання 1б',
  },
  {
    id: 'ptolemy',
    year: 150,
    era: 'CE',
    label: 'бл. 150 р. н.е.',
    shortTitle: 'Карта Птолемея',
    description: 'Створення карти світу давньогрецьким ученим Клавдієм Птолемеєм у першій половині II століття н.е.',
    taskRef: 'Завдання 1б, 2',
  },
  {
    id: 'west_rome',
    year: 476,
    era: 'CE',
    label: '476 р. н.е.',
    shortTitle: 'Падіння Західної Римської імперії',
    description: 'Умовна історична межа між Стародавнім світом і Середньовіччям (друга половина V століття).',
    taskRef: 'Завдання 1б, 2',
  },
  {
    id: 'gregorian',
    year: 1582,
    era: 'CE',
    label: '1582 р. н.е.',
    shortTitle: 'Григоріанський календар',
    description: 'Запровадження григоріанського календаря Папою Римським Григорієм XIII (XVI ст., друга половина).',
    taskRef: 'Завдання 1а, 3.2',
  },
  {
    id: 'beauplan',
    year: 1651,
    era: 'CE',
    label: '1651 р. н.е.',
    shortTitle: '«Опис України» Боплана',
    description: 'Вихід у Франції книги Гійома Левассера де Боплана; автор першої детальної «Генеральної карти України» (993 н.п., 160 річок).',
    taskRef: 'Завдання 2, 4',
  },
  {
    id: 'year_1700',
    year: 1700,
    era: 'CE',
    label: '1700 р. н.е.',
    shortTitle: 'Межовий 1700 рік',
    description: 'Останній рік XVII століття (1601–1700 рр., друга половина) — типова перевірка правила круглих сотень.',
    taskRef: 'Завдання 3.1',
  },
  {
    id: 'independence',
    year: 1991,
    era: 'CE',
    label: '1991 р. н.е.',
    shortTitle: 'Незалежність України',
    description: '24 серпня 1991 року — проголошення незалежності України (друга половина XX століття), зразок для мініесе № 12.',
    taskRef: 'Еталон № 12',
  },
  {
    id: 'anchor_2026',
    year: 2026,
    era: 'CE',
    label: '2026 р. н.е.',
    shortTitle: 'Опорний 2026 рік',
    description: 'Поточний опорний рік діагностичної роботи 2026/2027 навчального року (XXI століття, перша половина).',
    taskRef: 'Інструкція, Завд. 3.3',
  },
];

export function createDefaultStudent(): StudentProfile {
  return {
    name: '',
    school: '5 клас (екстернатна форма навчання)',
    date: new Date().toISOString().slice(0, 10),
    note: '',
    oopNoTimer: false,
  };
}

export function createEmptyAnswers(): StudentAnswers {
  return {
    q1a: '',
    q1b: '',
    q2: ['A', 'B', 'C', 'D'],
    q3_1: '',
    q3_2: '',
    q3_formula: '',
    q3_num: '',
    q4_1: '',
    q4_2: '',
    q4_3: '',
    q5a: '',
    q5b: '',
    q6_1: '',
    q6_2: '',
    q6_3: '',
    q7_1: '',
    q7_2: '',
    q7_3: '',
    q8: '',
    q9: [],
    q10: [],
    q11: '',
    q12: '',
  };
}

export function createEmptyRubricMarks(): RubricMarks {
  return {
    q8: { c1: false, c2: false, c3: false, c4: false },
    q11: { c1: false, c2: false, c3: false, c4: false },
    q12: { c1: false, c2: false, c3: false, c4: false },
  };
}

export function countWordsAndSentences(text: string): { words: number; sentences: number } {
  const trimmed = (text || '').trim();
  if (!trimmed) return { words: 0, sentences: 0 };
  const words = trimmed.split(/\s+/).length;
  const sentences = trimmed.split(/[.!?]+/).filter((s) => s.trim().length > 2).length;
  return { words, sentences };
}

export function calculateProgress(
  answers: StudentAnswers,
  initialQ2Order: readonly string[] = ['A', 'B', 'C', 'D']
): number {
  let done = 0;
  if (answers.q1a && answers.q1b) done++;
  if (answers.q2.length === 4 && answers.q2.join('') !== initialQ2Order.join('')) done++;
  if (answers.q3_1 && answers.q3_2 && answers.q3_formula && answers.q3_num.trim()) done++;
  if (answers.q4_1 && answers.q4_2 && answers.q4_3) done++;
  if (answers.q5a && answers.q5b) done++;
  if (answers.q6_1 && answers.q6_2 && answers.q6_3) done++;
  if (answers.q7_1 && answers.q7_2 && answers.q7_3) done++;
  if (answers.q8.trim().length >= 20) done++;
  if (answers.q9.length === 2) done++;
  if (answers.q10.length === 2) done++;
  if (answers.q11.trim().length >= 20) done++;
  if (answers.q12.trim().length >= 20) done++;
  return Math.min(100, Math.round((done / 12) * 100));
}

export function gradeAuto(ans: StudentAnswers): AutoGradeSummary {
  const rows: AutoGradeRow[] = [];
  let gr1 = 0;
  let gr2 = 0;
  let gr3 = 0;
  const mapUk: Record<string, string> = { A: 'А', B: 'Б', C: 'В', D: 'Г' };

  // 1а, 1б (ГР1, 2 б.)
  const p1a = ans.q1a === 'B' ? 1 : 0;
  const p1b = ans.q1b === 'A' ? 1 : 0;
  gr1 += p1a + p1b;
  rows.push({ id: '1а', gr: 'ГР1', got: mapUk[ans.q1a] || '—', key: 'Б (Григоріанський)', pts: p1a, max: 1 });
  rows.push({ id: '1б', gr: 'ГР1', got: mapUk[ans.q1b] || '—', key: 'А (753 р. до н.е.)', pts: p1b, max: 1 });

  // 2 (ГР1, 3 б.)
  const seq = Array.isArray(ans.q2) ? ans.q2 : [];
  let p2 = 0;
  if (seq.join('') === Q2_CORRECT.join('')) p2 = 3;
  else if (seq[0] === 'C' && seq[3] === 'A') p2 = 2;
  else if (seq[0] === 'C' || seq[3] === 'A') p2 = 1;
  gr1 += p2;
  rows.push({ id: '2', gr: 'ГР1', got: seq.map((k) => mapUk[k] || k).join(' → '), key: 'В → Б → Г → А', pts: p2, max: 3 });

  // 3 (ГР1, 4 б.)
  const p3_1 = ans.q3_1 === 'XVII_2' ? 1 : 0;
  const p3_2 = ans.q3_2 === 'XVI_2' ? 1 : 0;
  const p3_f = ans.q3_formula === 'add_minus_1' ? 1 : 0;
  const p3_n = ans.q3_num.trim() !== '' && Number(ans.q3_num) === 2778 ? 1 : 0;
  gr1 += p3_1 + p3_2 + p3_f + p3_n;
  rows.push({
    id: '3.1–3.2',
    gr: 'ГР1',
    got: `${Q3_CENTURY_LABELS[ans.q3_1] || '—'}; ${Q3_CENTURY_LABELS[ans.q3_2] || '—'}`,
    key: 'XVII ст., 2-га пол.; XVI ст., 2-га пол.',
    pts: p3_1 + p3_2,
    max: 2,
  });
  rows.push({
    id: '3.3',
    gr: 'ГР1',
    got: `${Q3_FORMULA_LABELS[ans.q3_formula] || '—'} = ${ans.q3_num.trim() || '—'}`,
    key: '753 + 2026 − 1 = 2778',
    pts: p3_f + p3_n,
    max: 2,
  });

  // 4 (ГР1, 3 б.)
  const p4 = (ans.q4_1 === 'C' ? 1 : 0) + (ans.q4_2 === 'A' ? 1 : 0) + (ans.q4_3 === 'D' ? 1 : 0);
  gr1 += p4;
  rows.push({
    id: '4',
    gr: 'ГР1',
    got: `1-${mapUk[ans.q4_1] || '—'}, 2-${mapUk[ans.q4_2] || '—'}, 3-${mapUk[ans.q4_3] || '—'}`,
    key: '1-В, 2-А, 3-Г',
    pts: p4,
    max: 3,
  });

  // 5 (ГР2, 2 б.)
  const p5a = ans.q5a === 'B' ? 1 : 0;
  const p5b = ans.q5b === 'A' ? 1 : 0;
  gr2 += p5a + p5b;
  rows.push({
    id: '5а–5б',
    gr: 'ГР2',
    got: `${mapUk[ans.q5a] || '—'}; ${mapUk[ans.q5b] || '—'}`,
    key: '5а-Б; 5б-А',
    pts: p5a + p5b,
    max: 2,
  });

  // 6 (ГР2, 3 б.)
  const p6 = (ans.q6_1 === 'C' ? 1 : 0) + (ans.q6_2 === 'A' ? 1 : 0) + (ans.q6_3 === 'D' ? 1 : 0);
  gr2 += p6;
  rows.push({
    id: '6',
    gr: 'ГР2',
    got: `1-${mapUk[ans.q6_1] || '—'}, 2-${mapUk[ans.q6_2] || '—'}, 3-${mapUk[ans.q6_3] || '—'}`,
    key: '1-В, 2-А, 3-Г',
    pts: p6,
    max: 3,
  });

  // 7 (ГР2, 3 б.)
  const p7 = (ans.q7_1 === 'material' ? 1 : 0) + (ans.q7_2 === 'oral' ? 1 : 0) + (ans.q7_3 === 'visual' ? 1 : 0);
  gr2 += p7;
  const srcUk: Record<string, string> = {
    material: 'Речове',
    written: 'Писемне',
    oral: 'Усне',
    visual: 'Візуальне',
  };
  rows.push({
    id: '7',
    gr: 'ГР2',
    got: `${srcUk[ans.q7_1] || '—'}, ${srcUk[ans.q7_2] || '—'}, ${srcUk[ans.q7_3] || '—'}`,
    key: 'Речове, Усне, Візуальне',
    pts: p7,
    max: 3,
  });

  // 9 (ГР3, 2 б.)
  const c9 = Array.isArray(ans.q9) ? ans.q9 : [];
  const p9 = c9.length <= 2 ? (c9.includes('A') ? 1 : 0) + (c9.includes('C') ? 1 : 0) : 0;
  gr3 += p9;
  rows.push({ id: '9', gr: 'ГР3', got: c9.map((k) => mapUk[k] || k).join(', ') || '—', key: 'А, В', pts: p9, max: 2 });

  // 10 (ГР3, 2 б.)
  const c10 = Array.isArray(ans.q10) ? ans.q10 : [];
  const p10 = c10.length <= 2 ? (c10.includes('A') ? 1 : 0) + (c10.includes('C') ? 1 : 0) : 0;
  gr3 += p10;
  rows.push({ id: '10', gr: 'ГР3', got: c10.map((k) => mapUk[k] || k).join(', ') || '—', key: 'А, В', pts: p10, max: 2 });

  return { rows, gr1, gr2, gr3, totalAuto: gr1 + gr2 + gr3 };
}

export function rawTo12(raw: number): { grade: number; level: string; descriptor: string } {
  if (raw <= 0) {
    return {
      grade: 0,
      level: 'Не виконано',
      descriptor: 'У протоколі фіксується 0 сирих балів і виставляється 1 бал за наявності зданої роботи зі спробою виконання або запис про непроходження оцінювання.',
    };
  }
  const grade = Math.max(1, Math.min(12, Math.floor((raw / 36) * 12 + 0.5)));
  const found = CONVERSION_SCALE.find((item) => item.grade === grade);
  let level = 'Початковий';
  if (grade >= 10) level = 'Високий';
  else if (grade >= 7) level = 'Достатній';
  else if (grade >= 4) level = 'Середній';
  return {
    grade,
    level,
    descriptor: found?.descriptor ?? '',
  };
}

export function simpleChecksum(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return 'CHK-' + Math.abs(hash).toString(16).toUpperCase();
}

export function computeSubmissionChecksum(answers: StudentAnswers, studentName: string): string {
  return simpleChecksum(JSON.stringify(answers) + studentName);
}

export function toRoman(num: number): string {
  if (num <= 0) return '—';
  const pairs: [number, string][] = [
    [100, 'C'],
    [90, 'XC'],
    [50, 'L'],
    [40, 'XL'],
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];
  let n = num;
  let out = '';
  for (const [val, sym] of pairs) {
    while (n >= val) {
      out += sym;
      n -= val;
    }
  }
  return out;
}

export function getCenturyInfo(year: number, era: 'BCE' | 'CE'): {
  centuryNum: number;
  roman: string;
  half: string;
  rangeText: string;
  fullLabel: string;
} {
  const safeYear = Math.max(1, Math.floor(Math.abs(year)));
  const centuryNum = Math.ceil(safeYear / 100);
  const roman = toRoman(centuryNum);
  const startOfCentury = (centuryNum - 1) * 100 + 1;
  const endOfCentury = centuryNum * 100;
  const offset = safeYear - startOfCentury + 1; // 1..100

  let half: string;
  let rangeText: string;
  if (era === 'CE') {
    // 1..50 = перша половина, 51..100 = друга половина (напр., 1700 -> 100 -> 2-га пол. XVII ст.)
    half = offset <= 50 ? 'перша половина' : 'друга половина';
    rangeText = `${startOfCentury}–${endOfCentury} рр. н.е.`;
  } else {
    // До н.е. лік іде у зворотному напрямку: 800–751 = 1-ша пол. VIII ст., 750–701 = 2-га пол. VIII ст.
    half = offset > 50 ? 'перша половина' : 'друга половина';
    rangeText = `${endOfCentury}–${startOfCentury} рр. до н.е.`;
  }

  const eraLabel = era === 'BCE' ? 'до н.е.' : 'н.е.';
  return {
    centuryNum,
    roman,
    half,
    rangeText,
    fullLabel: `${roman} ст. ${eraLabel}, ${half}`,
  };
}

export function calculateYearDistance(
  y1: number,
  era1: 'BCE' | 'CE',
  y2: number,
  era2: 'BCE' | 'CE'
): {
  distance: number;
  crossesBoundary: boolean;
  formula: string;
  explanation: string;
} {
  const a = Math.max(1, Math.floor(Math.abs(y1)));
  const b = Math.max(1, Math.floor(Math.abs(y2)));

  if (era1 !== era2) {
    const bceYear = era1 === 'BCE' ? a : b;
    const ceYear = era1 === 'CE' ? a : b;
    const distance = bceYear + ceYear - 1;
    return {
      distance,
      crossesBoundary: true,
      formula: `${bceYear} + ${ceYear} − 1 = ${distance}`,
      explanation:
        'Події належать до різних ер (до н.е. та н.е.). Оскільки нульового року не існує (після 1 р. до н.е. одразу настає 1 р. н.е.), від суми років обов’язково віднімаємо 1.',
    };
  }

  const maxY = Math.max(a, b);
  const minY = Math.min(a, b);
  const distance = maxY - minY;
  return {
    distance,
    crossesBoundary: false,
    formula: `${maxY} − ${minY} = ${distance}`,
    explanation:
      era1 === 'BCE'
        ? 'Обидві події відбулися до нашої ери. Щоб знайти проміжок між ними, від більшого числа року віднімаємо менше.'
        : 'Обидві події відбулися в нашій ері. Щоб знайти проміжок між ними, від пізнішої дати віднімаємо ранішу.',
  };
}
