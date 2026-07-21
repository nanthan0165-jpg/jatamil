export interface KanaCell {
  rom: string;
  hira: string;
  kata: string;
  ta: string;
}

export interface KanaRow {
  row: string;
  cells: KanaCell[];
}

export const KANA_ROWS: KanaRow[] = [
  {
    row: "Vowels / உயிர் எழுத்துகள் (あ行)",
    cells: [
      { rom: "a", hira: "あ", kata: "ア", ta: "அ" },
      { rom: "i", hira: "い", kata: "イ", ta: "இ" },
      { rom: "u", hira: "う", kata: "ウ", ta: "உ" },
      { rom: "e", hira: "え", kata: "エ", ta: "எ" },
      { rom: "o", hira: "お", kata: "オ", ta: "ஓ" }
    ]
  },
  {
    row: "K-row / க-வரிசை (か行)",
    cells: [
      { rom: "ka", hira: "か", kata: "カ", ta: "க" },
      { rom: "ki", hira: "き", kata: "キ", ta: "கி" },
      { rom: "ku", hira: "く", kata: "ク", ta: "கு" },
      { rom: "ke", hira: "け", kata: "ケ", ta: "கே" },
      { rom: "ko", hira: "こ", kata: "コ", ta: "கோ" }
    ]
  },
  {
    row: "S-row / ச-வரிசை (さ行)",
    cells: [
      { rom: "sa", hira: "さ", kata: "サ", ta: "ச" },
      { rom: "shi", hira: "し", kata: "シ", ta: "ஷி" },
      { rom: "su", hira: "す", kata: "ス", ta: "சு" },
      { rom: "se", hira: "せ", kata: "セ", ta: "சே" },
      { rom: "so", hira: "そ", kata: "ソ", ta: "சோ" }
    ]
  },
  {
    row: "T-row / த-வரிசை (た行)",
    cells: [
      { rom: "ta", hira: "た", kata: "タ", ta: "த" },
      { rom: "chi", hira: "ち", kata: "チ", ta: "சி" },
      { rom: "tsu", hira: "つ", kata: "ツ", ta: "ட்சு" },
      { rom: "te", hira: "て", kata: "テ", ta: "தே" },
      { rom: "to", hira: "と", kata: "ト", ta: "தோ" }
    ]
  },
  {
    row: "N-row / ந-வரிசை (な行)",
    cells: [
      { rom: "na", hira: "な", kata: "ナ", ta: "ன" },
      { rom: "ni", hira: "に", kata: "ニ", ta: "நி" },
      { rom: "nu", hira: "ぬ", kata: "ヌ", ta: "நு" },
      { rom: "ne", hira: "ね", kata: "ネ", ta: "நே" },
      { rom: "no", hira: "の", kata: "ノ", ta: "நோ" }
    ]
  },
  {
    row: "H-row / ஹ-வரிசை (は行)",
    cells: [
      { rom: "ha", hira: "は", kata: "ハ", ta: "ஹ" },
      { rom: "hi", hira: "ひ", kata: "ヒ", ta: "ஹி" },
      { rom: "fu", hira: "ふ", kata: "フ", ta: "ஃபு" },
      { rom: "he", hira: "へ", kata: "ヘ", ta: "ஹே" },
      { rom: "ho", hira: "ほ", kata: "ホ", ta: "ஹோ" }
    ]
  },
  {
    row: "M-row / ம-வரிசை (ま行)",
    cells: [
      { rom: "ma", hira: "ま", kata: "マ", ta: "ம" },
      { rom: "mi", hira: "み", kata: "ミ", ta: "மி" },
      { rom: "mu", hira: "む", kata: "ム", ta: "மு" },
      { rom: "me", hira: "め", kata: "メ", ta: "மே" },
      { rom: "mo", hira: "も", kata: "モ", ta: "மோ" }
    ]
  },
  {
    row: "Y-row / ய-வரிசை (や行)",
    cells: [
      { rom: "ya", hira: "や", kata: "ヤ", ta: "ய" },
      { rom: " ", hira: " ", kata: " ", ta: " " },
      { rom: "yu", hira: "ゆ", kata: "ユ", ta: "யு" },
      { rom: " ", hira: " ", kata: " ", ta: " " },
      { rom: "yo", hira: "よ", kata: "ヨ", ta: "யோ" }
    ]
  },
  {
    row: "R-row / ர-வரிசை (ら行)",
    cells: [
      { rom: "ra", hira: "ら", kata: "ラ", ta: "ர" },
      { rom: "ri", hira: "り", kata: "リ", ta: "ரி" },
      { rom: "ru", hira: "る", kata: "ル", ta: "ரு" },
      { rom: "re", hira: "れ", kata: "レ", ta: "ரே" },
      { rom: "ro", hira: "ろ", kata: "ロ", ta: "ரோ" }
    ]
  },
  {
    row: "W-row / வ-வரிசை (わ行)",
    cells: [
      { rom: "wa", hira: "わ", kata: "ワ", ta: "வ" },
      { rom: " ", hira: " ", kata: " ", ta: " " },
      { rom: " ", hira: " ", kata: " ", ta: " " },
      { rom: " ", hira: " ", kata: " ", ta: " " },
      { rom: "wo", hira: "を", kata: "ヲ", ta: "ஓ" }
    ]
  },
  {
    row: "N / ன் (மூக்கொலி)",
    cells: [
      { rom: "n", hira: "ん", kata: "ン", ta: "ன்" },
      { rom: " ", hira: " ", kata: " ", ta: " " },
      { rom: " ", hira: " ", kata: " ", ta: " " },
      { rom: " ", hira: " ", kata: " ", ta: " " },
      { rom: " ", hira: " ", kata: " ", ta: " " }
    ]
  },
  {
    row: "Dakuten G (が行)",
    cells: [
      { rom: "ga", hira: "が", kata: "ガ", ta: "க" },
      { rom: "gi", hira: "ぎ", kata: "ギ", ta: "கி" },
      { rom: "gu", hira: "ぐ", kata: "グ", ta: "கு" },
      { rom: "ge", hira: "げ", kata: "ゲ", ta: "கே" },
      { rom: "go", hira: "ご", kata: "ゴ", ta: "கோ" }
    ]
  },
  {
    row: "Dakuten Z (ざ行)",
    cells: [
      { rom: "za", hira: "ざ", kata: "ザ", ta: "ஜ" },
      { rom: "ji", hira: "じ", kata: "ジ", ta: "ஜி" },
      { rom: "zu", hira: "ず", kata: "ズ", ta: "ஜு" },
      { rom: "ze", hira: "ぜ", kata: "ゼ", ta: "ஜே" },
      { rom: "zo", hira: "ぞ", kata: "ゾ", ta: "ஜோ" }
    ]
  },
  {
    row: "Dakuten D (だ行)",
    cells: [
      { rom: "da", hira: "だ", kata: "ダ", ta: "ட" },
      { rom: "di", hira: "ぢ", kata: "ヂ", ta: "டி" },
      { rom: "du", hira: "づ", kata: "ヅ", ta: "டு" },
      { rom: "de", hira: "で", kata: "デ", ta: "டே" },
      { rom: "do", hira: "ど", kata: "ド", ta: "டோ" }
    ]
  },
  {
    row: "Dakuten B (ば行)",
    cells: [
      { rom: "ba", hira: "ば", kata: "バ", ta: "ப" },
      { rom: "bi", hira: "び", kata: "ビ", ta: "பி" },
      { rom: "bu", hira: "ぶ", kata: "ブ", ta: "பு" },
      { rom: "be", hira: "べ", kata: "ベ", ta: "பே" },
      { rom: "bo", hira: "ぼ", kata: "ボ", ta: "போ" }
    ]
  },
  {
    row: "Handakuten P (ぱ行)",
    cells: [
      { rom: "pa", hira: "ぱ", kata: "パ", ta: "ப" },
      { rom: "pi", hira: "ぴ", kata: "ピ", ta: "பி" },
      { rom: "pu", hira: "ぷ", kata: "プ", ta: "பு" },
      { rom: "pe", hira: "ぺ", kata: "ペ", ta: "பே" },
      { rom: "po", hira: "ぽ", kata: "ポ", ta: "போ" }
    ]
  }
];

export const KANA_COMBOS = [
  { rom: "kya", hira: "きゃ", kata: "キャ" },
  { rom: "kyu", hira: "きゅ", kata: "キュ" },
  { rom: "kyo", hira: "きょ", kata: "キョ" },
  { rom: "sha", hira: "しゃ", kata: "シャ" },
  { rom: "shu", hira: "しゅ", kata: "シュ" },
  { rom: "sho", hira: "しょ", kata: "ショ" },
  { rom: "cha", hira: "ちゃ", kata: "チャ" },
  { rom: "chu", hira: "ちゅ", kata: "チュ" },
  { rom: "cho", hira: "ちょ", kata: "チョ" },
  { rom: "nya", hira: "にゃ", kata: "ニャ" },
  { rom: "nyu", hira: "にゅ", kata: "ニュ" },
  { rom: "nyo", hira: "にょ", kata: "ニョ" },
  { rom: "hya", hira: "ひゃ", kata: "ヒャ" },
  { rom: "hyu", hira: "ひゅ", kata: "ヒュ" },
  { rom: "hyo", hira: "ひょ", kata: "ヒョ" },
  { rom: "mya", hira: "みゃ", kata: "ミャ" },
  { rom: "myu", hira: "みゅ", kata: "ミュ" },
  { rom: "myo", hira: "みょ", kata: "ミョ" },
  { rom: "rya", hira: "りゃ", kata: "リャ" },
  { rom: "ryu", hira: "りゅ", kata: "リュ" },
  { rom: "ryo", hira: "りょ", kata: "リョ" },
  { rom: "gya", hira: "ぎゃ", kata: "ギャ" },
  { rom: "gyu", hira: "ぎゅ", kata: "ギュ" },
  { rom: "gyo", hira: "ぎょ", kata: "ギョ" },
  { rom: "ja", hira: "じゃ", kata: "ジャ" },
  { rom: "ju", hira: "じゅ", kata: "ジュ" },
  { rom: "jo", hira: "じょ", kata: "ジョ" },
  { rom: "bya", hira: "びゃ", kata: "ビャ" },
  { rom: "byu", hira: "びゅ", kata: "ビュ" },
  { rom: "byo", hira: "びょ", kata: "ビョ" },
  { rom: "pya", hira: "ぴゃ", kata: "ピャ" },
  { rom: "pyu", hira: "ぴゅ", kata: "ピュ" },
  { rom: "pyo", hira: "ぴょ", kata: "ピョ" }
];
