/**
 * Major Moroccan Poste Maroc 5-digit district / neighbourhood postal code index.
 * Supplements city-level lookup with well-known urban quarters (Maârif, Anfa, Agdal,
 * Hay Riad, Guéliz, Malabata, etc.).
 */

export interface PostalSectorEntry {
  readonly code: string;
  readonly city: string;
  readonly districtFr: string;
  readonly districtAr: string;
  readonly regionCode: string;
}

export const MOROCCO_POSTAL_SECTORS: readonly PostalSectorEntry[] = [
  // Rabat (10xxx)
  { code: "10000", city: "Rabat", districtFr: "Rabat Centre / Hassan (RP)", districtAr: "الرباط المركز / حسان", regionCode: "04" },
  { code: "10010", city: "Rabat", districtFr: "Hassan / Tour Hassan", districtAr: "حسان", regionCode: "04" },
  { code: "10020", city: "Rabat", districtFr: "Quartier Administratif / Chellah", districtAr: "الحي الإداري / شالة", regionCode: "04" },
  { code: "10030", city: "Rabat", districtFr: "Océan / Akkari", districtAr: "المحيط / العكاري", regionCode: "04" },
  { code: "10040", city: "Rabat", districtFr: "Diour Jamaâ", districtAr: "ديور الجامع", regionCode: "04" },
  { code: "10050", city: "Rabat", districtFr: "Akkari / Yacoub El Mansour", districtAr: "يعقوب المنصور", regionCode: "04" },
  { code: "10060", city: "Rabat", districtFr: "Souissi / Aviation", districtAr: "السويسي", regionCode: "04" },
  { code: "10080", city: "Rabat", districtFr: "Agdal / Ibn Sina", districtAr: "أكدال / ابن سينا", regionCode: "04" },
  { code: "10090", city: "Rabat", districtFr: "Agdal Haut", districtAr: "أكدال العلوي", regionCode: "04" },
  { code: "10100", city: "Rabat", districtFr: "Hay Riad / Mahaj", districtAr: "حي الرياض", regionCode: "04" },
  { code: "10110", city: "Rabat", districtFr: "Hay Riad Secteurs Sud", districtAr: "حي الرياض الجنوبي", regionCode: "04" },
  { code: "10140", city: "Rabat", districtFr: "Souissi / Ambassador District", districtAr: "السويسي / السفارات", regionCode: "04" },
  { code: "10150", city: "Rabat", districtFr: "Hay Nahda / Taqaddoum", districtAr: "النهضة / التقدم", regionCode: "04" },
  { code: "10160", city: "Rabat", districtFr: "Youssoufia", districtAr: "اليوسفية", regionCode: "04" },
  { code: "10170", city: "Rabat", districtFr: "Hay El Fath / Menzeh", districtAr: "حي الفتح", regionCode: "04" },
  { code: "10180", city: "Rabat", districtFr: "Yacoub El Mansour (CYM)", districtAr: "يعقوب المنصور", regionCode: "04" },
  { code: "10200", city: "Rabat", districtFr: "Takaddoum / Hay Al Farah", districtAr: "التقدم", regionCode: "04" },
  { code: "10220", city: "Rabat", districtFr: "Aviation / Mabella", districtAr: "مابلا", regionCode: "04" },
  // Salé & Témara (11xxx / 12xxx)
  { code: "11000", city: "Salé", districtFr: "Salé Centre / Médina", districtAr: "سلا المدينة", regionCode: "04" },
  { code: "11010", city: "Salé", districtFr: "Bettana", districtAr: "بطانة", regionCode: "04" },
  { code: "11020", city: "Salé", districtFr: "Tabriquet", districtAr: "تابريكت", regionCode: "04" },
  { code: "11030", city: "Salé", districtFr: "Hay Salam", districtAr: "حي السلام", regionCode: "04" },
  { code: "11040", city: "Salé", districtFr: "Hay Rahma / Karima", districtAr: "حي الرحمة / كريمة", regionCode: "04" },
  { code: "11050", city: "Salé", districtFr: "Laâyayda", districtAr: "العيايدة", regionCode: "04" },
  { code: "11100", city: "Salé", districtFr: "Sala Al Jadida / Technopolis", districtAr: "سلا الجديدة / تكنوبوليس", regionCode: "04" },
  { code: "12000", city: "Témara", districtFr: "Témara Centre", districtAr: "تمارة المركز", regionCode: "04" },
  { code: "12010", city: "Témara", districtFr: "Wifak / Massira", districtAr: "الوفاق / المسيرة", regionCode: "04" },
  { code: "12040", city: "Témara", districtFr: "Harhoura / Plage", districtAr: "هرهورة", regionCode: "04" },
  { code: "12050", city: "Skhirate", districtFr: "Skhirate Centre", districtAr: "الصخيرات", regionCode: "04" },
  { code: "13000", city: "Bouznika", districtFr: "Bouznika Centre", districtAr: "بوزنيقة", regionCode: "06" },
  { code: "14000", city: "Kénitra", districtFr: "Kénitra Centre / Maâmora", districtAr: "القنيطرة المركز", regionCode: "04" },
  { code: "14010", city: "Kénitra", districtFr: "Kénitra Ville Haute", districtAr: "المدينة العليا", regionCode: "04" },
  { code: "14020", city: "Kénitra", districtFr: "Mimosa / Bir Rami", districtAr: "ميموزا / بئر رامي", regionCode: "04" },
  { code: "14030", city: "Kénitra", districtFr: "Mehdia", districtAr: "المهدية", regionCode: "04" },
  { code: "14090", city: "Kénitra", districtFr: "Atlantic Free Zone (AFZ)", districtAr: "المنطقة الحرة الأطلسية", regionCode: "04" },
  { code: "15000", city: "Khémisset", districtFr: "Khémisset Centre", districtAr: "الخميسات", regionCode: "04" },
  { code: "15400", city: "Tiflet", districtFr: "Tiflet Centre", districtAr: "تيفلت", regionCode: "04" },
  { code: "16000", city: "Sidi Kacem", districtFr: "Sidi Kacem Centre", districtAr: "سيدي قاسم", regionCode: "04" },
  // Casablanca (20xxx)
  { code: "20000", city: "Casablanca", districtFr: "Casablanca Centre / Place Mohammed V", districtAr: "الدار البيضاء المركز", regionCode: "06" },
  { code: "20010", city: "Casablanca", districtFr: "Ancienne Médina", districtAr: "المدينة القديمة", regionCode: "06" },
  { code: "20020", city: "Casablanca", districtFr: "Gauthier / Parc de la Ligue Arabe", districtAr: "غوتييه", regionCode: "06" },
  { code: "20030", city: "Casablanca", districtFr: "Racine / Anfa", districtAr: "راسين / أنفا", regionCode: "06" },
  { code: "20040", city: "Casablanca", districtFr: "Bourgogne", districtAr: "بوركون", regionCode: "06" },
  { code: "20050", city: "Casablanca", districtFr: "Bourgogne Ouest / Corniche", districtAr: "بوركون الغربي", regionCode: "06" },
  { code: "20060", city: "Casablanca", districtFr: "Maârif", districtAr: "المعاريف", regionCode: "06" },
  { code: "20070", city: "Casablanca", districtFr: "Maârif Extension / Palmier", districtAr: "المعاريف الامتداد / بالميي", regionCode: "06" },
  { code: "20080", city: "Casablanca", districtFr: "Racine Extension", districtAr: "راسين", regionCode: "06" },
  { code: "20090", city: "Casablanca", districtFr: "Mers Sultan / Habous", districtAr: "مرس السلطان / الأحباس", regionCode: "06" },
  { code: "20100", city: "Casablanca", districtFr: "Maârif / Oasis / Bd Ghandi", districtAr: "المعاريف / غاندي", regionCode: "06" },
  { code: "20110", city: "Casablanca", districtFr: "CFC / Casa Anfa", districtAr: "القطب المالي / أنفا", regionCode: "06" },
  { code: "20120", city: "Casablanca", districtFr: "Aïn Diab / Corniche", districtAr: "عين الذياب", regionCode: "06" },
  { code: "20130", city: "Casablanca", districtFr: "Anfa Supérieur", districtAr: "أنفا العليا", regionCode: "06" },
  { code: "20140", city: "Casablanca", districtFr: "Beauséjour / CIL", districtAr: "بوسيجور", regionCode: "06" },
  { code: "20150", city: "Casablanca", districtFr: "Val Fleuri / Riviera", districtAr: "فال فلوري", regionCode: "06" },
  { code: "20160", city: "Casablanca", districtFr: "Oasis / Californie", districtAr: "الواحة / كاليفورنيا", regionCode: "06" },
  { code: "20170", city: "Casablanca", districtFr: "Polo / Inara", districtAr: "بولو / الإنارة", regionCode: "06" },
  { code: "20180", city: "Casablanca", districtFr: "Hay Hassani / Oulfa", districtAr: "الحي الحسني / الألفة", regionCode: "06" },
  { code: "20190", city: "Casablanca", districtFr: "Lissasfa / Hay Al Massira", districtAr: "ليساسفة", regionCode: "06" },
  { code: "20200", city: "Casablanca", districtFr: "Aïn Chock / Sidi Maârouf", districtAr: "عين الشق / سيدي معروف", regionCode: "06" },
  { code: "20210", city: "Casablanca", districtFr: "Sidi Maârouf / Casa Nearshore", districtAr: "كازا نيرشور", regionCode: "06" },
  { code: "20220", city: "Casablanca", districtFr: "2 Mars / Derb Sultan", districtAr: "2 مارس / درب السلطان", regionCode: "06" },
  { code: "20230", city: "Casablanca", districtFr: "Derb Ghallef / Abdelmoumen", districtAr: "درب غلف / عبد المؤمن", regionCode: "06" },
  { code: "20240", city: "Casablanca", districtFr: "Belvédère / Roches Noires", districtAr: "بيلفيدير / الصخور السوداء", regionCode: "06" },
  { code: "20250", city: "Casablanca", districtFr: "Aïn Sebaâ / Zone Industrielle", districtAr: "عين السبع", regionCode: "06" },
  { code: "20260", city: "Casablanca", districtFr: "Hay Mohammadi", districtAr: "الحي المحمدي", regionCode: "06" },
  { code: "20270", city: "Casablanca", districtFr: "Sidi Moumen", districtAr: "سيدي مومن", regionCode: "06" },
  { code: "20280", city: "Casablanca", districtFr: "Sidi Bernoussi / Zenata", districtAr: "سيدي البرنوصي", regionCode: "06" },
  { code: "20290", city: "Casablanca", districtFr: "Sbata / Ben M'sick", districtAr: "سباتة / بن مسيك", regionCode: "06" },
  { code: "20300", city: "Casablanca", districtFr: "Moulay Rachid / Sidi Othmane", districtAr: "مولاي رشيد / سيدي عثمان", regionCode: "06" },
  { code: "20320", city: "Casablanca", districtFr: "Roches Noires / Casa Voyageurs", districtAr: "الدار البيضاء المسافرون", regionCode: "06" },
  { code: "20340", city: "Casablanca", districtFr: "Maârif / Abdelmoumen Nord", districtAr: "عبد المؤمن", regionCode: "06" },
  { code: "20360", city: "Casablanca", districtFr: "Habous / Derb Omar", districtAr: "درب عمر / الأحباس", regionCode: "06" },
  { code: "20400", city: "Casablanca", districtFr: "Sidi Belyout / Marina", districtAr: "سيدي بليوط / المارينا", regionCode: "06" },
  { code: "20410", city: "Casablanca", districtFr: "Californie / Bouskoura Route", districtAr: "كاليفورنيا", regionCode: "06" },
  { code: "20450", city: "Casablanca", districtFr: "Ben M'sick / Jamila", districtAr: "بن مسيك", regionCode: "06" },
  { code: "20500", city: "Casablanca", districtFr: "Derb Kabir / El Fida", districtAr: "الفداء", regionCode: "06" },
  { code: "20600", city: "Casablanca", districtFr: "Sidi Bernoussi / Al Qods", districtAr: "القدس / البرنوصي", regionCode: "06" },
  { code: "20660", city: "Casablanca", districtFr: "Aïn Sebaâ Extension", districtAr: "عين السبع", regionCode: "06" },
  { code: "20700", city: "Casablanca", districtFr: "Moulay Rachid Extension", districtAr: "مولاي رشيد", regionCode: "06" },
  { code: "20720", city: "Casablanca", districtFr: "Tit Mellil", districtAr: "تيط مليل", regionCode: "06" },
  { code: "20900", city: "Casablanca", districtFr: "Bouskoura / Ville Verte", districtAr: "بوسكورة", regionCode: "06" },
  // Regional hubs 23xxx–93xxx
  { code: "23000", city: "Béni Mellal", districtFr: "Béni Mellal Centre", districtAr: "بني ملال", regionCode: "05" },
  { code: "24000", city: "El Jadida", districtFr: "El Jadida Centre / Mazagan", districtAr: "الجديدة", regionCode: "06" },
  { code: "24020", city: "El Jadida", districtFr: "Sidi Bouzid / Jorf Lasfar", districtAr: "سيدي بوزيد / الجرف الأصفر", regionCode: "06" },
  { code: "25000", city: "Khouribga", districtFr: "Khouribga Centre", districtAr: "خريبكة", regionCode: "05" },
  { code: "26000", city: "Settat", districtFr: "Settat Centre", districtAr: "سطات", regionCode: "06" },
  { code: "26100", city: "Berrechid", districtFr: "Berrechid Centre", districtAr: "برشيد", regionCode: "06" },
  { code: "27000", city: "Nouaceur", districtFr: "Nouaceur / Aéroport CMN", districtAr: "النواصر / مطار محمد الخامس", regionCode: "06" },
  { code: "27182", city: "Bouskoura", districtFr: "Bouskoura / Technopole", districtAr: "بوسكورة", regionCode: "06" },
  { code: "28800", city: "Mohammedia", districtFr: "Mohammedia Centre", districtAr: "المحمدية المركز", regionCode: "06" },
  { code: "28810", city: "Mohammedia", districtFr: "Parc / Sablettes", districtAr: "المحمدية الشاطئ", regionCode: "06" },
  { code: "28820", city: "Mohammedia", districtFr: "Alia / El Wafa", districtAr: "العالية", regionCode: "06" },
  { code: "30000", city: "Fès", districtFr: "Fès Ville Nouvelle", districtAr: "فاس المدينة الجديدة", regionCode: "03" },
  { code: "30010", city: "Fès", districtFr: "Fès El Bali / Médina", districtAr: "فاس البالي", regionCode: "03" },
  { code: "30030", city: "Fès", districtFr: "Atlas / Champs de Course", districtAr: "أطلس / فاس", regionCode: "03" },
  { code: "30040", city: "Fès", districtFr: "Narjiss / Fès Shore", districtAr: "النرجس / فاس شور", regionCode: "03" },
  { code: "30050", city: "Fès", districtFr: "Saïss / Route d'Imouzzer", districtAr: "سايس", regionCode: "03" },
  { code: "30060", city: "Fès", districtFr: "Bensouda", districtAr: "بنسودة", regionCode: "03" },
  { code: "30070", city: "Fès", districtFr: "Zouagha / Mont Fleuri", districtAr: "زواغة", regionCode: "03" },
  { code: "32000", city: "Al Hoceima", districtFr: "Al Hoceima Centre", districtAr: "الحسيمة", regionCode: "01" },
  { code: "35000", city: "Taza", districtFr: "Taza Centre", districtAr: "تازة", regionCode: "03" },
  { code: "40000", city: "Marrakech", districtFr: "Guéliz / Hivernage / Centre", districtAr: "جليز / مراكش المركز", regionCode: "07" },
  { code: "40010", city: "Marrakech", districtFr: "Médina / Jemaa el-Fna", districtAr: "المدينة / جامع الفنا", regionCode: "07" },
  { code: "40020", city: "Marrakech", districtFr: "Bab Doukkala / Semlalia", districtAr: "باب دكالة / السملالية", regionCode: "07" },
  { code: "40030", city: "Marrakech", districtFr: "Daoudiate / Issil", districtAr: "الداوديات", regionCode: "07" },
  { code: "40040", city: "Marrakech", districtFr: "Ménara / Massira", districtAr: "المنارة / المسيرة", regionCode: "07" },
  { code: "40050", city: "Marrakech", districtFr: "M'hamid / Aéroport RAK", districtAr: "المحاميد", regionCode: "07" },
  { code: "40060", city: "Marrakech", districtFr: "Palmeraie / Sidi Youssef Ben Ali", districtAr: "النخيل / سيدي يوسف بن علي", regionCode: "07" },
  { code: "40070", city: "Marrakech", districtFr: "Targa / Amerchich", districtAr: "تاركة", regionCode: "07" },
  { code: "40140", city: "Marrakech", districtFr: "Sidi Ghanem (Zone Industrielle)", districtAr: "سيدي غانم", regionCode: "07" },
  { code: "43150", city: "Benguérir", districtFr: "Benguérir / UM6P Green City", districtAr: "بنجرير", regionCode: "07" },
  { code: "44000", city: "Essaouira", districtFr: "Essaouira Centre / Médina", districtAr: "الصويرة", regionCode: "07" },
  { code: "45000", city: "Ouarzazate", districtFr: "Ouarzazate Centre", districtAr: "ورزازات", regionCode: "08" },
  { code: "46000", city: "Safi", districtFr: "Safi Centre", districtAr: "آسفي", regionCode: "07" },
  { code: "50000", city: "Meknès", districtFr: "Meknès Hamria / Centre", districtAr: "حمرية / مكناس", regionCode: "03" },
  { code: "50010", city: "Meknès", districtFr: "Médina / El Hedim", districtAr: "المدينة / الهديم", regionCode: "03" },
  { code: "50050", city: "Meknès", districtFr: "Marjane / Agropolis", districtAr: "مرجان / أكروبوليس", regionCode: "03" },
  { code: "52000", city: "Errachidia", districtFr: "Errachidia Centre", districtAr: "الرشيدية", regionCode: "08" },
  { code: "53000", city: "Ifrane", districtFr: "Ifrane / AUI", districtAr: "إفران", regionCode: "03" },
  { code: "54000", city: "Khénifra", districtFr: "Khénifra Centre", districtAr: "خنيفرة", regionCode: "05" },
  { code: "60000", city: "Oujda", districtFr: "Oujda Centre", districtAr: "وجدة المركز", regionCode: "02" },
  { code: "60010", city: "Oujda", districtFr: "Al Qods / Hay Lazaret", districtAr: "القدس / لازاري", regionCode: "02" },
  { code: "62000", city: "Nador", districtFr: "Nador Centre / Corniche", districtAr: "الناظور", regionCode: "02" },
  { code: "63300", city: "Berkane", districtFr: "Berkane Centre", districtAr: "بركان", regionCode: "02" },
  { code: "70000", city: "Laâyoune", districtFr: "Laâyoune Centre", districtAr: "العيون", regionCode: "11" },
  { code: "71000", city: "Boujdour", districtFr: "Boujdour Centre", districtAr: "بوجدور", regionCode: "11" },
  { code: "72000", city: "Es-Semara", districtFr: "Es-Semara Centre", districtAr: "السمارة", regionCode: "11" },
  { code: "73000", city: "Dakhla", districtFr: "Dakhla Centre", districtAr: "الداخلة", regionCode: "12" },
  { code: "80000", city: "Agadir", districtFr: "Agadir Centre / Talborjt", districtAr: "أكادير المركز / تالبورجت", regionCode: "09" },
  { code: "80010", city: "Agadir", districtFr: "Secteur Touristique / Founty", districtAr: "فونتي", regionCode: "09" },
  { code: "80020", city: "Agadir", districtFr: "Hay Mohammadi / Dakhla", districtAr: "الحي المحمدي / الداخلة", regionCode: "09" },
  { code: "80060", city: "Agadir", districtFr: "Hay Salam / Tilila", districtAr: "حي السلام / تليلا", regionCode: "09" },
  { code: "80070", city: "Agadir", districtFr: "Anza / Port", districtAr: "أنزا / الميناء", regionCode: "09" },
  { code: "80090", city: "Agadir", districtFr: "Bensergao / Tassila", districtAr: "تاسيلا / بنسركاو", regionCode: "09" },
  { code: "81000", city: "Guelmim", districtFr: "Guelmim Centre", districtAr: "كلميم", regionCode: "10" },
  { code: "82000", city: "Tan-Tan", districtFr: "Tan-Tan Centre", districtAr: "طانطان", regionCode: "10" },
  { code: "83000", city: "Taroudannt", districtFr: "Taroudannt Centre", districtAr: "تارودانت", regionCode: "09" },
  { code: "85000", city: "Tiznit", districtFr: "Tiznit Centre", districtAr: "تيزنيت", regionCode: "09" },
  { code: "86350", city: "Inezgane", districtFr: "Inezgane Centre", districtAr: "إنزكان", regionCode: "09" },
  { code: "90000", city: "Tanger", districtFr: "Tanger Centre / Boulevard Pasteur", districtAr: "طنجة المركز", regionCode: "01" },
  { code: "90010", city: "Tanger", districtFr: "Médina / Kasbah", districtAr: "المدينة / القصبة", regionCode: "01" },
  { code: "90020", city: "Tanger", districtFr: "Malabata / Corniche", districtAr: "مالاباطا", regionCode: "01" },
  { code: "90030", city: "Tanger", districtFr: "Marshan / Iberia", districtAr: "مرشان / إيبيريا", regionCode: "01" },
  { code: "90040", city: "Tanger", districtFr: "Béni Makada", districtAr: "بني مكادة", regionCode: "01" },
  { code: "90060", city: "Tanger", districtFr: "Tanger Free Zone / Boukhalef", districtAr: "المنطقة الحرة / بوخالف", regionCode: "01" },
  { code: "90090", city: "Tanger", districtFr: "Gzenaya / Route de Rabat", districtAr: "كزناية", regionCode: "01" },
  { code: "90100", city: "Tanger", districtFr: "Mghogha / Tanger Med Access", districtAr: "مغوغة", regionCode: "01" },
  { code: "91000", city: "Chefchaouen", districtFr: "Chefchaouen Centre", districtAr: "شفشاون", regionCode: "01" },
  { code: "92000", city: "Larache", districtFr: "Larache Centre", districtAr: "العرائش", regionCode: "01" },
  { code: "93000", city: "Tétouan", districtFr: "Tétouan Centre / Ensanche", districtAr: "تطوان المركز", regionCode: "01" },
  { code: "93150", city: "Martil", districtFr: "Martil Centre / Plage", districtAr: "مرتيل", regionCode: "01" },
  { code: "93100", city: "M'diq", districtFr: "M'diq / Cabo Negro", districtAr: "المضيق", regionCode: "01" },
  { code: "93200", city: "Fnideq", districtFr: "Fnideq Centre", districtAr: "الفنيدق", regionCode: "01" },
];

const POSTAL_MAP = new Map(MOROCCO_POSTAL_SECTORS.map((p) => [p.code, p]));

export function lookupPostalSector(code: string): PostalSectorEntry | null {
  return POSTAL_MAP.get(code.replace(/\D/g, "")) ?? null;
}

export function findPostalSectors(query: string): PostalSectorEntry[] {
  const raw = query.trim();
  const q = raw.toLowerCase();
  if (!q) return [];
  return MOROCCO_POSTAL_SECTORS.filter(
    (p) =>
      p.code.startsWith(q) ||
      p.city.toLowerCase().includes(q) ||
      p.districtFr.toLowerCase().includes(q) ||
      p.districtAr.includes(raw)
  );
}
