/**
 * Extended Moroccan Higher Education, Engineering, Business, Medical & Vocational Directory.
 * Complements core universities in `education.ts`.
 */
import type { EducationInstitution } from "./education.js";

export interface ExtendedProgramInfo extends EducationInstitution {
  readonly admissionTrack: "CNC / Prépa" | "Bac + Concours" | "Bac Direct / Selection" | "Master / Research" | "Bootcamp / Peer-Learning";
  readonly flagshipTracks: readonly string[];
}

export const MOROCCO_EDUCATION_EXTENDED: readonly ExtendedProgramInfo[] = [
  // ENSA Network
  { id: "ensa-fes", acronym: "ENSA Fès", nameFr: "ENSA de Fès", nameAr: "المدرسة الوطنية للعلوم التطبيقية بفاس", city: "Fès", regionCode: "03", kind: "engineering", website: "https://ensaf.ac.ma", admissionTrack: "Bac + Concours", flagshipTracks: ["Computer Engineering", "AI & Data", "Telecom", "Embedded Systems"] },
  { id: "ensa-oujda", acronym: "ENSA Oujda", nameFr: "ENSA d'Oujda", nameAr: "المدرسة الوطنية للعلوم التطبيقية بوجدة", city: "Oujda", regionCode: "02", kind: "engineering", website: "http://ensao.ump.ma", admissionTrack: "Bac + Concours", flagshipTracks: ["Software Engineering", "Data Science", "Civil", "Industrial"] },
  { id: "ensa-kenitra", acronym: "ENSA Kénitra", nameFr: "ENSA de Kénitra", nameAr: "المدرسة الوطنية للعلوم التطبيقية بالقنيطرة", city: "Kénitra", regionCode: "04", kind: "engineering", website: "https://ensa.uit.ac.ma", admissionTrack: "Bac + Concours", flagshipTracks: ["Computer Science", "Mechatronics", "Electrical", "Networks"] },
  { id: "ensa-tetouan", acronym: "ENSA Tétouan", nameFr: "ENSA de Tétouan", nameAr: "المدرسة الوطنية للعلوم التطبيقية بتطوان", city: "Tétouan", regionCode: "01", kind: "engineering", website: "https://ensa-tetouan.ac.ma", admissionTrack: "Bac + Concours", flagshipTracks: ["Computer Engineering", "Telecom", "Civil", "Supply Chain"] },
  { id: "ensa-hoceima", acronym: "ENSA Al Hoceima", nameFr: "ENSA d'Al Hoceima", nameAr: "المدرسة الوطنية للعلوم التطبيقية بالحسيمة", city: "Al Hoceima", regionCode: "01", kind: "engineering", website: "https://ensah.ma", admissionTrack: "Bac + Concours", flagshipTracks: ["Software", "Data Engineering", "Water & Environment", "Civil"] },
  { id: "ensa-safi", acronym: "ENSA Safi", nameFr: "ENSA de Safi", nameAr: "المدرسة الوطنية للعلوم التطبيقية بآسفي", city: "Safi", regionCode: "07", kind: "engineering", website: "http://ensas.uca.ma", admissionTrack: "Bac + Concours", flagshipTracks: ["Software", "Industrial", "Telecom", "Process Engineering"] },
  { id: "ensa-eljadida", acronym: "ENSA El Jadida", nameFr: "ENSA d'El Jadida", nameAr: "المدرسة الوطنية للعلوم التطبيقية بالجديدة", city: "El Jadida", regionCode: "06", kind: "engineering", website: "https://ensaj.ucd.ac.ma", admissionTrack: "Bac + Concours", flagshipTracks: ["ISIC", "IITE", "Energy", "Civil"] },
  { id: "ensa-khouribga", acronym: "ENSA Khouribga", nameFr: "ENSA de Khouribga", nameAr: "المدرسة الوطنية للعلوم التطبيقية بخريبكة", city: "Khouribga", regionCode: "05", kind: "engineering", website: "http://ensak.usms.ac.ma", admissionTrack: "Bac + Concours", flagshipTracks: ["Computer Science", "Big Data", "Electrical", "Process"] },
  { id: "ensa-bm", acronym: "ENSA Béni Mellal", nameFr: "ENSA de Béni Mellal", nameAr: "المدرسة الوطنية للعلوم التطبيقية ببني ملال", city: "Béni Mellal", regionCode: "05", kind: "engineering", website: "http://ensabm.usms.ac.ma", admissionTrack: "Bac + Concours", flagshipTracks: ["AI & Software", "Agro-Industrial", "Renewable Energy"] },
  { id: "ensa-berrechid", acronym: "ENSA Berrechid", nameFr: "ENSA de Berrechid", nameAr: "المدرسة الوطنية للعلوم التطبيقية ببرشيد", city: "Berrechid", regionCode: "06", kind: "engineering", website: "https://ensab.uh1.ac.ma", admissionTrack: "Bac + Concours", flagshipTracks: ["Software", "Aviation Systems", "Industrial", "Mechatronics"] },

  // Major CNC Engineering Schools
  { id: "enim-rabat", acronym: "ENSMR", nameFr: "École Nationale Supérieure des Mines de Rabat", nameAr: "المدرسة الوطنية العليا للمعادن بالرباط", city: "Rabat", regionCode: "04", kind: "engineering", website: "https://www.enim.ac.ma", admissionTrack: "CNC / Prépa", flagshipTracks: ["Industrial", "Mining", "Energy", "Computer Science"] },
  { id: "iav", acronym: "IAV Hassan II", nameFr: "Institut Agronomique et Vétérinaire Hassan II", nameAr: "معهد الحسن الثاني للزراعة والبيطرة", city: "Rabat", regionCode: "04", kind: "engineering", website: "https://iav.ac.ma", admissionTrack: "Bac + Concours", flagshipTracks: ["Agronomy", "Topography & Geomatics", "Veterinary", "Food Science"] },
  { id: "ehtp-extra", acronym: "ENSIAS/IT", nameFr: "ENSET Mohammedia", nameAr: "المدرسة العليا لأساتذة التعليم التقني بالمحمدية", city: "Mohammedia", regionCode: "06", kind: "engineering", website: "https://www.enset-media.ac.ma", admissionTrack: "Bac + Concours", flagshipTracks: ["GLSID", "II-BDCC", "Mechanical", "Electrical"] },
  { id: "aiac", acronym: "AIAC", nameFr: "Académie Internationale Mohammed VI de l'Aviation Civile", nameAr: "أكاديمية محمد السادس الدولية للطيران المدني", city: "Casablanca / Nouaceur", regionCode: "06", kind: "engineering", website: "https://www.aiac.ma", admissionTrack: "CNC / Prépa", flagshipTracks: ["Aerospace", "Air Traffic Control", "Avionics", "Software"] },
  { id: "esith", acronym: "ESITH", nameFr: "École Supérieure des Industries du Textile et de l'Habillement", nameAr: "المدرسة العليا لصناعات النسيج والألبسة", city: "Casablanca", regionCode: "06", kind: "engineering", website: "https://esith.ac.ma", admissionTrack: "CNC / Prépa", flagshipTracks: ["Industrial Engineering", "Logistics", "Textile", "Chemistry"] },
  { id: "ensam-rabat", acronym: "ENSAM Rabat", nameFr: "ENSAM de Rabat", nameAr: "المدرسة الوطنية العليا للفنون والمهن بالرباط", city: "Rabat", regionCode: "04", kind: "engineering", website: "http://ensam.um5.ac.ma", admissionTrack: "Bac + Concours", flagshipTracks: ["Mechanical", "Energy", "Biomedical", "AI"] },
  { id: "esi-rabat", acronym: "ESI", nameFr: "École des Sciences de l'Information", nameAr: "مدرسة علوم المعلومات", city: "Rabat", regionCode: "04", kind: "engineering", website: "https://www.esi.ac.ma", admissionTrack: "CNC / Prépa", flagshipTracks: ["Knowledge Engineering", "Data Science", "Information Security"] },

  // ENCG Business Network
  { id: "encg-settat", acronym: "ENCG Settat", nameFr: "ENCG de Settat", nameAr: "المدرسة الوطنية للتجارة والتسيير بسطات", city: "Settat", regionCode: "06", kind: "business", website: "http://www.encgs.ac.ma", admissionTrack: "Bac + Concours", flagshipTracks: ["Finance", "Audit", "Marketing", "Logistics"] },
  { id: "encg-tanger", acronym: "ENCG Tanger", nameFr: "ENCG de Tanger", nameAr: "المدرسة الوطنية للتجارة والتسيير بطنجة", city: "Tanger", regionCode: "01", kind: "business", website: "http://www.encgt.ma", admissionTrack: "Bac + Concours", flagshipTracks: ["International Trade", "Finance", "Marketing", "Audit"] },
  { id: "encg-agadir", acronym: "ENCG Agadir", nameFr: "ENCG d'Agadir", nameAr: "المدرسة الوطنية للتجارة والتسيير بأكادير", city: "Agadir", regionCode: "09", kind: "business", website: "http://www.encg-agadir.ac.ma", admissionTrack: "Bac + Concours", flagshipTracks: ["Management", "Finance", "Marketing", "Commerce"] },
  { id: "encg-marrakech", acronym: "ENCG Marrakech", nameFr: "ENCG de Marrakech", nameAr: "المدرسة الوطنية للتجارة والتسيير بمراكش", city: "Marrakech", regionCode: "07", kind: "business", website: "http://www.encg.uca.ma", admissionTrack: "Bac + Concours", flagshipTracks: ["Tourism Management", "Finance", "Audit", "Digital Marketing"] },
  { id: "encg-fes", acronym: "ENCG Fès", nameFr: "ENCG de Fès", nameAr: "المدرسة الوطنية للتجارة والتسيير بفاس", city: "Fès", regionCode: "03", kind: "business", website: "https://encgf.usmba.ac.ma", admissionTrack: "Bac + Concours", flagshipTracks: ["Finance", "HR", "Audit", "Commerce"] },
  { id: "encg-oujda", acronym: "ENCG Oujda", nameFr: "ENCG d'Oujda", nameAr: "المدرسة الوطنية للتجارة والتسيير بوجدة", city: "Oujda", regionCode: "02", kind: "business", website: "http://encgo.ump.ma", admissionTrack: "Bac + Concours", flagshipTracks: ["Finance", "Marketing", "Management", "Logistics"] },
  { id: "encg-kenitra", acronym: "ENCG Kénitra", nameFr: "ENCG de Kénitra", nameAr: "المدرسة الوطنية للتجارة والتسيير بالقنيطرة", city: "Kénitra", regionCode: "04", kind: "business", website: "https://encg.uit.ac.ma", admissionTrack: "Bac + Concours", flagshipTracks: ["Supply Chain", "Finance", "Commerce", "Audit"] },
  { id: "encg-dakhla", acronym: "ENCG Dakhla", nameFr: "ENCG de Dakhla", nameAr: "المدرسة الوطنية للتجارة والتسيير بالداخلة", city: "Dakhla", regionCode: "12", kind: "business", website: "https://encg-dakhla.ac.ma", admissionTrack: "Bac + Concours", flagshipTracks: ["Trade", "Finance", "Logistics", "Management"] },

  // Medical Faculties & Regional Tech Campuses
  { id: "fmp-rabat", acronym: "FMPR", nameFr: "Faculté de Médecine et de Pharmacie de Rabat", nameAr: "كلية الطب والصيدلة بالرباط", city: "Rabat", regionCode: "04", kind: "university", website: "http://fmp.um5.ac.ma", admissionTrack: "Bac + Concours", flagshipTracks: ["Medicine", "Pharmacy"] },
  { id: "fmp-casa", acronym: "FMPC", nameFr: "Faculté de Médecine et de Pharmacie de Casablanca", nameAr: "كلية الطب والصيدلة بالدار البيضاء", city: "Casablanca", regionCode: "06", kind: "university", website: "http://www.fmpc.ac.ma", admissionTrack: "Bac + Concours", flagshipTracks: ["Medicine", "Pharmacy"] },
  { id: "fmp-laayoune", acronym: "FMPL", nameFr: "Faculté de Médecine et de Pharmacie de Laâyoune", nameAr: "كلية الطب والصيدلة بالعيون", city: "Laâyoune", regionCode: "11", kind: "university", website: "https://www.uiz.ac.ma", admissionTrack: "Bac + Concours", flagshipTracks: ["Medicine"] },
  { id: "1337-bg", acronym: "1337 BG", nameFr: "1337 Ben Guerir (42 Network)", nameAr: "1337 ابن جرير", city: "Ben Guerir", regionCode: "07", kind: "vocational", website: "https://1337.ma", admissionTrack: "Bootcamp / Peer-Learning", flagshipTracks: ["Systems", "C/C++", "Security", "Web & AI"] },
  { id: "1337-med", acronym: "1337 MED", nameFr: "1337 Tanger Med (42 Network)", nameAr: "1337 تطوان / طنجة المتوسط", city: "Tétouan / Fnideq", regionCode: "01", kind: "vocational", website: "https://1337.ma", admissionTrack: "Bootcamp / Peer-Learning", flagshipTracks: ["Systems", "DevOps", "Security", "AI"] },
  { id: "youcode-safi", acronym: "YouCode Safi", nameFr: "YouCode Campus Safi", nameAr: "يوكود آسفي", city: "Safi", regionCode: "07", kind: "vocational", website: "https://youcode.ma", admissionTrack: "Bootcamp / Peer-Learning", flagshipTracks: ["Full-Stack", "Java/Spring", "Angular/React", "DevOps"] },
  { id: "youcode-nador", acronym: "YouCode Nador", nameFr: "YouCode Campus Nador", nameAr: "يوكود الناظور", city: "Nador", regionCode: "02", kind: "vocational", website: "https://youcode.ma", admissionTrack: "Bootcamp / Peer-Learning", flagshipTracks: ["Full-Stack", "Data", "Cloud"] },
  { id: "cmc-oriental", acronym: "CMC Oriental", nameFr: "Cité des Métiers et des Compétences — Nador", nameAr: "مدينة المهن والكفاءات بالشرق", city: "Nador", regionCode: "02", kind: "vocational", website: "https://www.ofppt.ma", admissionTrack: "Bac Direct / Selection", flagshipTracks: ["Digital & AI", "Industry", "Health", "Tourism"] },
  { id: "cmc-souss", acronym: "CMC Souss-Massa", nameFr: "Cité des Métiers et des Compétences — Agadir", nameAr: "مدينة المهن والكفاءات سوس ماسة", city: "Agadir", regionCode: "09", kind: "vocational", website: "https://www.ofppt.ma", admissionTrack: "Bac Direct / Selection", flagshipTracks: ["Digital", "Agri-Tech", "Fisheries", "Hospitality"] },
  { id: "cmc-laayoune", acronym: "CMC Laâyoune", nameFr: "Cité des Métiers et des Compétences — Laâyoune", nameAr: "مدينة المهن والكفاءات العيون", city: "Laâyoune", regionCode: "11", kind: "vocational", website: "https://www.ofppt.ma", admissionTrack: "Bac Direct / Selection", flagshipTracks: ["Renewable Energy", "Health", "Digital", "Transport"] },
  { id: "cmc-dakhla", acronym: "CMC Dakhla", nameFr: "Cité des Métiers et des Compétences — Dakhla", nameAr: "مدينة المهن والكفاءات الداخلة", city: "Dakhla", regionCode: "12", kind: "vocational", website: "https://www.ofppt.ma", admissionTrack: "Bac Direct / Selection", flagshipTracks: ["Blue Economy", "Tourism", "Logistics", "Renewables"] },
  { id: "fmp-errachidia", acronym: "FP Errachidia", nameFr: "Faculté Polydisciplinaire d'Errachidia", nameAr: "الكلية متعددة التخصصات بالرشيدية", city: "Errachidia", regionCode: "08", kind: "university", website: "https://www.fpe.umi.ac.ma", admissionTrack: "Bac Direct / Selection", flagshipTracks: ["Sciences", "Law", "Economics", "Languages"] },
  { id: "fst-guelmim", acronym: "EST Guelmim", nameFr: "École Supérieure de Technologie de Guelmim", nameAr: "المدرسة العليا للتكنولوجيا بكلميم", city: "Guelmim", regionCode: "10", kind: "vocational", website: "https://www.uiz.ac.ma", admissionTrack: "Bac Direct / Selection", flagshipTracks: ["Computer Tech", "Renewables", "Management"] },
];

export function searchExtendedEducation(
  query: string,
  options: { readonly regionCode?: string; readonly kind?: EducationInstitution["kind"] } = {}
): readonly ExtendedProgramInfo[] {
  const q = query.trim().toLowerCase();
  return MOROCCO_EDUCATION_EXTENDED.filter((e) => {
    if (options.regionCode && e.regionCode !== options.regionCode) return false;
    if (options.kind && e.kind !== options.kind) return false;
    if (!q) return true;
    return (
      e.acronym.toLowerCase().includes(q) ||
      e.nameFr.toLowerCase().includes(q) ||
      e.city.toLowerCase().includes(q) ||
      e.flagshipTracks.some((t) => t.toLowerCase().includes(q))
    );
  });
}
