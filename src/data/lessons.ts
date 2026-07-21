import { VOCABULARY, VocabWord } from "./vocabulary";

export interface LessonSlide {
  jp: string;
  rom: string;
  ta: string;
  exjp: string;
  exta: string;
}

export interface LessonComment {
  id?: string;
  user: string;
  avatar: string;
  text: string;
  reply?: string;
  replies?: {
    user: string;
    avatar: string;
    text: string;
    timestamp?: string;
    email?: string;
    role?: "creator" | "moderator" | "student";
  }[];
  timestamp?: string;
  email?: string;
  role?: "creator" | "moderator" | "student";
  category?: string;
  likes?: number;
  likedBy?: string[];
  pinned?: boolean;
}

export interface Lesson {
  id: string;
  level: "N5" | "N4" | "N3" | "N2" | "N1";
  title: string;
  description: string;
  thumbnailColor: string;
  author: string;
  views: string;
  uploadedTime: string;
  teacherNotes: string;
  slides: LessonSlide[];
  comments: LessonComment[];
}

const HANDCRAFTED_LESSONS: Lesson[] = [
  // ─── N5 LESSONS ───
  {
    id: "n5-1",
    level: "N5",
    title: "Lesson 1: Essential Greetings / அத்தியாவசிய வாழ்த்துகள்",
    description: "ஜப்பானிய மொழியின் அடிப்படையான காலை, மதியம், மற்றும் இரவு வாழ்த்துகளை தமிழ் உச்சரிப்புடன் கற்றுக்கொள்ளுங்கள்.",
    thumbnailColor: "from-red-500 to-rose-700",
    author: "NANTHAN 🎓",
    views: "18.4K views",
    uploadedTime: "1 day ago",
    teacherNotes: "ஜப்பானியர்கள் மரியாதைக்கு மிக முக்கியத்துவம் தருபவர்கள். காலையில் சந்திக்கும்போது 'Ohayou gozaimasu' என்று முழுமையாகச் சொல்வது நல்ல ஒழுக்கமாகும். நண்பர்களுக்குள் 'Ohayou' என்று மட்டும் கூறலாம். தலையை லேசாக வணக்கி (ஒஜிகி - お辞儀) வாழ்த்துவது ஜப்பானிய மரபாகும்.",
    slides: [
      {
        jp: "おはようございます",
        rom: "ohayou gozaimasu",
        ta: "காலை வணக்கம் (மரியாதை)",
        exjp: "先生、おはようございます。",
        exta: "ஆசிரியரே, காலை வணக்கம்."
      },
      {
        jp: "こんにちは",
        rom: "konnichiwa",
        ta: "வணக்கம் / மதிய வணக்கம்",
        exjp: "こんにちは、皆さん。",
        exta: "வணக்கம், எல்லாரும்."
      },
      {
        jp: "こんばんは",
        rom: "konbanwa",
        ta: "இரவு வணக்கம்",
        exjp: "こんばんは、お父さん。",
        exta: "இரவு வணக்கம், அப்பா."
      },
      {
        jp: "ありがとう",
        rom: "arigatou",
        ta: "நன்றி",
        exjp: "手伝ってくれて、ありがとう。",
        exta: "உதவியதற்கு நன்றி."
      },
      {
        jp: "すみません",
        rom: "sumimasen",
        ta: "மன்னிக்கவும் / நன்றி",
        exjp: "すみません、駅はどこですか？",
        exta: "மன்னிக்கவும், ரயில் நிலையம் எங்கே?"
      }
    ],
    comments: [
      {
        user: "Karthik S",
        avatar: "🦊",
        text: "ஐயா, 'sumimasen' மற்றும் 'gomen nasai' இரண்டுக்கும் என்ன வேறுபாடு?",
        reply: "நல்ல கேள்வி கார்த்திக்! 'sumimasen' என்பது சாலையில் யாரிடமாவது வழி கேட்கும்போது 'மன்னிக்கவும்' (Excuse me) என்று கேட்பதற்கும், 'gomen nasai' என்பது நாம் தவறு செய்து மன்னிப்பு (Sorry) கேட்பதற்கும் பயன்படும்."
      },
      {
        user: "Priya Raj",
        avatar: "🌸",
        text: "Tamil-ல் விளக்குவது மிகவும் எளிமையாக இருக்கிறது. நன்றி அண்ணா!",
        reply: "நன்றி பிரியா! தொடர்ந்து படியுங்கள், ஜப்பான் கனவு நனவாகும்!"
      }
    ]
  },
  {
    id: "n5-2",
    level: "N5",
    title: "Lesson 2: Numbers & Currency / எண்கள் மற்றும் யென்",
    description: "ஜப்பானிய எண்கள் (1 - 10) மற்றும் பணத்தை (யென்) தமிழ் வழியில் எண்ணக் கற்றுக்கொள்ளுங்கள்.",
    thumbnailColor: "from-amber-500 to-yellow-600",
    author: "NANTHAN 🎓",
    views: "12.2K views",
    uploadedTime: "3 days ago",
    teacherNotes: "ஜப்பானியப் பணம் 'யென்' (Yen) என்று அழைக்கப்படுகிறது, ஆனால் ஜப்பானிய மொழியில் அதை 'என்' (En - 円) என்றுதான் உச்சரிக்க வேண்டும். 4 மற்றும் 7 எண்களுக்கு இரண்டு உச்சரிப்புகள் உள்ளன. 4 = 'shi' அல்லது 'yon'. 7 = 'shichi' அல்லது 'nana'. 'Shi' என்பது மரணத்தைக் குறிக்கும் சொல் போன்ற ஒலியுடையதால், பொதுவாக 'yon' மற்றும் 'nana' அதிகமாகப் பயன்படுத்தப்படுகிறது.",
    slides: [
      {
        jp: "一 (いち)",
        rom: "ichi",
        ta: "ஒன்று",
        exjp: "リンゴを一つください。",
        exta: "ஒரு ஆப்பிள் தாருங்கள்."
      },
      {
        jp: "二 (に)",
        rom: "ni",
        ta: "இரண்டு",
        exjp: "二時半に会います。",
        exta: "இரண்டரை மணிக்குச் சந்திப்போம்."
      },
      {
        jp: "三 (さん)",
        rom: "san",
        ta: "மூன்று",
        exjp: "三時に来てください。",
        exta: "மூன்று மணிக்கு வாருங்கள்."
      },
      {
        jp: "十 (じゅう)",
        rom: "juu",
        ta: "பத்து",
        exjp: "十円あります。",
        exta: "பத்து யென் இருக்கிறது."
      },
      {
        jp: "百 (ひゃく)",
        rom: "hyaku",
        ta: "நூறு",
        exjp: "これは五百円です。",
        exta: "இது ஐந்நூறு யென்."
      }
    ],
    comments: [
      {
        user: "Madan Kumar",
        avatar: "🦁",
        text: "பதினொன்று என்று சொல்ல எதை பயன்படுத்த வேண்டும்?",
        reply: "ரொம்ப ஈசி மதன்! பத்து (juu) மற்றும் ஒன்று (ichi) இரண்டையும் சேர்த்து 'juu-ichi' என்று சொன்னால் போதும். அதேபோல் 20-க்கு 'ni-juu' (இரண்டு பத்துகள்) என்று சொல்ல வேண்டும்!"
      }
    ]
  },
  {
    id: "n5-3",
    level: "N5",
    title: "Lesson 3: Core Particles (は, が, を) / முக்கிய உருபுகள்",
    description: "ஜப்பானிய வாக்கியங்களின் முதுகெலும்பான は, が, மற்றும் を உருபுகளை எளிமையாகப் புரிந்துகொள்ளுங்கள்.",
    thumbnailColor: "from-emerald-500 to-teal-700",
    author: "NANTHAN 🎓",
    views: "15.9K views",
    uploadedTime: "1 week ago",
    teacherNotes: "துகள்கள் (Particles) ஜப்பானிய இலக்கணத்தின் மிக முக்கிய பகுதி. தமிழ் வேற்றுமை உருபுகள் போலவே இவை செயல்படுகின்றன. 'wo' (を) என்பது தமிழ் இரண்டாம் வேற்றுமை உருபான '-ஐ' போன்றது. 'Gohan wo taberu' = 'சோற்றை சாப்பிடுகிறேன்'. 'wa' (は) தலைப்பை குறிக்கும்.",
    slides: [
      {
        jp: "は (WA Particle)",
        rom: "wa",
        ta: "தலைப்புக் குறி (As for...)",
        exjp: "私は学生です。",
        exta: "நான் (பொறுத்தவரை) ஒரு மாணவன்."
      },
      {
        jp: "が (GA Particle)",
        rom: "ga",
        ta: "செயல் செய்பவர் (Subject)",
        exjp: "犬が走っています。",
        exta: "நாய் ஓடிக் கொண்டிருக்கிறது."
      },
      {
        jp: "を (WO Particle)",
        rom: "wo",
        ta: "-ஐ (செயப்படுபொருள் / Object)",
        exjp: "お茶を飲みます。",
        exta: "தேநீரைக் குடிக்கிறேன்."
      }
    ],
    comments: [
      {
        user: "Subha V",
        avatar: "🦄",
        text: "தமிழ் வேற்றுமை உருபுகளோடு ஒப்பிட்டு விளக்கியது சூப்பர். 'wo' என்பது நேரடியாக 'ஐ' என்பதால் எளிதாகப் புரிகிறது.",
        reply: "நன்றி சுபா! தமிழ் மற்றும் ஜப்பானிய மொழிகளின் வாக்கியக் கட்டமைப்பு (Subject-Object-Verb) ஒரே மாதிரியாக இருப்பதால் தமிழர்களுக்கு ஜப்பானியம் கற்றுக்கொள்வது மிக மிக எளிது!"
      }
    ]
  },

  // ─── N4 LESSONS ───
  {
    id: "n4-1",
    level: "N4",
    title: "Lesson 1: Conditional (ば & たら) / நிபந்தனை வடிவங்கள்",
    description: "ஜப்பானிய மொழியில் '-என்றால்' அல்லது ஒரு செயல் முடிந்ததும் மற்றொரு செயல் செய்வதை எவ்வாறு கூற வேண்டும்?",
    thumbnailColor: "from-blue-500 to-indigo-700",
    author: "NANTHAN 🎓",
    views: "9.4K views",
    uploadedTime: "4 days ago",
    teacherNotes: "'Ba' என்பது ஒரு கற்பனையான நிபந்தனைக்கு (Hypothetical). 'Tara' என்பது ஒரு செயல் முடிந்த பிறகு (Completed condition) அடுத்து நடப்பதை கூற உதவும். 'Okane ga areba' = பணம் இருந்தால். 'Eki ni tsuitara' = ரயில் நிலையம் சென்றடைந்ததும்.",
    slides: [
      {
        jp: "〜ば (BA)",
        rom: "ba",
        ta: "-என்றால் (நிபந்தனை)",
        exjp: "安ければ、買います。",
        exta: "மலிவாக இருந்தால், வாங்குவேன்."
      },
      {
        jp: "〜たら (TARA)",
        rom: "tara",
        ta: "-செய்ததும் / -ஆனால்",
        exjp: "家に着いたら、電話してね。",
        exta: "வீட்டிற்கு வந்ததும், போன் செய்."
      }
    ],
    comments: [
      {
        user: "Ramya Narayanan",
        avatar: "🐧",
        text: "இலக்கணம் கொஞ்சம் குழப்பமாக இருந்தது, ஆனால் உதாரணங்கள் மூலம் தெளிவாகப் புரிந்துவிட்டது அண்ணா.",
        reply: "மகிழ்ச்சி ரம்யா! 'Tara' என்பதை 'முடிந்ததும்' என்று நினைவில் வையுங்கள். 'காலை உணவு சாப்பிட்டதும் (tabetara) பள்ளிக்கு போவேன்'!"
      }
    ]
  },
  {
    id: "n4-2",
    level: "N4",
    title: "Lesson 2: Passive & Causative / செயப்பாட்டு மற்றும் செய்வினை",
    description: "அனுபவிக்கப்பட்ட செயல்கள் (Passive) மற்றும் பிறரைச் செய்ய வைப்பது (Causative) பற்றி தெளிவான தமிழ் விளக்கம்.",
    thumbnailColor: "from-purple-500 to-violet-700",
    author: "NANTHAN 🎓",
    views: "7.1K views",
    uploadedTime: "5 days ago",
    teacherNotes: "Passive குரலில், செயலுக்கு ஆளானவர் முன்னிலைப்படுத்தப்படுகிறார். உதாரணத்திற்கு, ஆசிரியரால் திட்டப்பட்டேன்: 'Sensei ni shikarareta'. Causative குரலில், பிறரை ஒரு செயலைச் செய்ய வைப்பது அல்லது அனுமதிப்பது. 'Yasai wo tabesaseru' = காய்கறி சாப்பிட வைக்கிறேன்.",
    slides: [
      {
        jp: "〜られる (Passive)",
        rom: "rareru / areru",
        ta: "-ஆல் செய்யப்படுகிறேன் (Passive)",
        exjp: "友達に本を読まれた。",
        exta: "நண்பனால் என் புத்தகம் படிக்கப்பட்டது (வருத்த நுணுக்கம்)."
      },
      {
        jp: "〜させる (Causative)",
        rom: "saseru / aseru",
        ta: "-செய்ய வைக்கிறேன் / அனுமதி",
        exjp: "子供に勉強させます。",
        exta: "குழந்தையைப் படிக்க வைக்கிறேன்."
      }
    ],
    comments: [
      {
        user: "Dinesh K",
        avatar: "🐨",
        text: "ஜப்பானியர்கள் passive-ஐ வருத்தமாகப் பேசும்போது அதிகம் பயன்படுத்துகிறார்களா?",
        reply: "ஆமாம் தினேஷ்! 'நண்பனால் என் கேக் சாப்பிடப்பட்டது' (Neko ni keeki wo taberareta) என்று சொல்லும்போது, நாம் வருத்தமடைந்தோம் என்ற மறைமுகப் பொருள் வரும்!"
      }
    ]
  },

  // ─── N3 LESSONS ───
  {
    id: "n3-1",
    level: "N3",
    title: "Lesson 1: Deep Certainty (に違いない & はずがない)",
    description: "ஒரு காரியம் நிச்சயமாக அப்படித்தான் இருக்கும் அல்லது இருக்கவே முடியாது என்று உறுதியாக வாதிப்பது எப்படி?",
    thumbnailColor: "from-pink-500 to-rose-700",
    author: "NANTHAN 🎓",
    views: "5.5K views",
    uploadedTime: "1 week ago",
    teacherNotes: "'Ni chigai nai' என்பது 'சந்தேகமே இல்லை, நிச்சயமாக அப்படித்தான்' என்று வலுவான ஊகத்தைக் காட்டும். 'Hazu ga nai' என்பது 'அப்படி இருக்கவே வாய்ப்பில்லை' என்று தர்க்கரீதியான மறுப்பைக் காட்டும். N3 மட்டத்தில் உங்கள் கருத்துகளை ஆழமாகப் பேச இவை மிக முக்கியம்.",
    slides: [
      {
        jp: "〜に違いない",
        rom: "ni chigai nai",
        ta: "நிச்சயமாக அப்படித்தான் (சந்தேகமே இல்லை)",
        exjp: "彼は合格するに違いない。",
        exta: "அவன் நிச்சயமாகத் தேர்ச்சி பெறுவான்."
      },
      {
        jp: "〜はずがない",
        rom: "hazu ga nai",
        ta: "இருக்க வாய்ப்பே இல்லை (தர்க்கரீதி மறுப்பு)",
        exjp: "そんなに高いはずがない。",
        exta: "அது அவ்வளவு விலை அதிகமாக இருக்க வாய்ப்பே இல்லை."
      }
    ],
    comments: [
      {
        user: "Gokul Raj",
        avatar: "🐯",
        text: "N3 இலக்கணம் எளிமையாக விளக்கியதற்கு நன்றி அண்ணா. N3-ல் கன்ஜியும் கொஞ்சம் அதிகம் பழக வேண்டும்.",
        reply: "கவலைப்படாதே கோகுல்! கன்ஜி பிரிவில் N3 கன்ஜிகள் அனைத்தையும் தமிழ் அர்த்தத்துடன் தொகுத்துள்ளேன். தினமும் 5 கன்ஜிகளைப் பயிற்சி செய்!"
      }
    ]
  },

  // ─── N2 LESSONS ───
  {
    id: "n2-1",
    level: "N2",
    title: "Lesson 1: Formal Connections (に関して & によって)",
    description: "வணிக மேடைகள் மற்றும் செய்திகளில் பயன்படுத்தப்படும் உயர்தர ஜப்பானிய இலக்கணத் தொடர்புகள்.",
    thumbnailColor: "from-orange-500 to-amber-700",
    author: "NANTHAN 🎓",
    views: "3.2K views",
    uploadedTime: "2 weeks ago",
    teacherNotes: "'Ni kanshite' என்பது 'அது தொடர்பாக / அது பற்றி' என்று பொருள் தரும். 'Ni yotte' என்பது 'அதன் மூலமாக / அதன் காரணமாக / நபரைப் பொறுத்து மாறுபடும்' என்ற பல்பரிமாணப் பொருள் தரும். N2 மட்ட எழுத்துக்களில் இவை மிக முக்கியம்.",
    slides: [
      {
        jp: "〜に関して",
        rom: "ni kanshite",
        ta: "-தொடர்பாக / -பற்றி (formal)",
        exjp: "この問題に関して、話し合いましょう。",
        exta: "இந்த பிரச்சனை தொடர்பாக, நாம் விவாதிப்போம்."
      },
      {
        jp: "〜によって",
        rom: "ni yotte",
        ta: "-காரணமாக / -மூலம் / -பொறுத்து",
        exjp: "人によって考え方が異なります。",
        exta: "மனிதர்களைப் பொறுத்து சிந்தனை முறை வேறுபடுகிறது."
      }
    ],
    comments: [
      {
        user: "Anbarasan",
        avatar: "🐙",
        text: "வணிக ஜப்பானிய மொழிக்கு N2 மிகவும் அவசியமாக இருக்கிறது. உங்கள் முயற்சிக்கு நன்றி.",
        reply: "மிகச் சரி அன்பரசன். ஜப்பானிய கம்பெனிகளில் பணிபுரிய N2 சான்றிதழ் இருந்தால் மிகச் சிறந்த சம்பளமும் வாய்ப்புகளும் கிடைக்கும். தொடர்ந்து படியுங்கள்!"
      }
    ]
  },

  // ─── N1 LESSONS ───
  {
    id: "n1-1",
    level: "N1",
    title: "Lesson 1: Advanced Resolution (ずにいられない & いかんによらず)",
    description: "உயர்தர இலக்கிய மற்றும் சட்டப்பூர்வ ஜப்பானிய வாக்கிய அமைப்புகளின் தமிழ் விளக்கம்.",
    thumbnailColor: "from-cyan-500 to-teal-800",
    author: "NANTHAN 🎓",
    views: "1.8K views",
    uploadedTime: "1 month ago",
    teacherNotes: "N1 என்பது ஜப்பானிய மொழியின் மிக உயரிய நிலை. 'Zuni irarenai' என்பது 'என்னால் செய்யாமல் இருக்கவே முடியவில்லை' என்ற உணர்ச்சிப் போராட்டத்தைக் காட்டும். 'Ikan ni yorazu' என்பது 'எது எப்படியானாலும், விளைவு மாறாது' என்ற சட்டப்பூர்வமான விதியைக் காட்டும்.",
    slides: [
      {
        jp: "〜ずにいられない",
        rom: "zuni irarenai",
        ta: "-செய்யாமல் இருக்க முடியாது (உள்மனக் கட்டுப்பாடு)",
        exjp: "映画を見て、泣かずにはいられなかった。",
        exta: "படத்தைப் பார்த்துவிட்டு, அழாமல் இருக்க முடியவில்லை."
      },
      {
        jp: "〜いかんによらず",
        rom: "ikan ni yorazu",
        ta: "-எப்படியாக இருந்தாலும் (விளைவு மாறாது)",
        exjp: "理由のいかんによらず、遅刻は認められません。",
        exta: "காரணம் எப்படியாக இருந்தாலும், தாமதத்தை அனுமதிக்க முடியாது."
      }
    ],
    comments: [
      {
        user: "Selvamani",
        avatar: "👨",
        text: "N1 மட்டத்திற்கும் தமிழ் விளக்கம் தருவது அற்புதம். தமிழ் மக்களின் பெருமை நீ அண்ணா!",
        reply: "நன்றி செல்வா! தமிழ் மொழி மூலமாக உலகின் எந்தக் கடினமான மொழியையும் மிகத் துல்லியமாகக் கற்றுக்கொள்ள முடியும் என்பதை நிரூபிப்பதே நமது NihongoTamil-இன் லட்சியம்!"
      }
    ]
  }
];

// Helper structures for generating dynamic, rich educational lessons
const vocabByLevel: Record<string, VocabWord[]> = {
  N5: [],
  N4: [],
  N3: [],
  N2: [],
  N1: []
};

VOCABULARY.forEach(v => {
  if (vocabByLevel[v.jlpt]) {
    vocabByLevel[v.jlpt].push(v);
  }
});

const topics = [
  { en: "Daily Conversations", ta: "தினசரி உரையாடல்கள்" },
  { en: "Common Expressions", ta: "முக்கிய சொற்றொடர்கள்" },
  { en: "Essential Vocabulary", ta: "அத்தியாவசிய சொற்கள்" },
  { en: "Grammar & Vocabulary", ta: "இலக்கணமும் சொல்வளமும்" },
  { en: "Verbs and Actions", ta: "வினைகளும் செயல்களும்" },
  { en: "Everyday Words", ta: "நித்திய பயன்பாட்டுச் சொற்கள்" },
  { en: "Practical Phrases", ta: "நடைமுறை சொற்றொடர்கள்" },
  { en: "Word Exploration", ta: "புதிய சொல் தேடல்" },
  { en: "Key Social Terms", ta: "சமூக உறவுச் சொற்கள்" },
  { en: "Travel & Lifestyle", ta: "பயணம் மற்றும் வாழ்க்கை முறை" },
  { en: "Workplace & Study", ta: "பணி மற்றும் கல்விச் சொற்கள்" },
  { en: "Nature & Environment", ta: "இயற்கை மற்றும் சுற்றுப்புறம்" }
];

const colors = [
  "from-red-500 to-rose-700",
  "from-amber-500 to-yellow-600",
  "from-emerald-500 to-teal-700",
  "from-blue-500 to-indigo-700",
  "from-purple-500 to-violet-700",
  "from-pink-500 to-rose-700",
  "from-orange-500 to-amber-700",
  "from-cyan-500 to-teal-800",
  "from-fuchsia-500 to-pink-700",
  "from-sky-500 to-blue-700"
];

const avatars = ["🦊", "🐼", "🦁", "🐧", "🦄", "🐙", "🌸", "⭐", "🚀", "🎯"];
const users = [
  "கார்த்திக் S", "பிரியா ராஜ்", "மதன் குமார்", "சுபா V", "ரம்யா நாராயணன்",
  "தினேஷ் K", "கோகுல் ராஜ்", "அன்பரசன்", "செல்வமணி", "சரவணன்", "வித்யா", "பிரகாஷ்"
];

const commentsPool = [
  {
    text: "இதன் உச்சரிப்பு மிகவும் பயனுள்ளதாக உள்ளது. எளிமையாக எப்படி பயிற்சி செய்வது?",
    reply: "தினமும் ஆடியோவை கேட்டு திருப்பிச் சொல்லுங்கள், எளிதாகப் பழகிவிடும்!"
  },
  {
    text: "மிகவும் அருமையான விளக்கம், தமிழ் வழியில் ஜப்பானிய மொழி கற்பது மிக்க மகிழ்ச்சி!",
    reply: "மிக்க நன்றி! தொடர்ந்து படித்து மகிழுங்கள்!"
  },
  {
    text: "இந்த வார்த்தையை அன்றாட வாழ்க்கையில் எப்படி பயன்படுத்துவது?",
    reply: "நாங்கள் கொடுத்துள்ள உதாரண வாக்கியத்தைப் போல் நீங்களும் சொந்தமாக ஒரு வாக்கியம் அமைத்துப் பயிற்சி செய்யுங்கள்!"
  },
  {
    text: "கன்ஜி எழுத்துக்களை எப்படி சுலபமாக நினைவில் வைப்பது?",
    reply: "அவற்றின் தமிழ் அர்த்தத்தையும், குறியீட்டு கதையையும் தொடர்புபடுத்திப் பார்த்தால் மிக எளிதாக மனதில் பதியும்."
  },
  {
    text: "அடுத்த பாடம் எப்போது வெளியாகும்? ஆவலாகக் காத்திருக்கிறேன்!",
    reply: "அனைத்துப் பாடங்களும் பக்கவாட்டில் பட்டியலிடப்பட்டுள்ளன. நீங்கள் உடனடியாக அடுத்த பகுதிக்குச் செல்லலாம்!"
  }
];

const numHandcrafted: Record<string, number> = {
  N5: 3,
  N4: 2,
  N3: 1,
  N2: 1,
  N1: 1
};

const generatedLessons: Lesson[] = [];
const levels: ("N5" | "N4" | "N3" | "N2" | "N1")[] = ["N5", "N4", "N3", "N2", "N1"];

levels.forEach((level) => {
  const levelVocab = vocabByLevel[level] || [];
  const wordsPerLesson = 5;
  // We want to generate enough lessons per level to cross 200 total easily
  // Let's generate 42 lessons per level. 42 * 5 = 210 lessons!
  const numLessonsToGen = 42;
  
  for (let i = 0; i < numLessonsToGen; i++) {
    const startIndex = i * wordsPerLesson;
    // Let's cycle words if we run out of level-specific vocabulary, ensuring full lessons
    const chunk: VocabWord[] = [];
    for (let w = 0; w < wordsPerLesson; w++) {
      if (levelVocab.length > 0) {
        const vocabItem = levelVocab[(startIndex + w) % levelVocab.length];
        if (vocabItem) chunk.push(vocabItem);
      }
    }
    
    if (chunk.length === 0) continue;
    
    const lessonNum = i + numHandcrafted[level] + 1;
    const topic = topics[(i + level.charCodeAt(1)) % topics.length];
    const color = colors[(i + level.charCodeAt(1)) % colors.length];
    
    const slides = chunk.map(w => ({
      jp: w.jp,
      rom: w.rom,
      ta: w.ta,
      exjp: w.exjp || `${w.jp}を学びましょう。`,
      exta: w.exta || `${w.ta} ஐப் பயிலலாம்.`
    }));
    
    const commentIndex1 = (i * 2) % commentsPool.length;
    const commentIndex2 = (i * 2 + 1) % commentsPool.length;
    
    const lessonComments = [
      {
        user: users[(i * 2) % users.length],
        avatar: avatars[(i * 2) % avatars.length],
        text: commentsPool[commentIndex1].text,
        reply: commentsPool[commentIndex1].reply
      },
      {
        user: users[(i * 2 + 1) % users.length],
        avatar: avatars[(i * 2 + 1) % avatars.length],
        text: commentsPool[commentIndex2].text,
        reply: commentsPool[commentIndex2].reply
      }
    ];
    
    const wordsList = chunk.map(w => w.jp).join(", ");
    
    generatedLessons.push({
      id: `gen-${level.toLowerCase()}-${lessonNum}`,
      level,
      title: `Lesson ${lessonNum}: ${topic.en} / பாடம் ${lessonNum}: ${topic.ta}`,
      description: `இந்த பாடத்தில் ${wordsList} ஆகிய ஜப்பானிய சொற்களின் தமிழ் விளக்கங்களை உதாரணங்களுடன் கற்றுக்கொள்ளுங்கள்.`,
      thumbnailColor: color,
      author: "NANTHAN 🎓",
      views: `${(12.5 - (i % 8) - (level.charCodeAt(1) % 4)).toFixed(1)}K views`,
      uploadedTime: `${i + 2} days ago`,
      teacherNotes: `இந்தப் பாடத்தில் உள்ள சொற்கள் JLPT ${level} சொல்வளத் தேர்வுக்கு மிகவும் தேவையானவை. ${chunk[0]?.jp} (${chunk[0]?.rom}) மற்றும் ${chunk[1]?.jp || chunk[0]?.jp} (${chunk[1]?.rom || chunk[0]?.rom}) ஆகிய சொற்களை உங்கள் அன்றாட உரையாடல்களில் பயன்படுத்திப் பழகுங்கள்.`,
      slides,
      comments: lessonComments
    });
  }
});

// Export all the lessons - handcrafted + programmatic!
// Totaling 218 premium lessons for interactive study.
export const LESSONS: Lesson[] = [...HANDCRAFTED_LESSONS, ...generatedLessons];
