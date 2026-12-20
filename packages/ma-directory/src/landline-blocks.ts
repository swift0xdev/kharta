/**
 * Reference index of Moroccan 4-digit geographic landline blocks (`05xx`)
 * across major cities and provinces (ANRT numbering plan — geographic allocation hint).
 */

export interface LandlineBlockEntry {
  readonly prefix4: string;
  readonly city: string;
  readonly operatorHint: "IAM" | "Orange" | "Inwi" | "Shared";
  readonly regionCode: string;
  readonly notes?: string;
}

export const MOROCCO_LANDLINE_BLOCKS_4: readonly LandlineBlockEntry[] = [
  { prefix4: "0520", city: "Casablanca / Mohammedia", operatorHint: "Orange", regionCode: "06" },
  { prefix4: "0521", city: "Marrakech / Agadir / South", operatorHint: "Orange", regionCode: "07" },
  { prefix4: "0522", city: "Casablanca (Central / Anfa / Maârif / Aïn Sebaâ)", operatorHint: "IAM", regionCode: "06" },
  { prefix4: "0523", city: "El Jadida / Settat / Mohammedia / Béni Mellal / Khouribga", operatorHint: "IAM", regionCode: "06" },
  { prefix4: "0524", city: "Marrakech / Safi / Essaouira / Ouarzazate", operatorHint: "IAM", regionCode: "07" },
  { prefix4: "0526", city: "Casablanca / National Fixed & VoIP", operatorHint: "Inwi", regionCode: "06" },
  { prefix4: "0527", city: "National / Regional Fixed & VoIP", operatorHint: "Inwi", regionCode: "00" },
  { prefix4: "0528", city: "Agadir / Inezgane / Taroudant / Tiznit / Guelmim / Laâyoune / Dakhla", operatorHint: "IAM", regionCode: "09" },
  { prefix4: "0529", city: "Casablanca / National Enterprise VoIP", operatorHint: "Orange", regionCode: "06" },
  { prefix4: "0530", city: "Rabat / Tanger / Fès Fixed & VoIP", operatorHint: "Inwi", regionCode: "04" },
  { prefix4: "0531", city: "North / Oriental Fixed & VoIP", operatorHint: "Inwi", regionCode: "01" },
  { prefix4: "0532", city: "Rabat / Fès / Tanger Fixed & VoIP", operatorHint: "Orange", regionCode: "04" },
  { prefix4: "0535", city: "Fès / Meknès / Ifrane / Taza / Errachidia", operatorHint: "IAM", regionCode: "03" },
  { prefix4: "0536", city: "Oujda / Nador / Berkane / Taourirt / Jerada", operatorHint: "IAM", regionCode: "02" },
  { prefix4: "0537", city: "Rabat / Salé / Témara / Kénitra / Khémisset / Sidi Kacem", operatorHint: "IAM", regionCode: "04" },
  { prefix4: "0538", city: "Rabat / National Fixed & VoIP", operatorHint: "Inwi", regionCode: "04" },
  { prefix4: "0539", city: "Tanger / Tétouan / Al Hoceima / Larache / Chefchaouen", operatorHint: "IAM", regionCode: "01" },
  // Key Casablanca/Rabat/Marrakech/Tanger sub-areas (5-digit prefixes)
  { prefix4: "05222", city: "Casablanca Centre / Anfa / Gauthier", operatorHint: "IAM", regionCode: "06" },
  { prefix4: "05223", city: "Casablanca Roches Noires / Aïn Sebaâ", operatorHint: "IAM", regionCode: "06" },
  { prefix4: "05224", city: "Casablanca Downtown / Mers Sultan", operatorHint: "IAM", regionCode: "06" },
  { prefix4: "05225", city: "Casablanca Nouaceur / Aéroport CMN", operatorHint: "IAM", regionCode: "06" },
  { prefix4: "05226", city: "Casablanca Hay Mohammadi / Bernoussi", operatorHint: "IAM", regionCode: "06" },
  { prefix4: "05227", city: "Casablanca Aïn Chock / Sidi Maârouf", operatorHint: "IAM", regionCode: "06" },
  { prefix4: "05228", city: "Casablanca Hay Hassani / Oulfa", operatorHint: "IAM", regionCode: "06" },
  { prefix4: "05229", city: "Casablanca Maârif / Racine / Bourgogne", operatorHint: "IAM", regionCode: "06" },
  { prefix4: "05232", city: "Settat / Berrechid", operatorHint: "IAM", regionCode: "06" },
  { prefix4: "05233", city: "Mohammedia / El Jadida", operatorHint: "IAM", regionCode: "06" },
  { prefix4: "05234", city: "Béni Mellal / Khouribga / Fquih Ben Salah", operatorHint: "IAM", regionCode: "05" },
  { prefix4: "05243", city: "Marrakech Guéliz / Hivernage", operatorHint: "IAM", regionCode: "07" },
  { prefix4: "05244", city: "Marrakech Centre / Médina / Ménara", operatorHint: "IAM", regionCode: "07" },
  { prefix4: "05246", city: "Safi / Essaouira", operatorHint: "IAM", regionCode: "07" },
  { prefix4: "05248", city: "Ouarzazate / Zagora / Tinghir", operatorHint: "IAM", regionCode: "08" },
  { prefix4: "05282", city: "Agadir / Inezgane / Aït Melloul", operatorHint: "IAM", regionCode: "09" },
  { prefix4: "05285", city: "Taroudant / Ouled Teïma", operatorHint: "IAM", regionCode: "09" },
  { prefix4: "05286", city: "Tiznit / Sidi Ifni", operatorHint: "IAM", regionCode: "09" },
  { prefix4: "05287", city: "Guelmim / Tan-Tan", operatorHint: "IAM", regionCode: "10" },
  { prefix4: "05288", city: "Agadir Centre / Laâyoune", operatorHint: "Shared", regionCode: "09" },
  { prefix4: "05289", city: "Laâyoune / Dakhla / Boujdour", operatorHint: "IAM", regionCode: "11" },
  { prefix4: "05355", city: "Meknès Hamria / Centre", operatorHint: "IAM", regionCode: "03" },
  { prefix4: "05356", city: "Fès Ville Nouvelle / Saïss", operatorHint: "IAM", regionCode: "03" },
  { prefix4: "05357", city: "Errachidia / Midelt / Erfoud", operatorHint: "IAM", regionCode: "08" },
  { prefix4: "05358", city: "Ifrane / Azrou", operatorHint: "IAM", regionCode: "03" },
  { prefix4: "05359", city: "Fès / Sefrou / Taza", operatorHint: "IAM", regionCode: "03" },
  { prefix4: "05366", city: "Oujda / Berkane", operatorHint: "IAM", regionCode: "02" },
  { prefix4: "05367", city: "Oujda Centre / Lazaret", operatorHint: "IAM", regionCode: "02" },
  { prefix4: "05368", city: "Nador / Driouch / Beni Enzar", operatorHint: "IAM", regionCode: "02" },
  { prefix4: "05372", city: "Rabat Hassan / Centre / Agdal", operatorHint: "IAM", regionCode: "04" },
  { prefix4: "05373", city: "Kénitra Centre / Gharb", operatorHint: "IAM", regionCode: "04" },
  { prefix4: "05375", city: "Khémisset / Tiflet / Sidi Slimane", operatorHint: "IAM", regionCode: "04" },
  { prefix4: "05376", city: "Rabat Agdal / Souissi / Témara", operatorHint: "IAM", regionCode: "04" },
  { prefix4: "05377", city: "Rabat Centre / Hay Riad / Salé", operatorHint: "IAM", regionCode: "04" },
  { prefix4: "05378", city: "Salé Centre / Tabriquet / Sala Al Jadida", operatorHint: "IAM", regionCode: "04" },
  { prefix4: "05393", city: "Tanger Centre / Iberia / Marshan", operatorHint: "IAM", regionCode: "01" },
  { prefix4: "05394", city: "Tanger Zone Franche / Boukhalef", operatorHint: "IAM", regionCode: "01" },
  { prefix4: "05397", city: "Tétouan / Martil / M'diq / Fnideq", operatorHint: "IAM", regionCode: "01" },
  { prefix4: "05398", city: "Al Hoceima / Chefchaouen", operatorHint: "IAM", regionCode: "01" },
  { prefix4: "05399", city: "Tanger / Tétouan / Larache", operatorHint: "IAM", regionCode: "01" },
];

export function lookupLandlineBlock(raw: string): LandlineBlockEntry | null {
  const digits = raw.replace(/\D/g, "");
  const normalized = digits.startsWith("00212")
    ? `0${digits.slice(5)}`
    : digits.startsWith("212")
      ? `0${digits.slice(3)}`
      : digits;
  if (!normalized.startsWith("05")) return null;
  if (normalized.length >= 5) {
    const hit5 = MOROCCO_LANDLINE_BLOCKS_4.find((b) => b.prefix4 === normalized.slice(0, 5));
    if (hit5) return hit5;
  }
  return MOROCCO_LANDLINE_BLOCKS_4.find((b) => b.prefix4 === normalized.slice(0, 4)) ?? null;
}
