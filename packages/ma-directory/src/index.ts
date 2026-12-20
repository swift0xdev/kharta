import { findBanksByQuery, type MoroccanBankEntry } from "./banks.js";
import { MOROCCO_CITY_PROFILES, type CityDetailProfile } from "./cities-detail.js";
import {
  findAcronym,
  findCorporateForm,
  type CorporateFormEntry,
  type MoroccoAcronymEntry,
} from "./company-forms.js";
import { findIndustrialZones, type IndustrialZoneEntry } from "./industrial-zones.js";
import {
  findEmbassies,
  findHeritageSites,
  findMinistries,
  type DiplomaticMissionEntry,
  type HeritageSiteEntry,
  type MinistryEntry,
} from "./ministries-embassies.js";
import { findPostalSectors, type PostalSectorEntry } from "./postal-sectors.js";
import {
  findCurrencyRef,
  findHsChapter,
  type CurrencyRefEntry,
  type MoroccanCustomsChapter,
} from "./trade-fx.js";
import {
  findEServices,
  findHospitals,
  type MoroccanEServiceEntry,
  type MoroccanHospitalEntry,
} from "./public-services-dir.js";
import {
  MOROCCO_AIRPORTS,
  MOROCCO_PORTS,
  MOROCCO_PUBLIC_ENTITIES,
  MOROCCO_RAIL_STATIONS,
  type AirportEntry,
  type PortEntry,
  type PublicEntityEntry,
  type RailStationEntry,
} from "./public-entities.js";
import { MOROCCO_RC_COURTS, type TribunalEntry } from "./tribunals.js";

export * from "./banks.js";
export * from "./banks-branches.js";
export * from "./telecom.js";
export * from "./plates.js";
export * from "./cin-prefixes.js";
export * from "./tribunals.js";
export * from "./public-entities.js";
export * from "./cities-detail.js";
export * from "./industrial-zones.js";
export * from "./telecom-ussd.js";
export * from "./postal-sectors.js";
export * from "./company-forms.js";
export * from "./public-services-dir.js";
export * from "./ministries-embassies.js";
export * from "./trade-fx.js";
export * from "./telecom-isp.js";
export * from "./business-checklists.js";
export * from "./cities-extended.js";
export * from "./region-profiles.js";
export * from "./landline-blocks.js";
export * from "./lookup-faq.js";
export * from "./urban-transit.js";

export interface DirectorySearchHits {
  readonly banks: MoroccanBankEntry[];
  readonly entities: PublicEntityEntry[];
  readonly zones: IndustrialZoneEntry[];
  readonly airports: AirportEntry[];
  readonly ports: PortEntry[];
  readonly stations: RailStationEntry[];
  readonly tribunals: TribunalEntry[];
  readonly cities: CityDetailProfile[];
  readonly postalSectors: PostalSectorEntry[];
  readonly corporateForms: CorporateFormEntry[];
  readonly acronyms: MoroccoAcronymEntry[];
  readonly eServices: MoroccanEServiceEntry[];
  readonly hospitals: MoroccanHospitalEntry[];
  readonly ministries: MinistryEntry[];
  readonly embassies: DiplomaticMissionEntry[];
  readonly heritage: HeritageSiteEntry[];
  readonly currencies: CurrencyRefEntry[];
  readonly hsChapters: MoroccanCustomsChapter[];
  readonly total: number;
}

/** Unified offline search across all Moroccan public reference registries. */
export function searchDirectory(query: string, limitPerKind = 5): DirectorySearchHits {
  const raw = query.trim();
  const q = raw.toLowerCase();
  if (!q) {
    return {
      banks: [],
      entities: [],
      zones: [],
      airports: [],
      ports: [],
      stations: [],
      tribunals: [],
      cities: [],
      postalSectors: [],
      corporateForms: [],
      acronyms: [],
      eServices: [],
      hospitals: [],
      ministries: [],
      embassies: [],
      heritage: [],
      currencies: [],
      hsChapters: [],
      total: 0,
    };
  }

  const banks = findBanksByQuery(raw).slice(0, limitPerKind);
  const entities = MOROCCO_PUBLIC_ENTITIES.filter(
    (e) =>
      e.id === q ||
      (e.acronym?.toLowerCase().includes(q) ?? false) ||
      (e.ticker?.toLowerCase() === q) ||
      e.nameFr.toLowerCase().includes(q) ||
      e.nameAr.includes(raw) ||
      e.city.toLowerCase().includes(q) ||
      e.aliases.some((a) => a.toLowerCase().includes(q))
  ).slice(0, limitPerKind);

  const zones = findIndustrialZones(raw).slice(0, limitPerKind);
  const postalSectors = findPostalSectors(raw).slice(0, limitPerKind);
  const corporateForms = findCorporateForm(raw).slice(0, limitPerKind);
  const acronyms = findAcronym(raw).slice(0, limitPerKind);
  const eServices = findEServices(raw).slice(0, limitPerKind);
  const hospitals = findHospitals(raw).slice(0, limitPerKind);
  const ministries = findMinistries(raw).slice(0, limitPerKind);
  const embassies = findEmbassies(raw).slice(0, limitPerKind);
  const heritage = findHeritageSites(raw).slice(0, limitPerKind);
  const currencies = findCurrencyRef(raw).slice(0, limitPerKind);
  const hsChapters = findHsChapter(raw).slice(0, limitPerKind);

  const airports = MOROCCO_AIRPORTS.filter(
    (a) =>
      a.iata.toLowerCase() === q ||
      a.icao.toLowerCase() === q ||
      a.nameFr.toLowerCase().includes(q) ||
      a.nameAr.includes(raw) ||
      a.city.toLowerCase().includes(q)
  ).slice(0, limitPerKind);

  const ports = MOROCCO_PORTS.filter(
    (p) =>
      p.unlocode.toLowerCase() === q ||
      p.nameFr.toLowerCase().includes(q) ||
      p.nameAr.includes(raw) ||
      p.city.toLowerCase().includes(q)
  ).slice(0, limitPerKind);

  const stations = MOROCCO_RAIL_STATIONS.filter(
    (s) =>
      s.id.toLowerCase() === q ||
      s.nameFr.toLowerCase().includes(q) ||
      s.nameAr.includes(raw) ||
      s.city.toLowerCase().includes(q)
  ).slice(0, limitPerKind);

  const tribunals = MOROCCO_RC_COURTS.filter(
    (t) =>
      t.id.toLowerCase() === q ||
      t.nameFr.toLowerCase().includes(q) ||
      t.nameAr.includes(raw) ||
      t.city.toLowerCase().includes(q)
  ).slice(0, limitPerKind);

  const cities = MOROCCO_CITY_PROFILES.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.ar.includes(raw) ||
      c.postcodeMain.startsWith(q) ||
      c.phoneArea === q
  ).slice(0, limitPerKind);

  const total =
    banks.length +
    entities.length +
    zones.length +
    airports.length +
    ports.length +
    stations.length +
    tribunals.length +
    cities.length +
    postalSectors.length +
    corporateForms.length +
    acronyms.length +
    eServices.length +
    hospitals.length +
    ministries.length +
    embassies.length +
    heritage.length +
    currencies.length +
    hsChapters.length;

  return {
    banks,
    entities,
    zones,
    airports,
    ports,
    stations,
    tribunals,
    cities,
    postalSectors,
    corporateForms,
    acronyms,
    eServices,
    hospitals,
    ministries,
    embassies,
    heritage,
    currencies,
    hsChapters,
    total,
  };
}
