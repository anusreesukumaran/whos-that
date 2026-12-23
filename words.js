// Who's That? word list. To add a word, copy a line and change it.
//   en   = the word in Manglish, as shown in the game
//   hint = vague clue that only the imposter sees
//   cat  = one of the ids in CATEGORIES
//   ml   = Malayalam spelling, for reference only (the game does not show it)

const CATEGORIES = [
  { id: "scene",  ml: "നാടൻ സീൻ",      en: "Local scenes" },
  { id: "food",   ml: "ഭക്ഷണം",         en: "Food" },
  { id: "place",  ml: "സ്ഥലങ്ങൾ",       en: "Places" },
  { id: "home",   ml: "വീട്ടുസാധനങ്ങൾ", en: "Household things" },
  { id: "people", ml: "ആളുകൾ",          en: "People" },
  { id: "fest",   ml: "ആഘോഷം",          en: "Festivals" },
  { id: "film",   ml: "സിനിമ",          en: "Movies" },
  { id: "animal", ml: "ജീവികൾ",         en: "Creatures" },
];

const WORDS = [
  // നാടൻ സീൻ
  { ml: "പെണ്ണുകാണൽ", en: "Pennukaanal", hint: "Chaya", cat: "scene" },
  { ml: "ഹർത്താൽ", en: "Harthal", hint: "Road", cat: "scene" },
  { ml: "പരദൂഷണം", en: "Paradooshanam", hint: "Ayalkkar", cat: "scene" },
  { ml: "സപ്ലി", en: "Suppli", hint: "College", cat: "scene" },
  { ml: "കറണ്ട് കട്ട്", en: "Current cut", hint: "Mazha", cat: "scene" },
  { ml: "മഴ അവധി", en: "Mazha avadhi", hint: "Collector", cat: "scene" },
  { ml: "ഫാമിലി വാട്സാപ്പ് ഗ്രൂപ്പ്", en: "Family WhatsApp group", hint: "Ammavan", cat: "scene" },
  { ml: "കല്യാണം വിളി", en: "Kalyanam vili", hint: "Veedu", cat: "scene" },
  { ml: "ബസ്സിലെ സൈഡ് സീറ്റ്", en: "Bussile side seat", hint: "Kaattu", cat: "scene" },
  { ml: "കോപ്പിയടി", en: "Koppiyadi", hint: "Pedi", cat: "scene" },
  { ml: "ക്ലാസ് കട്ട്", en: "Class cut", hint: "Koottukar", cat: "scene" },
  { ml: "ഒളിച്ചോട്ടം", en: "Olichottam", hint: "Raathri", cat: "scene" },
  { ml: "അടി കിട്ടൽ", en: "Adi kittal", hint: "Amma", cat: "scene" },
  { ml: "കടം ചോദിക്കൽ", en: "Kadam chodikkal", hint: "Phone", cat: "scene" },
  { ml: "ഗ്യാസ് തീർന്നു", en: "Gas theernnu", hint: "Adukkala", cat: "scene" },

  // ഭക്ഷണം
  { ml: "പുട്ട്", en: "Puttu", hint: "Raavile", cat: "food" },
  { ml: "പഴംപൊരി", en: "Pazhampori", hint: "Chaya", cat: "food" },
  { ml: "പൊറോട്ട", en: "Porotta", hint: "Hotel", cat: "food" },
  { ml: "കപ്പ", en: "Kappa", hint: "Mannu", cat: "food" },
  { ml: "സദ്യ", en: "Sadya", hint: "Thirakku", cat: "food" },
  { ml: "പായസം", en: "Payasam", hint: "Glass", cat: "food" },
  { ml: "ചക്ക", en: "Chakka", hint: "Parambu", cat: "food" },
  { ml: "അച്ചാർ", en: "Achar", hint: "Kuppi", cat: "food" },
  { ml: "ബീഫ് ഫ്രൈ", en: "Beef fry", hint: "Thenga", cat: "food" },
  { ml: "കുലുക്കി സർബത്ത്", en: "Kulukki sarbath", hint: "Venal", cat: "food" },
  { ml: "കപ്പലണ്ടി മിഠായി", en: "Kappalandi mittayi", hint: "Kada", cat: "food" },
  { ml: "കഞ്ഞി", en: "Kanji", hint: "Pani", cat: "food" },
  { ml: "ഉണ്ണിയപ്പം", en: "Unniyappam", hint: "Enna", cat: "food" },

  // സ്ഥലങ്ങൾ
  { ml: "തട്ടുകട", en: "Thattukada", hint: "Raathri", cat: "place" },
  { ml: "ചായക്കട", en: "Chayakkada", hint: "Pathram", cat: "place" },
  { ml: "കള്ളുഷാപ്പ്", en: "Kallu shaap", hint: "Erivu", cat: "place" },
  { ml: "റേഷൻ കട", en: "Ration kada", hint: "Sanchi", cat: "place" },
  { ml: "ബീവറേജ്", en: "Beverage", hint: "Queue", cat: "place" },
  { ml: "കല്യാണമണ്ഡപം", en: "Kalyana mandapam", hint: "Poovu", cat: "place" },
  { ml: "ബാർബർ ഷോപ്പ്", en: "Barber shop", hint: "Kannadi", cat: "place" },
  { ml: "അക്ഷയ കേന്ദ്രം", en: "Akshaya kendram", hint: "Paper", cat: "place" },
  { ml: "വില്ലേജ് ഓഫീസ്", en: "Village office", hint: "Queue", cat: "place" },
  { ml: "പാടം", en: "Paadam", hint: "Pacha", cat: "place" },

  // വീട്ടുസാധനങ്ങൾ
  { ml: "മുണ്ട്", en: "Mundu", hint: "Vella niram", cat: "home" },
  { ml: "തോർത്ത്", en: "Thorthu", hint: "Vellam", cat: "home" },
  { ml: "ചിരവ", en: "Chirava", hint: "Adukkala", cat: "home" },
  { ml: "ചൂൽ", en: "Chool", hint: "Muttam", cat: "home" },
  { ml: "നിലവിളക്ക്", en: "Nilavilakku", hint: "Sandhya", cat: "home" },
  { ml: "അമ്മിക്കല്ല്", en: "Ammikkallu", hint: "Bhaaram", cat: "home" },
  { ml: "പായ", en: "Paaya", hint: "Thara", cat: "home" },
  { ml: "കുട", en: "Kuda", hint: "Maravi", cat: "home" },
  { ml: "കിണർ", en: "Kinar", hint: "Aazham", cat: "home" },
  { ml: "പ്രഷർ കുക്കർ", en: "Pressure cooker", hint: "Shabdam", cat: "home" },

  // ആളുകൾ
  { ml: "കല്യാണ ബ്രോക്കർ", en: "Kalyana broker", hint: "Photo", cat: "people" },
  { ml: "ഗൾഫുകാരൻ", en: "Gulfukaran", hint: "Petti", cat: "people" },
  { ml: "ബസ് കണ്ടക്ടർ", en: "Bus conductor", hint: "Chillara", cat: "people" },
  { ml: "അമ്മായി", en: "Ammayi", hint: "Chodyam", cat: "people" },
  { ml: "പൂജാരി", en: "Poojari", hint: "Mani", cat: "people" },
  { ml: "തെങ്ങുകയറ്റക്കാരൻ", en: "Thengukayattakkaran", hint: "Uyaram", cat: "people" },
  { ml: "ട്യൂഷൻ ടീച്ചർ", en: "Tuition teacher", hint: "Vaikunneram", cat: "people" },
  { ml: "നാട്ടിലെ ഗുണ്ട", en: "Naattile gunda", hint: "Meesha", cat: "people" },
  { ml: "രാഷ്ട്രീയക്കാരൻ", en: "Rashtreeyakkaran", hint: "Chiri", cat: "people" },

  // ആഘോഷം
  { ml: "ഓണം", en: "Onam", hint: "Avadhi", cat: "fest" },
  { ml: "വിഷു", en: "Vishu", hint: "Raavile", cat: "fest" },
  { ml: "പൂക്കളം", en: "Pookkalam", hint: "Vattam", cat: "fest" },
  { ml: "വള്ളംകളി", en: "Vallamkali", hint: "Aavesham", cat: "fest" },
  { ml: "തെയ്യം", en: "Theyyam", hint: "Chuvappu", cat: "fest" },
  { ml: "മാവേലി", en: "Maveli", hint: "Kuda", cat: "fest" },
  { ml: "തൃശ്ശൂർ പൂരം", en: "Thrissur pooram", hint: "Shabdam", cat: "fest" },
  { ml: "കൈനീട്ടം", en: "Kaineettam", hint: "Santhosham", cat: "fest" },
  { ml: "ഗാനമേള", en: "Ganamela", hint: "Raathri", cat: "fest" },

  // സിനിമ
  { ml: "ദൃശ്യം", en: "Drishyam", hint: "Kudumbam", cat: "film" },
  { ml: "മണിച്ചിത്രത്താഴ്", en: "Manichitrathazhu", hint: "Veedu", cat: "film" },
  { ml: "കിലുക്കം", en: "Kilukkam", hint: "Thanuppu", cat: "film" },
  { ml: "പ്രേമം", en: "Premam", hint: "College", cat: "film" },
  { ml: "നാടോടിക്കാറ്റ്", en: "Nadodikkattu", hint: "Joli", cat: "film" },
  { ml: "ആവേശം", en: "Aavesham", hint: "Hostel", cat: "film" },
  { ml: "മഞ്ഞുമ്മൽ ബോയ്സ്", en: "Manjummel Boys", hint: "Yaathra", cat: "film" },
  { ml: "പുലിമുരുകൻ", en: "Pulimurugan", hint: "Kaadu", cat: "film" },

  // ജീവികൾ
  { ml: "ആന", en: "Aana", hint: "Ambalam", cat: "animal" },
  { ml: "കാക്ക", en: "Kaakka", hint: "Raavile", cat: "animal" },
  { ml: "കൊതുക്", en: "Kothuku", hint: "Urakkam", cat: "animal" },
  { ml: "പാമ്പ്", en: "Paambu", hint: "Parambu", cat: "animal" },
  { ml: "പാറ്റ", en: "Paatta", hint: "Adukkala", cat: "animal" },
  { ml: "പോത്ത്", en: "Pothu", hint: "Vellam", cat: "animal" },
  { ml: "കോഴി", en: "Kozhi", hint: "Muttam", cat: "animal" },
  { ml: "പല്ലി", en: "Palli (lizard)", hint: "Chumar", cat: "animal" },
];

// Double word rounds: two similar words. The game picks which one the imposter gets.
const PAIRS = [
  { cat: "food",   words: [{ ml: "പുട്ട്", en: "Puttu" }, { ml: "ഇടിയപ്പം", en: "Idiyappam" }] },
  { cat: "food",   words: [{ ml: "പൊറോട്ട", en: "Porotta" }, { ml: "ചപ്പാത്തി", en: "Chappathi" }] },
  { cat: "food",   words: [{ ml: "കപ്പ", en: "Kappa" }, { ml: "ചേന", en: "Chena" }] },
  { cat: "place",  words: [{ ml: "ചായക്കട", en: "Chayakkada" }, { ml: "തട്ടുകട", en: "Thattukada" }] },
  { cat: "home",   words: [{ ml: "മുണ്ട്", en: "Mundu" }, { ml: "ലുങ്കി", en: "Lungi" }] },
  { cat: "fest",   words: [{ ml: "ഓണം", en: "Onam" }, { ml: "വിഷു", en: "Vishu" }] },
  { cat: "fest",   words: [{ ml: "തെയ്യം", en: "Theyyam" }, { ml: "കഥകളി", en: "Kathakali" }] },
  { cat: "animal", words: [{ ml: "പല്ലി", en: "Palli (lizard)" }, { ml: "പാറ്റ", en: "Paatta" }] },
  { cat: "scene",  words: [{ ml: "ഹർത്താൽ", en: "Harthal" }, { ml: "മഴ അവധി", en: "Mazha avadhi" }] },
  { cat: "scene",  words: [{ ml: "കല്യാണം വിളി", en: "Kalyanam vili" }, { ml: "പെണ്ണുകാണൽ", en: "Pennukaanal" }] },
];

if (typeof module !== "undefined") module.exports = { CATEGORIES, WORDS, PAIRS };
