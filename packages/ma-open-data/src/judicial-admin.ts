/**
 * Moroccan Courts of Appeal, Commercial Courts, Administrative Courts & Regional Investment Centers (CRIs).
 */

export interface JudicialAndCriEntry {
  readonly id: string;
  readonly name: string;
  readonly kind: "cour_appel" | "commercial" | "administrative" | "cri";
  readonly city: string;
  readonly regionCode: string;
  readonly websiteHint: string;
}

export const MOROCCO_JUDICIAL_AND_CRI: readonly JudicialAndCriEntry[] = [
  // Regional Investment Centers (CRIs — all 12 regions)
  { id: "cri-01", name: "CRI Tanger-Tétouan-Al Hoceïma", kind: "cri", city: "Tanger", regionCode: "01", websiteHint: "investangier.com" },
  { id: "cri-02", name: "CRI de l'Oriental", kind: "cri", city: "Oujda", regionCode: "02", websiteHint: "orientalinvest.ma" },
  { id: "cri-03", name: "CRI Fès-Meknès", kind: "cri", city: "Fès", regionCode: "03", websiteHint: "fesmeknesinvest.ma" },
  { id: "cri-04", name: "CRI Rabat-Salé-Kénitra", kind: "cri", city: "Rabat", regionCode: "04", websiteHint: "rabatinvest.ma" },
  { id: "cri-05", name: "CRI Béni Mellal-Khénifra", kind: "cri", city: "Béni Mellal", regionCode: "05", websiteHint: "bmkinvest.ma" },
  { id: "cri-06", name: "CRI Casablanca-Settat", kind: "cri", city: "Casablanca", regionCode: "06", websiteHint: "casainvest.ma" },
  { id: "cri-07", name: "CRI Marrakech-Safi", kind: "cri", city: "Marrakech", regionCode: "07", websiteHint: "marrakechinvest.ma" },
  { id: "cri-08", name: "CRI Drâa-Tafilalet", kind: "cri", city: "Errachidia", regionCode: "08", websiteHint: "dtinvest.ma" },
  { id: "cri-09", name: "CRI Souss-Massa", kind: "cri", city: "Agadir", regionCode: "09", websiteHint: "invest-soussmassa.ma" },
  { id: "cri-10", name: "CRI Guelmim-Oued Noun", kind: "cri", city: "Guelmim", regionCode: "10", websiteHint: "cri-guelmim.ma" },
  { id: "cri-11", name: "CRI Laâyoune-Sakia El Hamra", kind: "cri", city: "Laâyoune", regionCode: "11", websiteHint: "laayouneinvest.ma" },
  { id: "cri-12", name: "CRI Dakhla-Oued Ed-Dahab", kind: "cri", city: "Dakhla", regionCode: "12", websiteHint: "dakhlainvest.ma" },

  // Commercial Courts (Tribunaux de Commerce)
  { id: "tc-casa", name: "Tribunal de Commerce de Casablanca", kind: "commercial", city: "Casablanca", regionCode: "06", websiteHint: "mahakim.ma" },
  { id: "tc-rabat", name: "Tribunal de Commerce de Rabat", kind: "commercial", city: "Rabat", regionCode: "04", websiteHint: "mahakim.ma" },
  { id: "tc-tanger", name: "Tribunal de Commerce de Tanger", kind: "commercial", city: "Tanger", regionCode: "01", websiteHint: "mahakim.ma" },
  { id: "tc-fes", name: "Tribunal de Commerce de Fès", kind: "commercial", city: "Fès", regionCode: "03", websiteHint: "mahakim.ma" },
  { id: "tc-meknes", name: "Tribunal de Commerce de Meknès", kind: "commercial", city: "Meknès", regionCode: "03", websiteHint: "mahakim.ma" },
  { id: "tc-oujda", name: "Tribunal de Commerce d'Oujda", kind: "commercial", city: "Oujda", regionCode: "02", websiteHint: "mahakim.ma" },
  { id: "tc-marrakech", name: "Tribunal de Commerce de Marrakech", kind: "commercial", city: "Marrakech", regionCode: "07", websiteHint: "mahakim.ma" },
  { id: "tc-agadir", name: "Tribunal de Commerce d'Agadir", kind: "commercial", city: "Agadir", regionCode: "09", websiteHint: "mahakim.ma" },

  // Administrative Courts (Tribunaux Administratifs)
  { id: "ta-rabat", name: "Tribunal Administratif de Rabat", kind: "administrative", city: "Rabat", regionCode: "04", websiteHint: "mahakim.ma" },
  { id: "ta-casa", name: "Tribunal Administratif de Casablanca", kind: "administrative", city: "Casablanca", regionCode: "06", websiteHint: "mahakim.ma" },
  { id: "ta-fes", name: "Tribunal Administratif de Fès", kind: "administrative", city: "Fès", regionCode: "03", websiteHint: "mahakim.ma" },
  { id: "ta-meknes", name: "Tribunal Administratif de Meknès", kind: "administrative", city: "Meknès", regionCode: "03", websiteHint: "mahakim.ma" },
  { id: "ta-oujda", name: "Tribunal Administratif d'Oujda", kind: "administrative", city: "Oujda", regionCode: "02", websiteHint: "mahakim.ma" },
  { id: "ta-marrakech", name: "Tribunal Administratif de Marrakech", kind: "administrative", city: "Marrakech", regionCode: "07", websiteHint: "mahakim.ma" },
  { id: "ta-agadir", name: "Tribunal Administratif d'Agadir", kind: "administrative", city: "Agadir", regionCode: "09", websiteHint: "mahakim.ma" },

  // Courts of Appeal (sample key regional anchors)
  { id: "ca-laayoune", name: "Cour d'Appel de Laâyoune", kind: "cour_appel", city: "Laâyoune", regionCode: "11", websiteHint: "mahakim.ma" },
  { id: "ca-tanger", name: "Cour d'Appel de Tanger", kind: "cour_appel", city: "Tanger", regionCode: "01", websiteHint: "mahakim.ma" },
  { id: "ca-tetouan", name: "Cour d'Appel de Tétouan", kind: "cour_appel", city: "Tétouan", regionCode: "01", websiteHint: "mahakim.ma" },
  { id: "ca-benimellal", name: "Cour d'Appel de Béni Mellal", kind: "cour_appel", city: "Béni Mellal", regionCode: "05", websiteHint: "mahakim.ma" },
  { id: "ca-errachidia", name: "Cour d'Appel d'Errachidia", kind: "cour_appel", city: "Errachidia", regionCode: "08", websiteHint: "mahakim.ma" },
  { id: "ca-guelmim", name: "Cour d'Appel de Guelmim", kind: "cour_appel", city: "Guelmim", regionCode: "10", websiteHint: "mahakim.ma" },
];

export function findJudicialOrCri(
  query: string,
  kind?: JudicialAndCriEntry["kind"]
): readonly JudicialAndCriEntry[] {
  const q = query.trim().toLowerCase();
  return MOROCCO_JUDICIAL_AND_CRI.filter((e) => {
    if (kind && e.kind !== kind) return false;
    if (!q) return true;
    return e.name.toLowerCase().includes(q) || e.city.toLowerCase().includes(q) || e.regionCode === q;
  });
}
