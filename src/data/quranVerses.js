// Verse für „Vers des Tages“: 60 Verse quer durch den Quran (Sure 2 bis 76),
// bewusst ohne al-Fatiha und ohne die kurzen Suren am Ende.
//
// Verstext: Tanzil Project (tanzil.net), Uthmani, unverändert übernommen.
//
// Übersetzung (zweites Feld): wortgetreu und unverändert aus „Der edle Qur’ān
// und die Übersetzung seiner Bedeutungen in die deutsche Sprache“,
// ʿAbdullāh aṣ-Ṣāmit (Frank Bubenheim) und Dr. Nadeem Elyas, herausgegeben vom
// King-Fahd-Komplex, Medina. Nicht umformulieren, auch keine Schreibweisen
// oder Satzzeichen anpassen: Das ist Bedingung der Quelle.
//   Translation of the meanings of the Noble Qur'an
//   Language: German · Translation ID: german_bubenheim
//   Source: https://quranenc.com
//   URL: https://quranenc.com/en/browse/german_bubenheim
//   Last update: 2026-11-03 17:20:04 (v1.1.5-csv.1)
//   Check for updates: https://quranenc.com/check/german_bubenheim/v1.1.5-csv.1
//
// Eigene Wortbedeutungen gibt es nicht. Zu jedem Wort steht die Stelle, die ihm
// in der Übersetzung entspricht (Schreibweise: utils/passage.js). Diese
// Zuordnung stammt von Kalima+, nicht aus der Quelle. Eigene Erklärungen zu den
// Versen gibt es bewusst nicht: nur mit Beleg eines Gelehrten.
//
// Tupel: [Sure:Vers, Übersetzung, Wörter]
// Wort:  [Text, Stelle in der Übersetzung, Einträge aus quranTop500]
//
// Stelle „-“: Das Wort hat im Deutschen keine eigene Entsprechung. „~“ davor:
// Die Stelle gibt das Wort nur frei wieder; sie wird gezeigt, nicht abgefragt.
//
// Die Texte der Wörter ergeben, mit Leerzeichen verbunden, genau den Vers;
// Pausenzeichen hängen am Wort davor. Bei den Einträgen steht der
// Haupteintrag vorne, danach Vor- und Nachsilben. „-“ heißt: Das Wort selbst
// steht nicht in quranTop500. Ein Eintrag dahinter ist dann nur verwandt.

const ROWS = [
  ["2:21", "O ihr Menschen! Dient eurem Herrn, Der euch und diejenigen vor euch erschaffen hat, auf daß ihr gottesfürchtig werden möget!",
    [["يَٰٓأَيُّهَا", "O ihr", "75 44 33"], ["ٱلنَّاسُ", "Menschen", "73"], ["ٱعْبُدُوا۟", "Dient", "116 2"], ["رَبَّكُمُ", "eurem Herrn", "24 7"], ["ٱلَّذِى", "Der", "18"], ["خَلَقَكُمْ", "euch#1 … erschaffen hat", "80 7"], ["وَٱلَّذِينَ", "und diejenigen", "18 1"], ["مِن", "-", "6"], ["قَبْلِكُمْ", "vor euch", "72 7"], ["لَعَلَّكُمْ", "auf daß ihr", "110 7"], ["تَتَّقُونَ", "gottesfürchtig werden", "86 2"]]],
  ["2:42", "Und verdeckt nicht das Wahre durch das Falsche, und verschweigt nicht die Wahrheit, wo ihr doch wißt!",
    [["وَلَا", "Und … nicht#1", "12 1"], ["تَلْبِسُوا۟", "verdeckt", "- 2"], ["ٱلْحَقَّ", "das Wahre", "71"], ["بِٱلْبَٰطِلِ", "durch das Falsche", "420 10"], ["وَتَكْتُمُوا۟", "und verschweigt", "492 1 2"], ["ٱلْحَقَّ", "die Wahrheit", "71"], ["وَأَنتُمْ", "wo ihr doch", "7 1"], ["تَعْلَمُونَ", "wißt", "40 2"]]],
  ["3:31", "Sag: Wenn ihr Allah liebt, dann folgt mir. So liebt euch Allah und vergibt euch eure Sünden. Allah ist Allvergebend und Barmherzig.",
    [["قُلْ", "Sag", "15"], ["إِن", "Wenn", "28"], ["كُنتُمْ", "-", "21 7"], ["تُحِبُّونَ", "ihr … liebt#1", "200 2"], ["ٱللَّهَ", "Allah#1", "9"], ["فَٱتَّبِعُونِى", "dann folgt mir", "105 8 20"], ["يُحْبِبْكُمُ", "So liebt euch", "200 7"], ["ٱللَّهُ", "Allah#2", "9"], ["وَيَغْفِرْ", "und vergibt", "193 1"], ["لَكُمْ", "euch#2", "3 7"], ["ذُنُوبَكُمْ ۗ", "eure Sünden", "327 7"], ["وَٱللَّهُ", "Allah#3", "9 1"], ["غَفُورٌۭ", "Allvergebend", "137"], ["رَّحِيمٌۭ", "Barmherzig", "120"]]],
  ["3:189", "Allah gehört die Herrschaft der Himmel und der Erde. Allah hat zu allem die Macht.",
    [["وَلِلَّهِ", "Allah gehört", "9 3 1"], ["مُلْكُ", "die Herrschaft", "258"], ["ٱلسَّمَٰوَٰتِ", "der Himmel", "51"], ["وَٱلْأَرْضِ ۗ", "und der Erde", "36 1"], ["وَٱللَّهُ", "Allah#2", "9 1"], ["عَلَىٰ", "zu", "19"], ["كُلِّ", "allem", "45"], ["شَىْءٍۢ", "allem", "57"], ["قَدِيرٌ", "hat … die Macht", "266"]]],
  ["4:110", "Und wer etwas Böses tut oder sich selbst Unrecht zufügt und hierauf Allah um Vergebung bittet, wird Allah Allvergebend und Barmherzig finden.",
    [["وَمَن", "Und wer", "26 1"], ["يَعْمَلْ", "tut", "65"], ["سُوٓءًا", "etwas Böses", "247"], ["أَوْ", "oder", "58"], ["يَظْلِمْ", "Unrecht zufügt", "123"], ["نَفْسَهُۥ", "sich selbst", "53 5"], ["ثُمَّ", "hierauf", "48"], ["يَسْتَغْفِرِ", "um Vergebung bittet", "303"], ["ٱللَّهَ", "Allah#1", "9"], ["يَجِدِ", "wird … finden", "127"], ["ٱللَّهَ", "Allah#2", "9"], ["غَفُورًۭا", "Allvergebend", "137"], ["رَّحِيمًۭا", "Barmherzig", "120"]]],
  ["5:9", "Allah hat denen, die glauben und rechtschaffene Werke tun, versprochen, daß es für sie Vergebung und großartigen Lohn geben wird.",
    [["وَعَدَ", "hat … versprochen", "190"], ["ٱللَّهُ", "Allah", "9"], ["ٱلَّذِينَ", "denen, die", "18"], ["ءَامَنُوا۟", "glauben", "31 2"], ["وَعَمِلُوا۟", "und#1 … tun", "65 1 2"], ["ٱلصَّٰلِحَٰتِ ۙ", "rechtschaffene Werke", "206"], ["لَهُم", "für sie", "3 4"], ["مَّغْفِرَةٌۭ", "Vergebung", "396"], ["وَأَجْرٌ", "und#2 … Lohn", "129 1"], ["عَظِيمٌۭ", "großartigen", "124"]]],
  ["6:32", "Das diesseitige Leben ist nur Spiel und Zerstreuung. Die jenseitige Wohnstätte ist für diejenigen, die gottesfürchtig sind, wahrlich besser. Begreift ihr denn nicht?",
    [["وَمَا", "~nur", "25 1"], ["ٱلْحَيَوٰةُ", "Leben", "165"], ["ٱلدُّنْيَآ", "diesseitige", "121"], ["إِلَّا", "~nur", "29"], ["لَعِبٌۭ", "Spiel", "-"], ["وَلَهْوٌۭ ۖ", "und Zerstreuung", "- 1"], ["وَلَلدَّارُ", "Wohnstätte … wahrlich", "257 1 la"], ["ٱلْءَاخِرَةُ", "jenseitige", "93"], ["خَيْرٌۭ", "besser", "82"], ["لِّلَّذِينَ", "für diejenigen, die", "18 3"], ["يَتَّقُونَ ۗ", "gottesfürchtig sind", "86 2"], ["أَفَلَا", "denn nicht", "12 32 8"], ["تَعْقِلُونَ", "Begreift ihr", "252 2"]]],
  ["7:23", "Sie sagten: Unser Herr, wir haben uns selbst Unrecht zugefügt. Wenn Du uns nicht vergibst und Dich unser erbarmst, werden wir ganz gewiß zu den Verlorenen gehören.",
    [["قَالَا", "Sie sagten", "15 42"], ["رَبَّنَا", "Unser Herr", "24 11"], ["ظَلَمْنَآ", "wir haben … Unrecht zugefügt", "123 11"], ["أَنفُسَنَا", "uns selbst", "53 11"], ["وَإِن", "Wenn", "28 1"], ["لَّمْ", "nicht", "46"], ["تَغْفِرْ", "Du … vergibst", "193"], ["لَنَا", "uns#2", "3 11"], ["وَتَرْحَمْنَا", "und Dich unser erbarmst", "401 1 11"], ["لَنَكُونَنَّ", "werden wir ganz gewiß … gehören", "21 la"], ["مِنَ", "~zu", "6"], ["ٱلْخَٰسِرِينَ", "den Verlorenen", "357"]]],
  ["7:34", "Jede Gemeinschaft hat eine (festgesetzte) Frist. Und wenn nun ihre Frist kommt, können sie (sie) weder um eine Stunde hinausschieben noch sie vorverlegen.",
    [["وَلِكُلِّ", "Jede", "45 3 1"], ["أُمَّةٍ", "Gemeinschaft", "197"], ["أَجَلٌۭ ۖ", "eine#1 … Frist#1", "237"], ["فَإِذَا", "Und wenn nun", "37 8"], ["جَآءَ", "kommt", "64"], ["أَجَلُهُمْ", "ihre Frist", "237 4"], ["لَا", "weder", "12"], ["يَسْتَأْخِرُونَ", "hinausschieben", "- 2"], ["سَاعَةًۭ ۖ", "um eine Stunde", "259"], ["وَلَا", "noch", "12 1"], ["يَسْتَقْدِمُونَ", "vorverlegen", "- 2"]]],
  ["7:204", "Und wenn der Qur’an vorgetragen wird, dann hört ihm zu und horcht hin, auf daß ihr Erbarmen finden möget!",
    [["وَإِذَا", "Und wenn", "37 1"], ["قُرِئَ", "vorgetragen wird", "-"], ["ٱلْقُرْءَانُ", "der Qur’an", "189"], ["فَٱسْتَمِعُوا۟", "dann hört … zu", "- 160 8 2"], ["لَهُۥ", "ihm", "3 5"], ["وَأَنصِتُوا۟", "und horcht hin", "- 1 2"], ["لَعَلَّكُمْ", "auf daß ihr", "110 7"], ["تُرْحَمُونَ", "Erbarmen finden", "401 2"]]],
  ["9:51", "Sag: Uns wird nur das treffen, was Allah für uns bestimmt hat. Er ist unser Schutzherr. Auf Allah sollen sich die Gläubigen verlassen.",
    [["قُل", "Sag", "15"], ["لَّن", "~wird nur", "125"], ["يُصِيبَنَآ", "Uns … treffen", "199 11"], ["إِلَّا", "~nur", "29"], ["مَا", "das … was", "16"], ["كَتَبَ", "bestimmt hat", "253"], ["ٱللَّهُ", "Allah#1", "9"], ["لَنَا", "für uns", "3 11"], ["هُوَ", "Er", "5"], ["مَوْلَىٰنَا ۚ", "unser Schutzherr", "- 144 11"], ["وَعَلَى", "Auf", "19 1"], ["ٱللَّهِ", "Allah#2", "9"], ["فَلْيَتَوَكَّلِ", "sollen sich … verlassen", "305 8"], ["ٱلْمُؤْمِنُونَ", "die Gläubigen", "76"]]],
  ["10:44", "Gewiß, Allah fügt den Menschen kein Unrecht zu, sondern die Menschen fügen sich selbst Unrecht zu.",
    [["إِنَّ", "Gewiß", "14"], ["ٱللَّهَ", "Allah", "9"], ["لَا", "kein", "12"], ["يَظْلِمُ", "fügt … Unrecht zu#1", "123"], ["ٱلنَّاسَ", "den Menschen", "73"], ["شَيْـًۭٔا", "-", "57"], ["وَلَٰكِنَّ", "sondern", "109 1"], ["ٱلنَّاسَ", "die Menschen", "73"], ["أَنفُسَهُمْ", "sich selbst", "53 4"], ["يَظْلِمُونَ", "fügen … Unrecht zu#2", "123 2"]]],
  ["10:55", "Sicherlich, Allah gehört (alles), was in den Himmeln und auf der Erde ist. Sicherlich, Allahs Versprechen ist wahr. Aber die meisten von ihnen wissen nicht.",
    [["أَلَآ", "Sicherlich#1", "308"], ["إِنَّ", "-", "14"], ["لِلَّهِ", "Allah gehört", "9 3"], ["مَا", "was", "16"], ["فِى", "in", "13"], ["ٱلسَّمَٰوَٰتِ", "den Himmeln", "51"], ["وَٱلْأَرْضِ ۗ", "und auf der Erde", "36 1"], ["أَلَآ", "Sicherlich#2", "308"], ["إِنَّ", "-", "14"], ["وَعْدَ", "Versprechen", "255"], ["ٱللَّهِ", "Allahs", "9"], ["حَقٌّۭ", "wahr", "71"], ["وَلَٰكِنَّ", "Aber", "109 1"], ["أَكْثَرَهُمْ", "die meisten von ihnen", "156 4"], ["لَا", "nicht", "12"], ["يَعْلَمُونَ", "wissen", "40 2"]]],
  ["11:115", "Und sei standhaft; denn Allah läßt den Lohn der Gutes Tuenden nicht verlorengehen.",
    [["وَٱصْبِرْ", "Und sei standhaft", "214 1"], ["فَإِنَّ", "denn", "14 8"], ["ٱللَّهَ", "Allah", "9"], ["لَا", "nicht", "12"], ["يُضِيعُ", "läßt … verlorengehen", "-"], ["أَجْرَ", "den Lohn", "129"], ["ٱلْمُحْسِنِينَ", "der Gutes Tuenden", "317"]]],
  ["12:2", "Wir haben es als einen arabischen Qur’an hinabgesandt, auf daß ihr begreifen möget.",
    [["إِنَّآ", "~Wir", "14 11"], ["أَنزَلْنَٰهُ", "haben es … hinabgesandt", "81 11 5"], ["قُرْءَٰنًا", "Qur’an", "189"], ["عَرَبِيًّۭا", "arabischen", "-"], ["لَّعَلَّكُمْ", "auf daß ihr", "110 7"], ["تَعْقِلُونَ", "begreifen", "252 2"]]],
  ["13:26", "Allah gewährt die Versorgung großzügig, wem Er will, und bemißt auch. Und sie sind froh über das diesseitige Leben; aber das diesseitige Leben (zählt) im Jenseits nur als (vergänglicher) Nießbrauch.",
    [["ٱللَّهُ", "Allah", "9"], ["يَبْسُطُ", "gewährt … großzügig", "-"], ["ٱلرِّزْقَ", "die Versorgung", "226"], ["لِمَن", "wem", "26 3"], ["يَشَآءُ", "Er will", "74"], ["وَيَقْدِرُ ۚ", "und bemißt", "438 1"], ["وَفَرِحُوا۟", "Und sie sind froh", "- 1 2"], ["بِٱلْحَيَوٰةِ", "über das … Leben#1", "165 10"], ["ٱلدُّنْيَا", "diesseitige#1", "121"], ["وَمَا", "~nur", "25 1"], ["ٱلْحَيَوٰةُ", "Leben#2", "165"], ["ٱلدُّنْيَا", "diesseitige#2", "121"], ["فِى", "im", "13"], ["ٱلْءَاخِرَةِ", "Jenseits", "93"], ["إِلَّا", "~nur", "29"], ["مَتَٰعٌۭ", "Nießbrauch", "337"]]],
  ["14:38", "Unser Herr, Du weißt ja, was wir verbergen und was wir offenlegen; vor Allah ist nichts verborgen, weder auf der Erde noch im Himmel.",
    [["رَبَّنَآ", "Unser Herr", "24 11"], ["إِنَّكَ", "Du … ja", "14 17"], ["تَعْلَمُ", "Du weißt", "40"], ["مَا", "was#1", "16"], ["نُخْفِى", "wir verbergen", "-"], ["وَمَا", "und was", "16 1"], ["نُعْلِنُ ۗ", "wir offenlegen", "-"], ["وَمَا", "nichts", "25 1"], ["يَخْفَىٰ", "verborgen", "-"], ["عَلَى", "vor", "19"], ["ٱللَّهِ", "Allah", "9"], ["مِن", "-", "6"], ["شَىْءٍۢ", "nichts", "57"], ["فِى", "auf", "13"], ["ٱلْأَرْضِ", "der Erde", "36"], ["وَلَا", "noch", "12 1"], ["فِى", "im", "13"], ["ٱلسَّمَآءِ", "Himmel", "51"]]],
  ["15:49", "Tue Meinen Dienern kund, daß Ich es bin, der Allvergebend und Barmherzig ist,",
    [["۞ نَبِّئْ", "Tue … kund", "263"], ["عِبَادِىٓ", "Meinen Dienern", "107 20"], ["أَنِّىٓ", "daß Ich", "43 20"], ["أَنَا", "Ich es bin", "20"], ["ٱلْغَفُورُ", "Allvergebend", "137"], ["ٱلرَّحِيمُ", "Barmherzig", "120"]]],
  ["16:18", "Und wenn ihr die Gunst(erweise) Allahs aufzählen wolltet, könntet ihr sie nicht erfassen. Allah ist wahrlich Allvergebend und Barmherzig.",
    [["وَإِن", "Und wenn", "28 1"], ["تَعُدُّوا۟", "ihr#1 … aufzählen", "- 2"], ["نِعْمَةَ", "die Gunst(erweise)", "246"], ["ٱللَّهِ", "Allahs", "9"], ["لَا", "nicht", "12"], ["تُحْصُوهَآ ۗ", "könntet ihr sie … erfassen", "- 2 22"], ["إِنَّ", "wahrlich", "14"], ["ٱللَّهَ", "Allah", "9"], ["لَغَفُورٌۭ", "wahrlich Allvergebend", "137 la"], ["رَّحِيمٌۭ", "Barmherzig", "120"]]],
  ["16:78", "Und Allah hat euch aus den Leibern eurer Mütter hervorgebracht, während ihr nichts wußtet. Und Er hat euch Gehör, Augenlicht und Herzen gegeben, auf daß ihr dankbar sein möget.",
    [["وَٱللَّهُ", "Und Allah", "9 1"], ["أَخْرَجَكُم", "hat euch#1 … hervorgebracht", "131 7"], ["مِّنۢ", "aus", "6"], ["بُطُونِ", "den Leibern", "-"], ["أُمَّهَٰتِكُمْ", "eurer Mütter", "345 7"], ["لَا", "nichts", "12"], ["تَعْلَمُونَ", "ihr#1 … wußtet", "40 2"], ["شَيْـًۭٔا", "nichts", "57"], ["وَجَعَلَ", "Und Er hat … gegeben", "47 1"], ["لَكُمُ", "euch#2", "3 7"], ["ٱلسَّمْعَ", "Gehör", "468"], ["وَٱلْأَبْصَٰرَ", "Augenlicht", "256 1"], ["وَٱلْأَفْـِٔدَةَ ۙ", "und Herzen", "- 1"], ["لَعَلَّكُمْ", "auf daß ihr", "110 7"], ["تَشْكُرُونَ", "dankbar sein", "262 2"]]],
  ["17:9", "Gewiß, dieser Qur’an leitet zu dem, was richtiger ist, und verkündet den Gläubigen, die rechtschaffene Werke tun, daß es für sie großen Lohn geben wird",
    [["إِنَّ", "Gewiß", "14"], ["هَٰذَا", "dieser", "hadha 33"], ["ٱلْقُرْءَانَ", "Qur’an", "189"], ["يَهْدِى", "leitet", "99"], ["لِلَّتِى", "zu dem, was", "18 3"], ["هِىَ", "~ist", "22"], ["أَقْوَمُ", "richtiger", "-"], ["وَيُبَشِّرُ", "und verkündet", "315 1"], ["ٱلْمُؤْمِنِينَ", "den Gläubigen", "76"], ["ٱلَّذِينَ", "die", "18"], ["يَعْمَلُونَ", "tun", "65 2"], ["ٱلصَّٰلِحَٰتِ", "rechtschaffene Werke", "206"], ["أَنَّ", "daß", "43"], ["لَهُمْ", "für sie", "3 4"], ["أَجْرًۭا", "Lohn", "129"], ["كَبِيرًۭا", "großen", "304"]]],
  ["18:30", "Diejenigen, die glauben und rechtschaffene Werke tun - gewiß, Wir lassen den Lohn derer nicht verlorengehen, die die besten Taten begehen.",
    [["إِنَّ", "-", "14"], ["ٱلَّذِينَ", "Diejenigen, die", "18"], ["ءَامَنُوا۟", "glauben", "31 2"], ["وَعَمِلُوا۟", "und … tun", "65 1 2"], ["ٱلصَّٰلِحَٰتِ", "rechtschaffene Werke", "206"], ["إِنَّا", "gewiß, Wir", "14 11"], ["لَا", "nicht", "12"], ["نُضِيعُ", "lassen … verlorengehen", "-"], ["أَجْرَ", "den Lohn", "129"], ["مَنْ", "derer … die#2", "26"], ["أَحْسَنَ", "die besten … begehen", "495"], ["عَمَلًا", "Taten", "184"]]],
  ["19:40", "Gewiß, Wir sind es, die Wir die Erde und (all die,) die auf ihr sind, erben werden. Und zu Uns werden sie zurückgebracht.",
    [["إِنَّا", "Gewiß, Wir", "14 11"], ["نَحْنُ", "Wir sind es", "11"], ["نَرِثُ", "erben werden", "-"], ["ٱلْأَرْضَ", "die Erde", "36"], ["وَمَنْ", "und (all die,) die", "26 1"], ["عَلَيْهَا", "auf ihr", "19 22"], ["وَإِلَيْنَا", "Und zu Uns", "27 1 11"], ["يُرْجَعُونَ", "werden sie zurückgebracht", "157 2"]]],
  ["20:14", "Gewiß, Ich bin Allah. Es gibt keinen Gott außer Mir. So diene Mir und verrichte das Gebet zu Meinem Gedenken.",
    [["إِنَّنِىٓ", "Gewiß, Ich", "14 20"], ["أَنَا", "Ich bin", "20"], ["ٱللَّهُ", "Allah", "9"], ["لَآ", "keinen", "12"], ["إِلَٰهَ", "Gott", "97"], ["إِلَّآ", "außer", "29"], ["أَنَا۠", "Mir#1", "20"], ["فَٱعْبُدْنِى", "So diene Mir", "116 8 20"], ["وَأَقِمِ", "und verrichte", "229 1"], ["ٱلصَّلَوٰةَ", "das Gebet", "150"], ["لِذِكْرِىٓ", "zu Meinem Gedenken", "166 3 20"]]],
  ["21:25", "Und Wir haben vor dir keinen Gesandten gesandt, dem Wir nicht (die Weisung) eingegeben hätten: „Es gibt keinen Gott außer Mir, so dient Mir!",
    [["وَمَآ", "keinen#1", "25 1"], ["أَرْسَلْنَا", "Wir haben … gesandt", "108 11"], ["مِن", "-", "6"], ["قَبْلِكَ", "vor dir", "72 17"], ["مِن", "-", "6"], ["رَّسُولٍ", "Gesandten", "49"], ["إِلَّا", "-", "29"], ["نُوحِىٓ", "Wir#2 … eingegeben hätten", "180"], ["إِلَيْهِ", "dem", "27 5"], ["أَنَّهُۥ", "-", "43 5"], ["لَآ", "keinen#2", "12"], ["إِلَٰهَ", "Gott", "97"], ["إِلَّآ", "außer", "29"], ["أَنَا۠", "Mir#1", "20"], ["فَٱعْبُدُونِ", "so dient Mir", "116 8 20"]]],
  ["22:64", "Ihm gehört (alles), was in den Himmeln und was auf der Erde ist; Allah ist wahrlich der Unbedürftige und Lobenswürdige.",
    [["لَّهُۥ", "Ihm gehört", "3 5"], ["مَا", "was#1", "16"], ["فِى", "in", "13"], ["ٱلسَّمَٰوَٰتِ", "den Himmeln", "51"], ["وَمَا", "und was", "16 1"], ["فِى", "auf", "13"], ["ٱلْأَرْضِ ۗ", "der Erde", "36"], ["وَإِنَّ", "wahrlich", "14 1"], ["ٱللَّهَ", "Allah", "9"], ["لَهُوَ", "~wahrlich", "5 la"], ["ٱلْغَنِىُّ", "der Unbedürftige", "450"], ["ٱلْحَمِيدُ", "Lobenswürdige", "- 278"]]],
  ["23:78", "Er ist es, Der euch Gehör, Augenlicht und Herzen hat entstehen lassen. Wie wenig dankbar ihr seid!",
    [["وَهُوَ", "Er ist es", "5 1"], ["ٱلَّذِىٓ", "Der", "18"], ["أَنشَأَ", "hat entstehen lassen", "-"], ["لَكُمُ", "euch", "3 7"], ["ٱلسَّمْعَ", "Gehör", "468"], ["وَٱلْأَبْصَٰرَ", "Augenlicht", "256 1"], ["وَٱلْأَفْـِٔدَةَ ۚ", "und Herzen", "- 1"], ["قَلِيلًۭا", "wenig", "186"], ["مَّا", "~Wie", "16"], ["تَشْكُرُونَ", "dankbar ihr seid", "262 2"]]],
  ["24:52", "Wer Allah und Seinem Gesandten gehorcht, Allah fürchtet und sich vor Ihm hütet, das sind die Erfolgreichen.",
    [["وَمَن", "Wer", "26 1"], ["يُطِعِ", "gehorcht", "179"], ["ٱللَّهَ", "Allah#1", "9"], ["وَرَسُولَهُۥ", "und Seinem Gesandten", "49 1 5"], ["وَيَخْشَ", "fürchtet", "301 1"], ["ٱللَّهَ", "Allah#2", "9"], ["وَيَتَّقْهِ", "und sich vor Ihm hütet", "86 1 5"], ["فَأُو۟لَٰٓئِكَ", "das sind", "23 8"], ["هُمُ", "-", "4"], ["ٱلْفَآئِزُونَ", "die Erfolgreichen", "-"]]],
  ["25:30", "Und der Gesandte sagt: „O mein Herr, mein Volk mied diesen Qur’an unter Mißachtung.",
    [["وَقَالَ", "Und … sagt", "15 1"], ["ٱلرَّسُولُ", "der Gesandte", "49"], ["يَٰرَبِّ", "O mein Herr", "24 44 20"], ["إِنَّ", "-", "14"], ["قَوْمِى", "mein Volk", "39 20"], ["ٱتَّخَذُوا۟", "~mied", "115 2"], ["هَٰذَا", "diesen", "hadha 33"], ["ٱلْقُرْءَانَ", "Qur’an", "189"], ["مَهْجُورًۭا", "~unter Mißachtung", "-"]]],
  ["26:88", "an dem Tag, da weder Besitz noch Söhne (jemandem) nützen,",
    [["يَوْمَ", "an dem Tag, da", "34"], ["لَا", "weder", "12"], ["يَنفَعُ", "nützen", "368"], ["مَالٌۭ", "Besitz", "145"], ["وَلَا", "noch", "12 1"], ["بَنُونَ", "Söhne", "155"]]],
  ["27:79", "So verlasse dich auf Allah, denn du verfährst nach der offenkundigen Wahrheit.",
    [["فَتَوَكَّلْ", "So verlasse dich", "305 8"], ["عَلَى", "auf", "19"], ["ٱللَّهِ ۖ", "Allah", "9"], ["إِنَّكَ", "~denn du", "14 17"], ["عَلَى", "nach", "19"], ["ٱلْحَقِّ", "der … Wahrheit", "71"], ["ٱلْمُبِينِ", "offenkundigen", "119"]]],
  ["28:70", "Und Er ist Allah. Es gibt keinen Gott außer Ihm. (Alles) Lob gehört Ihm in der diesseitigen und in der jenseitigen Welt! Ihm gehört das Urteil, und zu Ihm werdet ihr zurückgebracht.",
    [["وَهُوَ", "Und Er", "5 1"], ["ٱللَّهُ", "Allah", "9"], ["لَآ", "keinen", "12"], ["إِلَٰهَ", "Gott", "97"], ["إِلَّا", "außer", "29"], ["هُوَ ۖ", "Ihm#1", "5"], ["لَهُ", "gehört Ihm", "3 5"], ["ٱلْحَمْدُ", "Lob", "278"], ["فِى", "in#1", "13"], ["ٱلْأُولَىٰ", "der diesseitigen", "154"], ["وَٱلْءَاخِرَةِ ۖ", "und in der jenseitigen Welt", "93 1"], ["وَلَهُ", "Ihm gehört", "3 1 5"], ["ٱلْحُكْمُ", "das Urteil", "381"], ["وَإِلَيْهِ", "und zu Ihm", "27 1 5"], ["تُرْجَعُونَ", "werdet ihr zurückgebracht", "157 2"]]],
  ["29:44", "Allah hat die Himmel und die Erde in Wahrheit erschaffen. Darin ist wahrlich ein Zeichen für die Gläubigen.",
    [["خَلَقَ", "hat … erschaffen", "80"], ["ٱللَّهُ", "Allah", "9"], ["ٱلسَّمَٰوَٰتِ", "die Himmel", "51"], ["وَٱلْأَرْضَ", "und die Erde", "36 1"], ["بِٱلْحَقِّ ۚ", "in Wahrheit", "71 10"], ["إِنَّ", "wahrlich", "14"], ["فِى", "Darin", "13"], ["ذَٰلِكَ", "~Darin", "23"], ["لَءَايَةًۭ", "wahrlich ein Zeichen", "41 la"], ["لِّلْمُؤْمِنِينَ", "für die Gläubigen", "76 3"]]],
  ["29:69", "Diejenigen aber, die sich um Unsertwillen abmühen, werden Wir ganz gewiß Unsere Wege leiten. Und Allah ist wahrlich mit den Gutes Tuenden.",
    [["وَٱلَّذِينَ", "Diejenigen aber, die", "18 1"], ["جَٰهَدُوا۟", "sich … abmühen", "412 2"], ["فِينَا", "~um Unsertwillen", "13 11"], ["لَنَهْدِيَنَّهُمْ", "werden Wir ganz gewiß … leiten", "99 la 4"], ["سُبُلَنَا ۚ", "Unsere Wege", "84 11"], ["وَإِنَّ", "Und … wahrlich", "14 1"], ["ٱللَّهَ", "Allah", "9"], ["لَمَعَ", "wahrlich mit", "88 la"], ["ٱلْمُحْسِنِينَ", "den Gutes Tuenden", "317"]]],
  ["30:11", "Allah macht die Schöpfung am Anfang und wiederholt sie hierauf. Dann werdet ihr zu Ihm zurückgebracht.",
    [["ٱللَّهُ", "Allah", "9"], ["يَبْدَؤُا۟", "macht … am Anfang", "-"], ["ٱلْخَلْقَ", "die Schöpfung", "236"], ["ثُمَّ", "hierauf", "48"], ["يُعِيدُهُۥ", "wiederholt sie", "- 5"], ["ثُمَّ", "Dann", "48"], ["إِلَيْهِ", "zu Ihm", "27 5"], ["تُرْجَعُونَ", "werdet ihr … zurückgebracht", "157 2"]]],
  ["33:70", "O die ihr glaubt, fürchtet Allah und sagt treffende Worte,",
    [["يَٰٓأَيُّهَا", "O", "75 44 33"], ["ٱلَّذِينَ", "die", "18"], ["ءَامَنُوا۟", "ihr glaubt", "31 2"], ["ٱتَّقُوا۟", "fürchtet", "86 2"], ["ٱللَّهَ", "Allah", "9"], ["وَقُولُوا۟", "und sagt", "15 1 2"], ["قَوْلًۭا", "Worte", "136"], ["سَدِيدًۭا", "treffende", "-"]]],
  ["34:28", "Und Wir haben dich für die Menschen allesamt nur als Frohboten und Warner gesandt. Aber die meisten Menschen wissen nicht.",
    [["وَمَآ", "~nur", "25 1"], ["أَرْسَلْنَٰكَ", "Wir haben dich … gesandt", "108 11 17"], ["إِلَّا", "~nur", "29"], ["كَآفَّةًۭ", "allesamt", "-"], ["لِّلنَّاسِ", "für die Menschen", "73 3"], ["بَشِيرًۭا", "als Frohboten", "- 315"], ["وَنَذِيرًۭا", "und Warner", "216 1"], ["وَلَٰكِنَّ", "Aber", "109 1"], ["أَكْثَرَ", "die meisten", "156"], ["ٱلنَّاسِ", "Menschen#2", "73"], ["لَا", "nicht", "12"], ["يَعْلَمُونَ", "wissen", "40 2"]]],
  ["35:5", "O ihr Menschen, gewiß, Allahs Versprechen ist wahr. So soll euch das diesseitige Leben nicht täuschen, und nicht täuschen soll euch hinsichtlich Allahs der Täuscher.",
    [["يَٰٓأَيُّهَا", "O ihr", "75 44 33"], ["ٱلنَّاسُ", "Menschen", "73"], ["إِنَّ", "gewiß", "14"], ["وَعْدَ", "Versprechen", "255"], ["ٱللَّهِ", "Allahs#1", "9"], ["حَقٌّۭ ۖ", "wahr", "71"], ["فَلَا", "So … nicht#1", "12 8"], ["تَغُرَّنَّكُمُ", "soll euch#1 … täuschen#1", "- 7"], ["ٱلْحَيَوٰةُ", "Leben", "165"], ["ٱلدُّنْيَا ۖ", "diesseitige", "121"], ["وَلَا", "und nicht", "12 1"], ["يَغُرَّنَّكُم", "täuschen soll euch", "- 7"], ["بِٱللَّهِ", "hinsichtlich Allahs", "9 10"], ["ٱلْغَرُورُ", "der Täuscher", "-"]]],
  ["36:33", "Und ein Zeichen ist für sie die tote Erde. Wir machen sie lebendig und bringen aus ihr Körner hervor, so daß sie davon essen (können).",
    [["وَءَايَةٌۭ", "Und ein Zeichen", "41 1"], ["لَّهُمُ", "für sie", "3 4"], ["ٱلْأَرْضُ", "die … Erde", "36"], ["ٱلْمَيْتَةُ", "tote", "316"], ["أَحْيَيْنَٰهَا", "Wir machen sie lebendig", "240 11 22"], ["وَأَخْرَجْنَا", "und bringen … hervor", "131 1 11"], ["مِنْهَا", "aus ihr", "6 22"], ["حَبًّۭا", "Körner", "-"], ["فَمِنْهُ", "davon", "6 8 5"], ["يَأْكُلُونَ", "sie#3 … essen", "133 2"]]],
  ["38:29", "(Dies ist) ein gesegnetes Buch, das Wir zu dir hinabgesandt haben, damit sie über seine Zeichen nachsinnen und damit diejenigen bedenken, die Verstand besitzen.",
    [["كِتَٰبٌ", "Buch", "70"], ["أَنزَلْنَٰهُ", "das Wir … hinabgesandt haben", "81 11 5"], ["إِلَيْكَ", "zu dir", "27 17"], ["مُبَٰرَكٌۭ", "gesegnetes", "-"], ["لِّيَدَّبَّرُوٓا۟", "damit sie … nachsinnen", "- 3 2"], ["ءَايَٰتِهِۦ", "seine Zeichen", "41 5"], ["وَلِيَتَذَكَّرَ", "und damit … bedenken", "243 1 3"], ["أُو۟لُوا۟", "diejenigen … die … besitzen", "-"], ["ٱلْأَلْبَٰبِ", "Verstand", "-"]]],
  ["39:27", "Und Wir haben ja den Menschen in diesem Qur’an allerlei Gleichnisse geprägt, auf daß sie bedenken mögen -,",
    [["وَلَقَدْ", "ja", "38 1 la"], ["ضَرَبْنَا", "Wir haben … geprägt", "227 11"], ["لِلنَّاسِ", "den Menschen", "73 3"], ["فِى", "in", "13"], ["هَٰذَا", "diesem", "hadha 33"], ["ٱلْقُرْءَانِ", "Qur’an", "189"], ["مِن", "-", "6"], ["كُلِّ", "allerlei", "45"], ["مَثَلٍۢ", "Gleichnisse", "140"], ["لَّعَلَّهُمْ", "auf daß sie", "110 4"], ["يَتَذَكَّرُونَ", "bedenken", "243 2"]]],
  ["39:62", "Allah ist der Schöpfer von allem, und Er ist Sachwalter über alles.",
    [["ٱللَّهُ", "Allah", "9"], ["خَٰلِقُ", "der Schöpfer", "- 80"], ["كُلِّ", "allem", "45"], ["شَىْءٍۢ ۖ", "allem", "57"], ["وَهُوَ", "und Er", "5 1"], ["عَلَىٰ", "über", "19"], ["كُلِّ", "alles", "45"], ["شَىْءٍۢ", "alles", "57"], ["وَكِيلٌۭ", "Sachwalter", "452"]]],
  ["40:17", "Heute wird jeder Seele das vergolten, was sie erworben hat. Heute gibt es kein Unrecht. Gewiß, Allah ist schnell im Abrechnen.",
    [["ٱلْيَوْمَ", "Heute#1", "34"], ["تُجْزَىٰ", "wird … vergolten", "176"], ["كُلُّ", "jeder", "45"], ["نَفْسٍۭ", "Seele", "53"], ["بِمَا", "das … was", "16 10"], ["كَسَبَتْ ۚ", "sie erworben hat", "207"], ["لَا", "kein", "12"], ["ظُلْمَ", "Unrecht", "- 123"], ["ٱلْيَوْمَ ۚ", "Heute#2", "34"], ["إِنَّ", "Gewiß", "14"], ["ٱللَّهَ", "Allah", "9"], ["سَرِيعُ", "schnell", "-"], ["ٱلْحِسَابِ", "im Abrechnen", "313"]]],
  ["41:46", "Wer rechtschaffen handelt, der (tut es) zu seinem eigenen Vorteil, und wer Böses tut, der (tut es) zu seinem eigenen Nachteil. Und dein Herr ist keiner, der den Dienern Unrecht zufügt.",
    [["مَّنْ", "Wer", "26"], ["عَمِلَ", "handelt", "65"], ["صَٰلِحًۭا", "rechtschaffen", "173"], ["فَلِنَفْسِهِۦ ۖ", "zu seinem eigenen Vorteil", "53 8 3 5"], ["وَمَنْ", "und wer", "26 1"], ["أَسَآءَ", "Böses tut", "- 247 382"], ["فَعَلَيْهَا ۗ", "zu seinem eigenen Nachteil", "19 8 22"], ["وَمَا", "keiner", "25 1"], ["رَبُّكَ", "dein Herr", "24 17"], ["بِظَلَّٰمٍۢ", "der#3 … Unrecht zufügt", "- 123 10"], ["لِّلْعَبِيدِ", "den Dienern", "107 3"]]],
  ["42:25", "Er ist es, Der die Reue von Seinen Dienern annimmt und die Missetaten verzeiht. Und Er weiß, was ihr tut.",
    [["وَهُوَ", "Er ist es", "5 1"], ["ٱلَّذِى", "Der", "18"], ["يَقْبَلُ", "annimmt", "-"], ["ٱلتَّوْبَةَ", "die Reue", "- 203"], ["عَنْ", "von", "35"], ["عِبَادِهِۦ", "Seinen Dienern", "107 5"], ["وَيَعْفُوا۟", "und … verzeiht", "406 1"], ["عَنِ", "-", "35"], ["ٱلسَّيِّـَٔاتِ", "die Missetaten", "215"], ["وَيَعْلَمُ", "Und Er weiß", "40 1"], ["مَا", "was", "16"], ["تَفْعَلُونَ", "ihr tut", "141 2"]]],
  ["43:64", "Gewiß, Allah ist ja mein Herr und euer Herr; so dient Ihm. Das ist ein gerader Weg.",
    [["إِنَّ", "Gewiß", "14"], ["ٱللَّهَ", "Allah", "9"], ["هُوَ", "-", "5"], ["رَبِّى", "mein Herr", "24 20"], ["وَرَبُّكُمْ", "und euer Herr", "24 1 7"], ["فَٱعْبُدُوهُ ۚ", "so dient Ihm", "116 8 2 5"], ["هَٰذَا", "Das", "hadha 33"], ["صِرَٰطٌۭ", "Weg", "265"], ["مُّسْتَقِيمٌۭ", "gerader", "321"]]],
  ["45:22", "Und Allah hat die Himmel und die Erde in Wahrheit erschaffen, und damit jeder Seele das vergolten wird, was sie erworben hat, und es wird ihnen kein Unrecht zugefügt.",
    [["وَخَلَقَ", "hat#1 … erschaffen", "80 1"], ["ٱللَّهُ", "Allah", "9"], ["ٱلسَّمَٰوَٰتِ", "die Himmel", "51"], ["وَٱلْأَرْضَ", "und die Erde", "36 1"], ["بِٱلْحَقِّ", "in Wahrheit", "71 10"], ["وَلِتُجْزَىٰ", "und damit … vergolten wird", "176 1 3"], ["كُلُّ", "jeder", "45"], ["نَفْسٍۭ", "Seele", "53"], ["بِمَا", "das … was", "16 10"], ["كَسَبَتْ", "sie erworben hat", "207"], ["وَهُمْ", "ihnen", "4 1"], ["لَا", "kein", "12"], ["يُظْلَمُونَ", "wird#2 … Unrecht zugefügt", "123 2"]]],
  ["46:13", "Gewiß, diejenigen, die sagen: Unser Herr ist Allah und sich hierauf recht verhalten, über sie soll keine Furcht kommen, noch sollen sie traurig sein.",
    [["إِنَّ", "Gewiß", "14"], ["ٱلَّذِينَ", "diejenigen, die", "18"], ["قَالُوا۟", "sagen", "15 2"], ["رَبُّنَا", "Unser Herr", "24 11"], ["ٱللَّهُ", "Allah", "9"], ["ثُمَّ", "hierauf", "48"], ["ٱسْتَقَٰمُوا۟", "sich … recht verhalten", "- 2"], ["فَلَا", "keine", "12 8"], ["خَوْفٌ", "Furcht", "419"], ["عَلَيْهِمْ", "über sie", "19 4"], ["وَلَا", "noch", "12 1"], ["هُمْ", "sie#2", "4"], ["يَحْزَنُونَ", "traurig sein", "323 2"]]],
  ["47:7", "O die ihr glaubt, wenn ihr Allah(s Sache) helft, hilft Er euch und festigt eure Füße.",
    [["يَٰٓأَيُّهَا", "O", "75 44 33"], ["ٱلَّذِينَ", "die", "18"], ["ءَامَنُوٓا۟", "ihr glaubt", "31 2"], ["إِن", "wenn", "28"], ["تَنصُرُوا۟", "ihr#2 … helft", "211 2"], ["ٱللَّهَ", "Allah(s Sache)", "9"], ["يَنصُرْكُمْ", "hilft Er euch", "211 7"], ["وَيُثَبِّتْ", "und festigt", "- 1"], ["أَقْدَامَكُمْ", "eure Füße", "- 7"]]],
  ["49:18", "Gewiß, Allah kennt das Verborgene der Himmel und der Erde. Und Allah sieht wohl, was ihr tut.",
    [["إِنَّ", "Gewiß", "14"], ["ٱللَّهَ", "Allah#1", "9"], ["يَعْلَمُ", "kennt", "40"], ["غَيْبَ", "das Verborgene", "250"], ["ٱلسَّمَٰوَٰتِ", "der Himmel", "51"], ["وَٱلْأَرْضِ ۚ", "und der Erde", "36 1"], ["وَٱللَّهُ", "Und Allah", "9 1"], ["بَصِيرٌۢ", "sieht wohl", "241"], ["بِمَا", "was", "16 10"], ["تَعْمَلُونَ", "ihr tut", "65 2"]]],
  ["50:16", "Wir haben ja den Menschen erschaffen und wissen, was (alles ihm) seine Seele einflüstert, und Wir sind ihm doch näher als seine Halsschlagader,",
    [["وَلَقَدْ", "ja", "38 1 la"], ["خَلَقْنَا", "Wir haben … erschaffen", "80 11"], ["ٱلْإِنسَٰنَ", "den Menschen", "181"], ["وَنَعْلَمُ", "und wissen", "40 1"], ["مَا", "was", "16"], ["تُوَسْوِسُ", "einflüstert", "-"], ["بِهِۦ", "ihm#1", "10 5"], ["نَفْسُهُۥ ۖ", "seine Seele", "53 5"], ["وَنَحْنُ", "und Wir", "11 1"], ["أَقْرَبُ", "näher", "- 425"], ["إِلَيْهِ", "ihm#2", "27 5"], ["مِنْ", "als", "6"], ["حَبْلِ", "seine Halsschlagader", "-"], ["ٱلْوَرِيدِ", "seine Halsschlagader", "-"]]],
  ["53:39", "und daß es für den Menschen nichts anderes geben wird als das, worum er sich (selbst) bemüht,",
    [["وَأَن", "und daß", "30 1"], ["لَّيْسَ", "nichts", "138"], ["لِلْإِنسَٰنِ", "für den Menschen", "181 3"], ["إِلَّا", "als", "29"], ["مَا", "das, worum", "16"], ["سَعَىٰ", "er sich … bemüht", "-"]]],
  ["54:17", "Und Wir haben den Qur’an ja leicht zum Bedenken gemacht. Aber gibt es jemanden, der bedenkt?",
    [["وَلَقَدْ", "ja", "38 1 la"], ["يَسَّرْنَا", "Wir haben … leicht … gemacht", "- 11"], ["ٱلْقُرْءَانَ", "den Qur’an", "189"], ["لِلذِّكْرِ", "zum Bedenken", "166 3"], ["فَهَلْ", "~Aber gibt es", "134 8"], ["مِن", "-", "6"], ["مُّدَّكِرٍۢ", "jemanden, der bedenkt", "- 243"]]],
  ["57:17", "Wißt, daß Allah die Erde nach ihrem Tod wieder lebendig macht. Wir haben euch die Zeichen bereits klargemacht, auf daß ihr begreifen möget.",
    [["ٱعْلَمُوٓا۟", "Wißt", "40 2"], ["أَنَّ", "daß#1", "43"], ["ٱللَّهَ", "Allah", "9"], ["يُحْىِ", "lebendig macht", "240"], ["ٱلْأَرْضَ", "die Erde", "36"], ["بَعْدَ", "nach", "78"], ["مَوْتِهَا ۚ", "ihrem Tod", "244 22"], ["قَدْ", "~bereits", "38"], ["بَيَّنَّا", "Wir haben … klargemacht", "340 11"], ["لَكُمُ", "euch", "3 7"], ["ٱلْءَايَٰتِ", "die Zeichen", "41"], ["لَعَلَّكُمْ", "auf daß ihr", "110 7"], ["تَعْقِلُونَ", "begreifen", "252 2"]]],
  ["59:18", "O die ihr glaubt, fürchtet Allah. Und eine jede Seele schaue, was sie für morgen vorausschickt. Und fürchtet Allah; gewiß, Allah ist Kundig dessen, was ihr tut.",
    [["يَٰٓأَيُّهَا", "O", "75 44 33"], ["ٱلَّذِينَ", "die", "18"], ["ءَامَنُوا۟", "ihr glaubt", "31 2"], ["ٱتَّقُوا۟", "fürchtet#1", "86 2"], ["ٱللَّهَ", "Allah#1", "9"], ["وَلْتَنظُرْ", "Und#1 … schaue", "143 1"], ["نَفْسٌۭ", "eine jede Seele", "53"], ["مَّا", "was#1", "16"], ["قَدَّمَتْ", "sie … vorausschickt", "410"], ["لِغَدٍۢ ۖ", "für morgen", "- 3"], ["وَٱتَّقُوا۟", "Und fürchtet", "86 1 2"], ["ٱللَّهَ ۚ", "Allah#2", "9"], ["إِنَّ", "gewiß", "14"], ["ٱللَّهَ", "Allah#3", "9"], ["خَبِيرٌۢ", "Kundig", "270"], ["بِمَا", "was#2", "16 10"], ["تَعْمَلُونَ", "ihr tut", "65 2"]]],
  ["61:2", "O die ihr glaubt, warum sagt ihr, was ihr nicht tut?",
    [["يَٰٓأَيُّهَا", "O", "75 44 33"], ["ٱلَّذِينَ", "die", "18"], ["ءَامَنُوا۟", "ihr glaubt", "31 2"], ["لِمَ", "warum", "- 3 16"], ["تَقُولُونَ", "sagt ihr", "15 2"], ["مَا", "was", "16"], ["لَا", "nicht", "12"], ["تَفْعَلُونَ", "ihr#3 … tut", "141 2"]]],
  ["64:11", "Kein Unglück trifft (jemanden), außer mit Allahs Erlaubnis. Und wer an Allah glaubt, dessen Herz leitet Er recht. Und Allah weiß über alles Bescheid.",
    [["مَآ", "Kein", "25"], ["أَصَابَ", "trifft", "199"], ["مِن", "-", "6"], ["مُّصِيبَةٍ", "Unglück", "- 199"], ["إِلَّا", "außer", "29"], ["بِإِذْنِ", "mit … Erlaubnis", "309 10"], ["ٱللَّهِ ۗ", "Allahs", "9"], ["وَمَن", "Und wer", "26 1"], ["يُؤْمِنۢ", "glaubt", "31"], ["بِٱللَّهِ", "an Allah", "9 10"], ["يَهْدِ", "leitet Er recht", "99"], ["قَلْبَهُۥ ۚ", "dessen Herz", "106 5"], ["وَٱللَّهُ", "Und Allah", "9 1"], ["بِكُلِّ", "über alles", "45 10"], ["شَىْءٍ", "alles", "57"], ["عَلِيمٌۭ", "weiß … Bescheid", "89"]]],
  ["67:2", "(Er,) Der den Tod und das Leben erschaffen hat, damit Er euch prüfe, wer von euch die besten Taten begeht. Und Er ist der Allmächtige und Allvergebende.",
    [["ٱلَّذِى", "Der", "18"], ["خَلَقَ", "erschaffen hat", "80"], ["ٱلْمَوْتَ", "den Tod", "244"], ["وَٱلْحَيَوٰةَ", "und das Leben", "165 1"], ["لِيَبْلُوَكُمْ", "damit Er euch prüfe", "- 3 7"], ["أَيُّكُمْ", "wer von euch", "75 7"], ["أَحْسَنُ", "die besten", "332"], ["عَمَلًۭا ۚ", "Taten", "184"], ["وَهُوَ", "Und Er", "5 1"], ["ٱلْعَزِيزُ", "der Allmächtige", "130"], ["ٱلْغَفُورُ", "Allvergebende", "137"]]],
  ["71:10", "Ich sagte: .Bittet euren Herrn um Vergebung - Er ist ja Allvergebend -,",
    [["فَقُلْتُ", "Ich sagte", "15 8 20"], ["ٱسْتَغْفِرُوا۟", "Bittet … um Vergebung", "303 2"], ["رَبَّكُمْ", "euren Herrn", "24 7"], ["إِنَّهُۥ", "Er … ja", "14 5"], ["كَانَ", "~ist", "21"], ["غَفَّارًۭا", "Allvergebend", "- 193"]]],
  ["76:3", "Wir haben ihn ja den (rechten) Weg geleitet, ob er nun dankbar oder undankbar sein mag.",
    [["إِنَّا", "Wir … ja", "14 11"], ["هَدَيْنَٰهُ", "haben ihn … geleitet", "99 11 5"], ["ٱلسَّبِيلَ", "den … Weg", "84"], ["إِمَّا", "ob", "456"], ["شَاكِرًۭا", "dankbar", "- 262"], ["وَإِمَّا", "oder", "456 1"], ["كَفُورًا", "undankbar", "- 55"]]],
];

const vocabId = (short) => `qt500-${/^\d+$/.test(short) ? short.padStart(3, '0') : short}`;

export const quranVerses = ROWS.map(([ref, de, words]) => ({
  ref,
  de,
  words: words.map(([text, passage, entries]) => {
    const [main, ...rest] = entries.split(' ');
    return {
      text,
      passage: passage === '-' ? null : passage.replace(/^~/, ''),
      loose: passage.startsWith('~'),
      main: main === '-' ? null : vocabId(main),
      rest: rest.map(vocabId),
    };
  }),
}));
