export interface GrammarMapping {
  s: string;
  d: string;
}

export interface GrammarExample {
  jp: string;
  rom: string;
  ta: string;
}

export interface GrammarPoint {
  sym: string;
  name: string;
  fn: string;
  jlpt: "N5" | "N4" | "N3" | "N2" | "N1";
  col: string;
  desc: string;
  maps: GrammarMapping[];
  exs: GrammarExample[];
}

export const GRAMMAR: GrammarPoint[] = [
  // ─── N5 LEVEL (10 Key Grammar Points) ───
  {
    sym: "は",
    name: "WA Particle",
    fn: "Topic Marker / தலைப்பு குறி",
    jlpt: "N5",
    col: "#EF4444",
    desc: "வாக்கியத்தின் முதன்மை தலைப்பை குறிக்கும். 'எதைப் பற்றி பேசுகிறோம்' என்று காட்டும். தமிழில் 'பொறுத்தவரை' அல்லது 'என்னவென்றால்...' என்று பொருள் கொள்ளலாம்.",
    maps: [
      { s: "பொதுவான தலைப்பு", d: "As for... / Speaking of..." }
    ],
    exs: [
      { jp: "私は学生です。", rom: "Watashi wa gakusei desu.", ta: "நான் (பொறுத்தவரை) ஒரு மாணவன்." },
      { jp: "日本はきれいです。", rom: "Nihon wa kirei desu.", ta: "ஜப்பான் (பொறுத்தவரை) அழகானது." }
    ]
  },
  {
    sym: "が",
    name: "GA Particle",
    fn: "Subject Marker / செயல் செய்பவர் குறி",
    jlpt: "N5",
    col: "#3B82F6",
    desc: "வாக்கியத்தில் செயல் செய்பவரை (Subject) நேரடியாக சுட்டிக்காட்டும். தமிழில் பெரும்பாலும் எழுவாய் வேற்றுமையில் வரும்.",
    maps: [
      { s: "செயல் செய்பவர்", d: "Specific subject of action" }
    ],
    exs: [
      { jp: "猫が魚を食べます。", rom: "Neko ga sakana wo tabemasu.", ta: "பூனை மீனை சாப்பிடுகிறது." },
      { jp: "誰が来ましたか？", rom: "Dare ga kimashita ka?", ta: "யார் வந்தார்?" }
    ]
  },
  {
    sym: "を",
    name: "WO Particle",
    fn: "Object Marker / செயப்படுபொருள் குறி",
    jlpt: "N5",
    col: "#F59E0B",
    desc: "நேரடி செயப்படுபொருளை (Direct Object) குறிக்கும். தமிழ் இலக்கணத்தில் உள்ள இரண்டாம் வேற்றுமை உருபான '-ஐ' என்பதற்கு இது நேரடி சமானம் ஆகும்.",
    maps: [
      { s: "-ஐ (இரண்டாம் வேற்றுமை)", d: "Direct object of the verb" }
    ],
    exs: [
      { jp: "水を飲みます。", rom: "Mizu wo nomimasu.", ta: "தண்ணீரை குடிக்கிறேன்." },
      { jp: "本を読みます。", rom: "Hon wo yomimasu.", ta: "புத்தகத்தை படிக்கிறேன்." }
    ]
  },
  {
    sym: "に",
    name: "NI Particle",
    fn: "Location / Time / Destination / ஏழாம் வேற்றுமை",
    jlpt: "N5",
    col: "#10B981",
    desc: "திசை (-க்கு), இடம் (-இல்), மற்றும் நேரத்தைக் குறிக்கப் பயன்படும். தமிழ் இலக்கணத்தில் நான்காம் மற்றும் ஏழாம் வேற்றுமை உருபுகள் போன்றது.",
    maps: [
      { s: "-க்கு (திசை)", d: "To / Destination" },
      { s: "-இல் / -இடம் (இடம்)", d: "At / In / Location" },
      { s: "நேரம் + に", d: "At (specific time) e.g., 7- மணிக்கு" }
    ],
    exs: [
      { jp: "日本に行きます。", rom: "Nihon ni ikimasu.", ta: "ஜப்பானுக்குச் செல்கிறேன்." },
      { jp: "部屋に猫がいます。", rom: "Heya ni neko ga imasu.", ta: "அறையில் பூனை இருக்கிறது." },
      { jp: "七時に起きます。", rom: "Shichiji ni okimasu.", ta: "ஏழு மணிக்கு எழுகிறேன்." }
    ]
  },
  {
    sym: "で",
    name: "DE Particle",
    fn: "Location of Action / Means / கருவி / செயல் இடம்",
    jlpt: "N5",
    col: "#8B5CF6",
    desc: "ஒரு செயல் நடைபெறும் இடத்தையோ (-இல்) அல்லது ஒரு செயலைச் செய்யப் பயன்படுத்தும் கருவியையோ (-ஆல்) குறிக்கும். தமிழ் ஏழாம் மற்றும் மூன்றாம் வேற்றுமைக்கு இணையானது.",
    maps: [
      { s: "-இல் (செயல் இடம்)", d: "In / At (where action happens)" },
      { s: "-ஆல் (கருவி/வழி)", d: "By / With / Using" }
    ],
    exs: [
      { jp: "図書館で勉強します。", rom: "Toshokan de benkyou shimasu.", ta: "நூலகத்தில் படிக்கிறேன்." },
      { jp: "バスで来ました。", rom: "Bus de kimashita.", ta: "பேருந்தால் (பேருந்து மூலம்) வந்தேன்." }
    ]
  },
  {
    sym: "の",
    name: "NO Particle",
    fn: "Possessive Marker / உடைய / இன் உருபு",
    jlpt: "N5",
    col: "#EC4899",
    desc: "உரிமை அல்லது தொடர்பைக் குறிக்கும். தமிழ் இலக்கணத்தின் ஆறாம் வேற்றுமை உருபான '-உடைய' அல்லது '-இன்' என்பதற்கு நேரடி சமானம் ஆகும். (A の B = A-இன் B)",
    maps: [
      { s: "-உடைய / -இன்", d: "Possession / Belonging" }
    ],
    exs: [
      { jp: "私の本です。", rom: "Watashi no hon desu.", ta: "இது என்னுடைய புத்தகம்." },
      { jp: "日本の車です。", rom: "Nihon no kuruma desu.", ta: "இது ஜப்பானின் கார்." }
    ]
  },
  {
    sym: "と",
    name: "TO Particle",
    fn: "And / With / மற்றும் / உடன்",
    jlpt: "N5",
    col: "#06B6D4",
    desc: "முழுமையான பட்டியலைக் குறிக்க 'மற்றும்' என்ற பொருளிலும், ஒருவருடன் இணைந்து செயல்படும்போது 'உடன்' என்ற பொருளிலும் வரும்.",
    maps: [
      { s: "மற்றும் (பட்டியல்)", d: "And (exhaustive list)" },
      { s: "-உடன் (இணைவு)", d: "With / Together with" }
    ],
    exs: [
      { jp: "ペンとノートを買いました。", rom: "Pen to nooto wo kaimashita.", ta: "பேனாவும் நோட்புக்கும் வாங்கினேன்." },
      { jp: "友達と映画を見ました。", rom: "Tomodachi to eiga wo mimashita.", ta: "நண்பனுடன் படம் பார்த்தேன்." }
    ]
  },
  {
    sym: "たい",
    name: "TAI Form",
    fn: "Desire / செய்ய விரும்புகிறேன்",
    jlpt: "N5",
    col: "#F43F5E",
    desc: "ஒரு செயலைச் செய்ய விரும்புகிறேன் என்று கூறப் பயன்படும். வினையின் 'Masu-stem' உடன் 'tai' இணைக்கப்படும்.",
    maps: [
      { s: "-செய்ய விரும்புகிறேன்", d: "Want to do (desire)" }
    ],
    exs: [
      { jp: "日本に行きたいです。", rom: "Nihon ni ikitai desu.", ta: "ஜப்பானுக்குப் போக விரும்புகிறேன்." },
      { jp: "寿司を食べたいです。", rom: "Sushi wo tabetai desu.", ta: "சுஷி சாப்பிட விரும்புகிறேன்." }
    ]
  },
  {
    sym: "てください",
    name: "TE KUDASAI",
    fn: "Polite Request / தயவுசெய்து செய்யவும்",
    jlpt: "N5",
    col: "#10B981",
    desc: "மற்றவரிடம் ஒரு காரியத்தை அன்போடு செய்யக் கோரும்போது வினையின் 'Te-form' உடன் 'kudasai' சேர்க்கப்படும்.",
    maps: [
      { s: "தயவுசெய்து செய்யவும்", d: "Please do..." }
    ],
    exs: [
      { jp: "ここに座ってください。", rom: "Koko ni suwatte kudasai.", ta: "தயவுசெய்து இங்கு உட்காருங்கள்." },
      { jp: "ゆっくり話してください。", rom: "ゆっくりはなしてください。", ta: "தயவுசெய்து மெதுவாகப் பேசுங்கள்." }
    ]
  },
  {
    sym: "ている",
    name: "TE IRU Form",
    fn: "Present Progressive / நடந்து கொண்டிருக்கிறது",
    jlpt: "N5",
    col: "#3B82F6",
    desc: "தற்போது நடந்து கொண்டிருக்கும் ஒரு செயலையோ அல்லது ஒரு நிலையையோ குறிக்கும். தமிழ் வினையின் '-கொண்டு இருக்கிறேன்' என்பதற்கு இணையானது.",
    maps: [
      { s: "-கொண்டு இருக்கிறேன்", d: "Doing right now / state" }
    ],
    exs: [
      { jp: "今、本を読んでいます。", rom: "Ima, hon wo yonde imasu.", ta: "இப்போது புத்தகம் படித்துக் கொண்டிருக்கிறேன்." },
      { jp: "雨が降っています。", rom: "Ame ga futte imasu.", ta: "மழை பெய்து கொண்டிருக்கிறது." }
    ]
  },

  // ─── N4 LEVEL (8 Key Grammar Points) ───
  {
    sym: "ば",
    name: "BA Conditional",
    fn: "Hypothetical Condition / -என்றால்",
    jlpt: "N4",
    col: "#8B5CF6",
    desc: "ஒரு குறிப்பிட்ட நிபந்தனை இருந்தால் என்ன நடக்கும் என்று கூறப் பயன்படும். தமிழில் '-என்றால்' அல்லது '-ஆனால்' என்ற நிபந்தனை வடிவத்திற்கு இணையானது.",
    maps: [
      { s: "-என்றால் (நிபந்தனை)", d: "If A happens, then B follows" }
    ],
    exs: [
      { jp: "お金があれば、旅行します。", rom: "Okane ga areba, ryokou shimasu.", ta: "பணம் இருந்தால், பயணம் செய்வேன்." },
      { jp: "練習すれば、上手になります。", rom: "Renshuu sureba, jouzu ni narimasu.", ta: "பயிற்சி செய்தால், திறமைசாலியாக மாறலாம்." }
    ]
  },
  {
    sym: "たら",
    name: "TARA Conditional",
    fn: "Completed Condition / -செய்ததும் / -ஆனால்",
    jlpt: "N4",
    col: "#EC4899",
    desc: "ஒரு செயல் முடிவுற்றதும் அடுத்து என்ன செய்வது என்று விவரிக்கவோ அல்லது ஒரு நிபந்தனையைக் குறிக்கவோ பயன்படும்.",
    maps: [
      { s: "-செய்ததும் / -ஆனால்", d: "Once done / If and when" }
    ],
    exs: [
      { jp: "駅に着いたら、電話してください。", rom: "Eki ni tsuitara, denwa shite kudasai.", ta: "நிலையம் சென்றடைந்ததும், எனக்கு போன் செய்யுங்கள்." },
      { jp: "安かったら、買います。", rom: "Yasukattara, kaimasu.", ta: "மலிவாக இருந்தால், வாங்குவேன்." }
    ]
  },
  {
    sym: "てもいい",
    name: "TE MO II",
    fn: "Permission / -செய்யலாம்",
    jlpt: "N4",
    col: "#10B981",
    desc: "ஒரு காரியத்தைச் செய்ய அனுமதி வழங்கவோ அல்லது அனுமதி கேட்கவோ வினையின் 'Te-form' உடன் 'mo ii' சேர்க்கப்படும்.",
    maps: [
      { s: "-செய்யலாம்", d: "It is okay to do / May do" }
    ],
    exs: [
      { jp: "ここに入ってもいいですか？", rom: "Koko ni haitte mo ii desu ka?", ta: "நான் உள்ளே வரலாமா?" },
      { jp: "ペンを使ってもいいですよ。", rom: "Pen wo tsukatte mo ii desu yo.", ta: "நீங்கள் பேனாவைப் பயன்படுத்தலாம்." }
    ]
  },
  {
    sym: "てはいけない",
    name: "TE WA IKENAI",
    fn: "Prohibition / -செய்யக்கூடாது",
    jlpt: "N4",
    col: "#EF4444",
    desc: "ஒரு காரியத்தைச் செய்யத் தடை விதிக்கப் பயன்படும். 'Te-form' உடன் 'wa ikenai' சேர்க்கப்படும்.",
    maps: [
      { s: "-செய்யக்கூடாது (தடை)", d: "Must not do / Prohibited" }
    ],
    exs: [
      { jp: "ここで写真を撮ってはいけません。", rom: "Koko de shashin wo totte wa ikemasen.", ta: "இங்கு புகைப்படம் எடுக்கக்கூடாது." },
      { jp: "タバコを吸ってはいけない。", rom: "Tabako wo sutte wa ikenai.", ta: "புகை பிடிக்கக் கூடாது." }
    ]
  },
  {
    sym: "ながら",
    name: "NAGARA",
    fn: "Simultaneous Action / -செய்து கொண்டே",
    jlpt: "N4",
    col: "#F59E0B",
    desc: "ஒரே நேரத்தில் இரண்டு காரியங்களைச் செய்வதைக் குறிக்கும். 'Masu-stem' உடன் 'nagara' சேர்க்கப்படும்.",
    maps: [
      { s: "-செய்து கொண்டே", d: "While doing (simultaneous)" }
    ],
    exs: [
      { jp: "音楽を聴きながら勉強します。", rom: "Ongaku wo kikinagara benkyou shimasu.", ta: "இசை கேட்டுக் கொண்டே படிக்கிறேன்." },
      { jp: "歩きながら話しました。", rom: "Aruki nagara hanashimashita.", ta: "நடந்து கொண்டே பேசினோம்." }
    ]
  },
  {
    sym: "ために",
    name: "TAME NI",
    fn: "Purpose / Reason / -அதற்காக / -காரணமாக",
    jlpt: "N4",
    col: "#06B6D4",
    desc: "ஒரு குறிக்கோளை அடைவதற்காகவோ அல்லது ஒரு நபருக்காகவோ ஒரு காரியத்தைச் செய்வதைக் குறிக்கும்.",
    maps: [
      { s: "-அதற்காக (நோக்கம்)", d: "In order to / For the sake of" }
    ],
    exs: [
      { jp: "日本に行くために貯金しています。", rom: "Nihon ni iku tame ni chokin shite imasu.", ta: "ஜப்பான் போவதற்காகப் பணம் சேமிக்கிறேன்." },
      { jp: "家族のために働きます。", rom: "Kazoku no tame ni hatarakimasu.", ta: "குடும்பத்திற்காக உழைக்கிறேன்." }
    ]
  },
  {
    sym: "ようにする",
    name: "YOU NI SURU",
    fn: "Effort / -செய்ய முயற்சிக்கிறேன்",
    jlpt: "N4",
    col: "#10B981",
    desc: "ஒரு நல்ல பழக்கத்தை அல்லது செயலைத் தொடர்ந்து செய்ய முயற்சி எடுப்பதைக் குறிக்கும்.",
    maps: [
      { s: "-செய்ய முயற்சிக்கிறேன்", d: "Try to / Make an effort to" }
    ],
    exs: [
      { jp: "毎日運動するようにしています。", rom: "Mainichi undou suru you ni shite imasu.", ta: "தினமும் உடற்பயிற்சி செய்ய முயற்சிக்கிறேன்." },
      { jp: "野菜をたくさん食べるようにする。", rom: "Yasai wo takusan taberu you ni suru.", ta: "நிறைய காய்கறிகள் சாப்பிட முயற்சிப்பேன்." }
    ]
  },
  {
    sym: "たことがある",
    name: "KOTO GA ARU",
    fn: "Past Experience / -செய்ததுண்டு",
    jlpt: "N4",
    col: "#8B5CF6",
    desc: "கடந்த கால அனுபவங்களைக் கூறப் பயன்படும். தமிழில் 'நான் இதைச் செய்ததுண்டு' என்ற பொருளில் வரும். 'Past tense (ta-form)' உடன் 'koto ga aru' இணையும்.",
    maps: [
      { s: "-செய்ததுண்டு", d: "Have done before / experienced" }
    ],
    exs: [
      { jp: "富士山に登ったことがあります。", rom: "Fujisan ni nobotta koto ga arimasu.", ta: "நான் ஃபுஜி மலையில் ஏறியதுண்டு." },
      { jp: "日本料理を食べたことがありますか？", rom: "Nihon ryouri wo tabeta koto ga arimasu ka?", ta: "நீங்கள் ஜப்பானிய உணவு சாப்பிட்டதுண்டா?" }
    ]
  },

  // ─── N3 LEVEL (6 Key Grammar Points) ───
  {
    sym: "に違いない",
    name: "NI CHIGAI NAI",
    fn: "Certainty / -நிச்சயமாக அப்படித்தான்",
    jlpt: "N3",
    col: "#EF4444",
    desc: "ஒரு விஷயம் நிச்சயமாக அப்படித்தான் இருக்கும் என்று உறுதியாக நம்பும்போது பயன்படும். தமிழில் 'நிச்சயமாக / சந்தேகமில்லை' என்று கூறலாம்.",
    maps: [
      { s: "-நிச்சயமாக", d: "Must be / No doubt that" }
    ],
    exs: [
      { jp: "彼は来るに違いない。", rom: "Kare wa kuru ni chigai nai.", ta: "அவன் நிச்சயமாக வருவான்." },
      { jp: "これは本物に違いない。", rom: "Kore wa honmono ni chigai nai.", ta: "இது நிச்சயமாக அசலானது தான்." }
    ]
  },
  {
    sym: "はずがない",
    name: "HAZU GA NAI",
    fn: "Improbability / -இருக்க வாய்ப்பே இல்லை",
    jlpt: "N3",
    col: "#EC4899",
    desc: "ஒரு விஷயம் நடக்க தர்க்கரீதியாகச் சாத்தியமே இல்லை என்று மறுக்கும்போது பயன்படும்.",
    maps: [
      { s: "-வாய்ப்பே இல்லை", d: "Cannot be / Impossible to be" }
    ],
    exs: [
      { jp: "彼が嘘をつくはずがない。", rom: "Kare ga uso wo tsuku hazu ga nai.", ta: "அவன் பொய் சொல்ல வாய்ப்பே இல்லை." },
      { jp: "そんなに高いはずがない。", rom: "Sonna ni takai hazu ga nai.", ta: "அது அவ்வளவு விலை அதிகமாக இருக்க வாய்ப்பில்லை." }
    ]
  },
  {
    sym: "かけ",
    name: "KAKE / KAKERU",
    fn: "Incomplete Action / -செய்து பாதியில் நிறுத்தப்பட்ட",
    jlpt: "N3",
    col: "#F59E0B",
    desc: "ஒரு செயல் தொடங்கி முழுமையடையாமல் பாதியில் இருக்கும் நிலையைக் குறிக்கும். 'விளையாடி முடிக்கும் முன்', 'சாப்பிட்டு முடிக்கும் முன்' போன்றது.",
    maps: [
      { s: "-பாதியில் நிறுத்தம்", d: "Half-done / Incomplete" }
    ],
    exs: [
      { jp: "食べかけのパンがあります。", rom: "Tabekake no pan ga arimasu.", ta: "பாதி சாப்பிட்டு வைக்கப்பட்ட ரொட்டி இருக்கிறது." },
      { jp: "書きかけの手紙を完成させます。", rom: "Kakikake no tegami wo kansei sasemasu.", ta: "எழுதிப் பாதியில் நின்ற கடிதத்தை முடிக்கிறேன்." }
    ]
  },
  {
    sym: "うちに",
    name: "UCHI NI",
    fn: "While / -அதற்குள் / -கூடிய விரைவில்",
    jlpt: "N3",
    col: "#10B981",
    desc: "ஒரு குறிப்பிட்ட நிலை மாறுவதற்குள், அல்லது அந்த நிலை நீடித்திருக்கும்போதே ஒரு செயலைச் செய்ய வேண்டும் என்பதைக் குறிக்கும்.",
    maps: [
      { s: "-அதற்குள் / -போதே", d: "While still / Before it changes" }
    ],
    exs: [
      { jp: "明るいうちに帰りましょう。", rom: "Akarai uchi ni kaerimashou.", ta: "வெளிச்சமாக இருக்கும்போதே வீட்டிற்குத் திரும்புவோம்." },
      { jp: "忘れないうちに書いておきます。", rom: "Wasurenai uchi ni kaite okimasu.", ta: "மறப்பதற்குள் எழுதி வைத்துக் கொள்கிறேன்." }
    ]
  },
  {
    sym: "代わりに",
    name: "KAWARI NI",
    fn: "Substitution / -அதற்குப் பதிலாக",
    jlpt: "N3",
    col: "#8B5CF6",
    desc: "ஒரு செயலுக்குப் பதிலாக மற்றொரு செயலைச் செய்யும்போது அல்லது ஒருவருக்குப் பதிலாக மற்றொருவர் ஈடுபடும்போது பயன்படும்.",
    maps: [
      { s: "-அதற்குப் பதிலாக", d: "Instead of / In exchange for" }
    ],
    exs: [
      { jp: "お茶の代わりにコーヒーを飲みます。", rom: "Ocha no kawari ni koohii wo nomimasu.", ta: "தேநீருக்குப் பதிலாக காபி குடிக்கிறேன்." },
      { jp: "手伝ってくれた代わりに、ご飯をご馳走します。", rom: "Tetsudatte kureta kawari ni, gohan wo gochisou shimasu.", ta: "உதவியதற்குப் பதிலாக, உணவு வாங்கித் தருகிறேன்." }
    ]
  },
  {
    sym: "たばかり",
    name: "TA BAKARI",
    fn: "Just Finished / -இப்போதுதான் செய்தேன்",
    jlpt: "N3",
    col: "#06B6D4",
    desc: "ஒரு செயல் மிகச் சமீபத்தில் தான் முடிந்தது என்பதை உணர்த்தப் பயன்படும். 'Te-form' அல்ல, 'Ta-form' உடன் 'bakari' இணையும்.",
    maps: [
      { s: "-இப்போதுதான் முடிந்தது", d: "Just finished doing something" }
    ],
    exs: [
      { jp: "今、日本に来たばかりです。", rom: "Ima, Nihon ni kita bakari desu.", ta: "நான் இப்போதுதான் ஜப்பானுக்கு வந்துள்ளேன் (சமீபத்தில்)." },
      { jp: "さっきご飯を食べたばかりです。", rom: "Sakki gohan wo tabeta bakari desu.", ta: "நான் சற்று முன்புதான் சாப்பிட்டேன்." }
    ]
  },

  // ─── N2 LEVEL (4 Key Grammar Points) ───
  {
    sym: "に関して",
    name: "NI KANSHITE",
    fn: "Regarding / -தொடர்பாக / -பற்றி",
    jlpt: "N2",
    col: "#EF4444",
    desc: "ஒரு குறிப்பிட்ட விஷயம் பற்றி எழுதும்போது அல்லது முறைசாராத உரையைக் காட்டிலும் முறைசார்ந்த மேடைகளில் பேசும்போது பயன்படும்.",
    maps: [
      { s: "-தொடர்பாக / -பற்றி (formal)", d: "Regarding / Concerning" }
    ],
    exs: [
      { jp: "この件に関して、説明を求めます。", rom: "Kono ken ni kanshite, setsumei wo motomemasu.", ta: "இந்த விஷயம் தொடர்பாக, விளக்கம் கேட்கிறேன்." },
      { jp: "歴史問題に関して議論しました。", rom: "Rekishi mondai ni kanshite giron shimashite.", ta: "வரலாற்றுப் பிரச்சனைகள் குறித்து விவாதித்தோம்." }
    ]
  },
  {
    sym: "によって",
    name: "NI YOTTE",
    fn: "Means / Cause / -காரணமாக / -மூலம்",
    jlpt: "N2",
    col: "#8B5CF6",
    desc: "செயல் நடைபெறும் முறை, காரணம், அல்லது ஒருவரைச் சார்ந்து முடிவுகள் மாறுவதை விளக்கப் பயன்படும்.",
    maps: [
      { s: "-மூலம் (வழிமுறை)", d: "By means of" },
      { s: "-காரணமாக (விளைவு)", d: "Because of / Due to" },
      { s: "-பொருத்து (மாற்றம்)", d: "Depending on" }
    ],
    exs: [
      { jp: "台風によって家が壊れました。", rom: "Taifu ni yotte ie ga kowaremashita.", ta: "புயலின் காரணமாக வீடு சேதமடைந்தது." },
      { jp: "人によって考え方が違います。", rom: "Hito ni yotte kangaekata ga chigaimasu.", ta: "மனிதர்களைப் பொறுத்து சிந்தனை முறை வேறுபடும்." }
    ]
  },
  {
    sym: "にもかかわらず",
    name: "NI MO KAKAWARAZU",
    fn: "Despite / -இருந்த போதிலும்",
    jlpt: "N2",
    col: "#EC4899",
    desc: "ஒரு சாதகமற்ற சூழ்நிலை இருந்தபோதிலும், அதற்கு முரணான நல்ல அல்லது ஆச்சரியமான முடிவு வரும்போது பயன்படும்.",
    maps: [
      { s: "-இருந்த போதிலும்", d: "Despite / In spite of" }
    ],
    exs: [
      { jp: "雨にもかかわらず、多くの人が来ました。", rom: "Ame ni mo kakawarazu, ooku no hito ga kimashita.", ta: "மழை பெய்த போதிலும், நிறைய மக்கள் வந்தனர்." },
      { jp: "病気であるにもかかわらず働いています。", rom: "Byouki de aru ni mo kakawarazu hataraite imasu.", ta: "உடல்நிலை சரியில்லாமல் இருந்த போதிலும் வேலை செய்கிறான்." }
    ]
  },
  {
    sym: "に比べて",
    name: "NI KURABETE",
    fn: "Comparison / -ஒப்பிடுகையில்",
    jlpt: "N2",
    col: "#F59E0B",
    desc: "இரண்டு பெரிய அல்லது முறையான விஷயங்களை ஒப்பிட்டுப் பேசும்போது பயன்படும். தமிழில் '-உடன் ஒப்பிடும்போது' என்று பொருள்.",
    maps: [
      { s: "-ஒப்பிடுகையில்", d: "Compared to / In comparison with" }
    ],
    exs: [
      { jp: "去年に比べて、今年はとても暑いです。", rom: "Kyonen ni kurabete, kotoshi wa totoo atsui desu.", ta: "கடந்த வருடத்துடன் ஒப்பிடுகையில், இந்த வருடம் மிகவும் வெயிலாக உள்ளது." },
      { jp: "都会に比べて、田舎は静かです。", rom: "Tokai ni kurabete, inaka wa shizuka desu.", ta: "நகரத்துடன் ஒப்பிடுகையில், கிராமப்புறம் அமைதியாக இருக்கிறது." }
    ]
  },

  // ─── N1 LEVEL (4 Key Grammar Points) ───
  {
    sym: "ずにいられない",
    name: "ZUNI IRARENAI",
    fn: "Cannot Help / -செய்யாமல் இருக்க முடியாது",
    jlpt: "N1",
    col: "#EF4444",
    desc: "உள்மனதின் தூண்டுதலால் ஒரு செயலைச் செய்யாமல் இருக்கவே முடியாது என்று கூறப் பயன்படும்.",
    maps: [
      { s: "-செய்யாமல் இருக்க முடியாது", d: "Cannot help but do / can't resist" }
    ],
    exs: [
      { jp: "その映画を見て、泣かずにはいられなかった。", rom: "Sono eiga wo mite, nakazu ni wa irarenakatta.", ta: "அந்தப் படத்தைப் பார்த்துவிட்டு, அழாமல் இருக்க முடியவில்லை." },
      { jp: "あまりに面白くて、笑わずにはいられない。", rom: "Amari ni omoshirokute, warawazu ni wa irarenai.", ta: "மிகவும் சுவாரஸ்யமாக இருப்பதால், சிரிக்காமல் இருக்க முடியவில்லை." }
    ]
  },
  {
    sym: "を契機に",
    name: "WO KEIKI NI",
    fn: "Turning Point / -வாய்ப்பாகக் கொண்டு",
    jlpt: "N1",
    col: "#8B5CF6",
    desc: "ஒரு முக்கியமான நிகழ்வை வாழ்க்கையின் அல்லது ஒரு காரியத்தின் திருப்புமுனையாகக் கொண்டு புதிய மாற்றத்தைத் தொடங்கும்போது பயன்படும்.",
    maps: [
      { s: "-வாய்ப்பாகக் கொண்டு", d: "Taking X as an opportunity / catalyst" }
    ],
    exs: [
      { jp: "病気を契機に、健康的な生活を始めました。", rom: "Byouki wo keiki ni, kenkouteki na seikatsu wo hajimemashita.", ta: "உடல்நலக்குறைவை ஒரு திருப்புமுனையாகக் கொண்டு, ஆரோக்கியமான வாழ்க்கையைத் தொடங்கினேன்." },
      { jp: "震災を契機に、防災対策が強化された。", rom: "Shinsai wo keiki ni, bousai taisaku ga kyouka sareta.", ta: "நிலநடுக்கத்தை வாய்ப்பாகக் கொண்டு, பாதுகாப்பு வசதிகள் பலப்படுத்தப்பட்டன." }
    ]
  },
  {
    sym: "てやまない",
    name: "TE YAMANAI",
    fn: "Earnest Hope / -தொடர்ந்து வேண்டுகிறேன்",
    jlpt: "N1",
    col: "#EC4899",
    desc: "ஒருவருக்காக நம் மனதின் ஆழத்திலிருந்து வெளிப்படும் வாழ்த்து, அன்பு, அல்லது பிரார்த்தனையைத் தீவிரமாக வெளிப்படுத்தப் பயன்படும்.",
    maps: [
      { s: "-தொடர்ந்து வேண்டுகிறேன்", d: "Always hope / Sincerely pray from heart" }
    ],
    exs: [
      { jp: "皆さんのこれからの成功を願ってやみません。", rom: "Minasan no korekara no seikou wo negatte yamimasen.", ta: "உங்கள் அனைவரின் எதிர்கால வெற்றிக்காக நான் தொடர்ந்து பிரார்த்திக்கிறேன்." },
      { jp: "復興を愛してやまない人たち。", rom: "Fukkou wo aishite yamanai hitotachi.", ta: "மறுமலர்ச்சியைத் தொடர்ந்து ஆழமாக நேசிக்கும் மக்கள்." }
    ]
  },
  {
    sym: "いかんによらず",
    name: "IKAN NI YORAZU",
    fn: "Irrespective of / -எப்படியாக இருந்தாலும்",
    jlpt: "N1",
    col: "#06B6D4",
    desc: "காரணம், முடிவு, அல்லது நிலைமை எப்படி இருந்தாலும் சரி, விளைவு மாறாது என்று உறுதியாகக் கூறப் பயன்படும்.",
    maps: [
      { s: "-எப்படியாக இருந்தாலும்", d: "Regardless of / Irrespective of" }
    ],
    exs: [
      { jp: "結果のいかんによらず、全力を尽くしました。", rom: "Kekka no ikan ni yorazu, zenryoku wo tsukushimashita.", ta: "முடிவு எப்படியாக இருந்தாலும், என் முழு உழைப்பைத் தந்தேன்." },
      { jp: "理由のいかんによらず、遅刻は認められません。", rom: "Riyuu no ikan ni yorazu, chikoku wa mitomeraremasen.", ta: "காரணம் எப்படியாக இருந்தாலும், தாமதமாக வருவதை அனுமதிக்க முடியாது." }
    ]
  },
  // ─── ADDITIONAL JLPT GRAMMAR POINTS (N5 to N1) ───
  {
    sym: "から",
    name: "KARA Particle",
    fn: "From / Because / -இருந்து / -அதனால்",
    jlpt: "N5",
    col: "#EF4444",
    desc: "ஒரு தொடக்க இடத்தையோ அல்லது நேரத்தையோ குறிக்கப் பயன்படும். மேலும் வாக்கியத்தின் முடிவில் வரும்போது 'அதனால்/காரணமாக' என்ற காரணத்தையும் குறிக்கும்.",
    maps: [
      { s: "-இருந்து (இடம்/நேரம்)", d: "From (starting point)" },
      { s: "-அதனால் (காரணம்)", d: "Because / Since" }
    ],
    exs: [
      { jp: "インドから来ました。", rom: "Indo kara kimashita.", ta: "நான் இந்தியாவில் இருந்து வந்தேன்." },
      { jp: "暑いから、窓を開けます。", rom: "Atsui kara, mado wo akemasu.", ta: "வெயிலாக இருப்பதால், ஜன்னலைத் திறக்கிறேன்." }
    ]
  },
  {
    sym: "まで",
    name: "MADE Particle",
    fn: "Until / To / -வரை",
    jlpt: "N5",
    col: "#3B82F6",
    desc: "ஒரு செயலின் முடிவு எல்லை அல்லது சேருமிடத்தைக் குறிக்கப் பயன்படும். தமிழில் '-வரை' என்ற சொல்லிற்கு இணையானது.",
    maps: [
      { s: "-வரை (இடம்/நேரம்)", d: "Until / To / As far as" }
    ],
    exs: [
      { jp: "駅から学校まで歩きます。", rom: "Eki kara gakkou made arukimasu.", ta: "நிலையத்திலிருந்து பள்ளி வரை நடக்கிறேன்." },
      { jp: "五時まで勉強します。", rom: "Goji made benkyou shimasu.", ta: "ஐந்து மணி வரை படிக்கிறேன்." }
    ]
  },
  {
    sym: "も",
    name: "MO Particle",
    fn: "Also / Too / -உம்",
    jlpt: "N5",
    col: "#F59E0B",
    desc: "ஒரு விஷயத்தைப் போன்றே மற்றொரு விஷயமும் உள்ளது என்று ஒப்பிட்டுக் கூறப் பயன்படும். தமிழில் '-உம்' (நானும், அதுவும்) என்ற விகுதிக்கு இணையானது.",
    maps: [
      { s: "-உம் (கூடுதல்)", d: "Also / Too" }
    ],
    exs: [
      { jp: "私も行きます。", rom: "Watashi mo ikimasu.", ta: "நானும் போகிறேன்." },
      { jp: "これもお勧めです。", rom: "Kore mo osusume desu.", ta: "இதுவும் பரிந்துரைக்கத்தக்கது." }
    ]
  },
  {
    sym: "んです",
    name: "NDESU / N DA",
    fn: "Explanation / Emphasis / விளக்கம் அளித்தல்",
    jlpt: "N4",
    col: "#10B981",
    desc: "ஒரு செயலுக்கான காரணத்தையோ அல்லது விளக்கத்தையோ வலியுறுத்திக் கூறும்போது பேச்சில் மிக அதிகமாகப் பயன்படுத்தப்படும்.",
    maps: [
      { s: "விளக்கம்/காரணம்", d: "It is because... / Explaining a situation" }
    ],
    exs: [
      { jp: "頭が痛いんです。", rom: "Atama ga itai n desu.", ta: "தலை வலிக்கிறது, அதான் (காரணம் விளக்குதல்)." },
      { jp: "どうしたんですか？", rom: "Dou shita n desu ka?", ta: "என்ன ஆயிற்று? (காரணத்தை வினவுதல்)" }
    ]
  },
  {
    sym: "すぎる",
    name: "SUGIRU Form",
    fn: "Too Much / மிக அதிகம் / எல்லை மீறியது",
    jlpt: "N4",
    col: "#8B5CF6",
    desc: "ஒரு விஷயம் அளவுக்கு அதிகமாக எல்லை மீறிப் போய்விட்டது என்பதைக் குறிக்கும். பெயர்ச்சொல், பெயரடை மற்றும் வினைகளுடன் இணையும்.",
    maps: [
      { s: "-அதிகமாக", d: "Too much / Excessively" }
    ],
    exs: [
      { jp: "食べすぎました。", rom: "Tabesugimashita.", ta: "அளவுக்கு அதிகமாகச் சாப்பிட்டுவிட்டேன்." },
      { jp: "この問題は難しすぎます。", rom: "Kono mondai wa muzukashisugimasu.", ta: "இந்தக் கேள்வி மிகவும் கடினமாக உள்ளது." }
    ]
  },
  {
    sym: "ほうがいい",
    name: "HOU GA II",
    fn: "Advice / -செய்வது நல்லது / அறிவுரை",
    jlpt: "N4",
    col: "#EC4899",
    desc: "மற்றொருவருக்கு அறிவுரை கூற அல்லது ஒரு விருப்பத்தைத் தேர்ந்தெடுக்கப் பயன்படும். தமிழில் '-செய்வது நல்லது' என்று பொருள்.",
    maps: [
      { s: "-செய்வது நல்லது", d: "Had better do / Should do" }
    ],
    exs: [
      { jp: "早く寝たほうがいいですよ。", rom: "Hayaku neta hou ga ii desu yo.", ta: "நீங்கள் சீக்கிரம் தூங்குவது நல்லது." },
      { jp: "薬を飲んだほうがいいです。", rom: "Kusuri wo nonda hou ga ii desu.", ta: "மருந்து சாப்பிடுவது நல்லது." }
    ]
  },
  {
    sym: "ばかりでなく",
    name: "BAKARI DE NAKU",
    fn: "Not Only... But Also / -மட்டுமல்லாமல்",
    jlpt: "N3",
    col: "#06B6D4",
    desc: "ஒரு விஷயம் மட்டுமல்லாமல் மற்றொரு கூடுதல் விஷயமும் உள்ளது என்று விவரிக்கப் பயன்படும்.",
    maps: [
      { s: "-மட்டுமல்லாமல்", d: "Not only A, but also B" }
    ],
    exs: [
      { jp: "日本語ばかりでなく、英語も話せます。", rom: "Nihongo bakari de naku, Eigo mo hanasemasu.", ta: "ஜப்பானிய மொழி மட்டுமல்லாமல், ஆங்கிலமும் பேச முடியும்." },
      { jp: "彼は優しいばかりでなく、頭もいいです。", rom: "Kare wa yasashii bakari de naku, atama mo ii desu.", ta: "அவன் அன்பானவன் மட்டுமல்லாமல், புத்திசாலியும் கூட." }
    ]
  },
  {
    sym: "ように",
    name: "YOU NI",
    fn: "In Order To / -செய்யுமாறு / -போல",
    jlpt: "N3",
    col: "#F43F5E",
    desc: "ஒரு குறிப்பிட்ட நோக்கத்தை அடைய அல்லது வாழ்த்துகளைத் தெரிவிக்கப் பயன்படும்.",
    maps: [
      { s: "-செய்யுமாறு / -நோக்கில்", d: "In order to / So that" },
      { s: "-போல (ஒப்பீடு)", d: "Like / In the manner of" }
    ],
    exs: [
      { jp: "合格するように毎日勉強します。", rom: "Goukakusuru you ni mainichi benkyou shimasu.", ta: "தேர்வில் வெற்றிபெறும் நோக்கில் தினமும் படிக்கிறேன்." },
      { jp: "合格しますように。", rom: "Goukakushimasu you ni.", ta: "தேர்வில் வெற்றி பெற வாழ்த்துகிறேன்!" }
    ]
  },
  {
    sym: "わけがない",
    name: "WAKE GA NAI",
    fn: "Absolutely Impossible / -இருக்க வாய்ப்பே இல்லை",
    jlpt: "N2",
    col: "#10B981",
    desc: "தர்க்கரீதியாகவோ அல்லது சூழ்நிலையின் படியோ ஒரு விஷயம் நடக்கவே முடியாது என்று திட்டவட்டமாக மறுத்துக் கூறப் பயன்படும்.",
    maps: [
      { s: "-இருக்க வாய்ப்பே இல்லை", d: "There is no reason/way that... / Impossible" }
    ],
    exs: [
      { jp: "彼が犯人のわけがない。", rom: "Kare ga hannin no wake ga nai.", ta: "அவன் குற்றவாளியாக இருக்க வாய்ப்பே இல்லை." },
      { jp: "そんなに難しい問題ができるわけがない。", rom: "Sonna ni muzukashii mondai ga dekiru wake ga nai.", ta: "அவ்வளவு கடினமான கேள்வியை அவனால் செய்ய முடிய வாய்ப்பே இல்லை." }
    ]
  },
  {
    sym: "をはじめ",
    name: "WO HAJIME",
    fn: "Starting With / -முதல் / -முதன்மையாகக் கொண்டு",
    jlpt: "N2",
    col: "#8B5CF6",
    desc: "பல விஷயங்களை வரிசைப்படுத்தும்போது மிக முக்கியமான ஒன்றை முதன்மைப் பிரதிநிதியாகக் கூறித் தொடங்கப் பயன்படும்.",
    maps: [
      { s: "-முதல் / -முதலாக", d: "Starting with... / Primarily" }
    ],
    exs: [
      { jp: "校長先生をはじめ、皆様に感謝します。", rom: "Kouchousensei wo hajime, minasama ni kansha shimasu.", ta: "தலைமை ஆசிரியர் முதல், உங்கள் அனைவருக்கும் என் நன்றிகள்." },
      { jp: "富士山をはじめ、日本には多くの山があります。", rom: "Fujisan wo hajime, Nihon ni wa ooku no yama ga arimasu.", ta: "ஃபுஜி மலை முதல், ஜப்பானில் பல மலைகள் உள்ளன." }
    ]
  },
  {
    sym: "にわたって",
    name: "NI WATATTE",
    fn: "Throughout / -நெடுகிலும் / -முழுக்க",
    jlpt: "N2",
    col: "#EC4899",
    desc: "ஒரு குறிப்பிட்ட காலம், தூரம் அல்லது பரந்த எல்லையைக் கடந்து ஒரு செயல் நீடித்திருக்கும் நிலையைக் குறிக்கும்.",
    maps: [
      { s: "-நெடுகிலும் / -முழுக்க", d: "Throughout / Over a period of / Across" }
    ],
    exs: [
      { jp: "三日間にわたって会議が行われました。", rom: "Mikkakan ni watatte kaigi ga okonawaremashita.", ta: "மூன்று நாட்களாக (நெடுகிலும்) கூட்டம் நடைபெற்றது." },
      { jp: "全国にわたって嵐が吹き荒れました。", rom: "Zenkoku ni watatte arashi ga fukiaremashita.", ta: "நாடு முழுக்கப் புயல் வீசியது." }
    ]
  },
  {
    sym: "ことなしに",
    name: "KOTO NASHI NI",
    fn: "Without / -செய்யாமல் / -இல்லாமல்",
    jlpt: "N1",
    col: "#06B6D4",
    desc: "ஒரு குறிப்பிட்ட செயலைச் செய்யாமல் மற்றொரு முக்கியச் செயலைச் செய்ய முடியாது என்று கூறப் பயன்படும்.",
    maps: [
      { s: "-செய்யாமல் / -இல்லாமல்", d: "Without doing... (formal)" }
    ],
    exs: [
      { jp: "努力することなしに成功はあり得ない。", rom: "Doryokusuru koto nashi ni seikou wa arienai.", ta: "முயற்சி செய்யாமல் வெற்றி பெற இயலாது." },
      { jp: "許可を得ることなしに入れません。", rom: "Kyoka wo eru koto nashi ni hairemasen.", ta: "அனுமதி பெறாமல் உள்ளே நுழைய முடியாது." }
    ]
  },
  {
    sym: "を余儀なくされる",
    name: "WO YOGI NAKU SARE RU",
    fn: "Be Forced To / -கட்டாயப்படுத்தப்படுதல்",
    jlpt: "N1",
    col: "#EF4444",
    desc: "வேறு வழியே இல்லாமல், சூழ்நிலையின் காரணமாக ஒரு கடினமான செயலைச் செய்ய வேண்டிய கட்டாயத்திற்கு உள்ளாவதைக் குறிக்கும்.",
    maps: [
      { s: "-கட்டாயப்படுத்தப்பட்டது", d: "Be forced to / Have no choice but to" }
    ],
    exs: [
      { jp: "台風のため、計画の変更を余儀なくされた。", rom: "Taifu no tame, keikaku no henkou wo yogi naku sareta.", ta: "புயலின் காரணமாக, திட்டத்தை மாற்ற வேண்டிய கட்டாயத்திற்கு உள்ளானோம்." },
      { jp: "資金不足により、閉店を余儀なくされました。", rom: "Shikin busoku ni yori, heiten wo yogi naku saremashita.", ta: "பணப் பற்றாக்குறையால், கடையை மூட வேண்டிய கட்டாயம் ஏற்பட்டது." }
    ]
  }
];
