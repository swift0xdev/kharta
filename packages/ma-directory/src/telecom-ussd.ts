/**
 * Practical Moroccan telecom operator reference guide:
 * USSD codes, customer care numbers, APN settings, voicemail, MNP portability procedure,
 * and major public utility digital portals (IAM / Orange Maroc / Inwi).
 */

import type { TelecomOperatorId } from "./telecom.js";

export interface OperatorUssdAction {
  readonly operator: Exclude<TelecomOperatorId, "shared" | "unknown">;
  readonly action: string;
  readonly code: string;
  readonly descriptionFr: string;
  readonly descriptionAr: string;
}

export interface OperatorApnProfile {
  readonly operator: Exclude<TelecomOperatorId, "shared" | "unknown">;
  readonly name: string;
  readonly apn: string;
  readonly voicemail: string;
  readonly customerCarePrepaid: string;
  readonly customerCarePostpaid: string;
  readonly whatsappSupport: string | null;
  readonly mnpNote: string;
}

export const MOROCCO_OPERATOR_USSD: readonly OperatorUssdAction[] = [
  { operator: "iam", action: "balance", code: "#580#", descriptionFr: "Consultation solde principal (Jawal)", descriptionAr: "معرفة الرصيد" },
  { operator: "iam", action: "recharge", code: "#555*CODE#", descriptionFr: "Recharge par carte (ajouter *1..*9 pour Pass)", descriptionAr: "تعبئة الرصيد" },
  { operator: "iam", action: "my_number", code: "#125#", descriptionFr: "Afficher mon numéro IAM (variable selon profil)", descriptionAr: "معرفة رقم الهاتف" },
  { operator: "iam", action: "care", code: "888", descriptionFr: "Service client Maroc Telecom (mobile)", descriptionAr: "خدمة الزبناء اتصالات المغرب" },
  { operator: "iam", action: "voicemail", code: "555", descriptionFr: "Messagerie vocale Maroc Telecom", descriptionAr: "العلبة الصوتية" },
  { operator: "iam", action: "sos_credit", code: "#555*7#", descriptionFr: "Avance de crédit (Dépannage)", descriptionAr: "تسبيق الرصيد" },
  { operator: "orange", action: "balance", code: "#555#", descriptionFr: "Suivi conso & solde Orange Maroc", descriptionAr: "معرفة الرصيد أورنج" },
  { operator: "orange", action: "recharge", code: "*1*CODE#", descriptionFr: "Recharge standard Orange Maroc", descriptionAr: "تعبئة أورنج" },
  { operator: "orange", action: "menu", code: "#111#", descriptionFr: "Menu principal services Orange & Pass", descriptionAr: "قائمة خدمات أورنج" },
  { operator: "orange", action: "care", code: "121", descriptionFr: "Service client Orange Maroc", descriptionAr: "خدمة زبناء أورنج" },
  { operator: "orange", action: "voicemail", code: "555", descriptionFr: "Messagerie vocale Orange Maroc", descriptionAr: "العلبة الصوتية أورنج" },
  { operator: "orange", action: "my_number", code: "#99#", descriptionFr: "Afficher mon numéro Orange", descriptionAr: "معرفة رقمي أورنج" },
  { operator: "inwi", action: "balance", code: "*120#", descriptionFr: "Solde & menu principal Inwi", descriptionAr: "معرفة الرصيد إنوي" },
  { operator: "inwi", action: "recharge", code: "*120*20*CODE#", descriptionFr: "Recharge rapide carte Inwi", descriptionAr: "تعبئة إنوي" },
  { operator: "inwi", action: "care", code: "220", descriptionFr: "Service client Inwi", descriptionAr: "خدمة زبناء إنوي" },
  { operator: "inwi", action: "voicemail", code: "120", descriptionFr: "Messagerie vocale Inwi", descriptionAr: "العلبة الصوتية إنوي" },
  { operator: "inwi", action: "my_number", code: "#99#", descriptionFr: "Afficher mon numéro Inwi", descriptionAr: "معرفة رقمي إنوي" },
  { operator: "inwi", action: "pass_menu", code: "*120*0#", descriptionFr: "Pass Internet, Appels & Roaming Inwi", descriptionAr: "عروض إنوي" },
];

export const MOROCCO_OPERATOR_APN: readonly OperatorApnProfile[] = [
  {
    operator: "iam",
    name: "Maroc Telecom Mobile",
    apn: "www.iamgprs1.ma",
    voicemail: "555",
    customerCarePrepaid: "888",
    customerCarePostpaid: "777",
    whatsappSupport: null,
    mnpNote: "To verify or request Mobile Number Portability (MNP), visit an agency with your CNIE or contact the receiving operator.",
  },
  {
    operator: "orange",
    name: "Orange Maroc",
    apn: "internet.orange.ma",
    voicemail: "555",
    customerCarePrepaid: "121",
    customerCarePostpaid: "121",
    whatsappSupport: null,
    mnpNote: "Portability requests are free under ANRT regulations; line transfers keep your original 06xx/07xx digits.",
  },
  {
    operator: "inwi",
    name: "Inwi (Wana Corporate)",
    apn: "www.inwi.ma",
    voicemail: "120",
    customerCarePrepaid: "220",
    customerCarePostpaid: "220",
    whatsappSupport: null,
    mnpNote: "After porting to Inwi, original 0661/0663 prefix lookup still shows the legacy ANRT block owner.",
  },
];

export function getOperatorUssd(operator: Exclude<TelecomOperatorId, "shared" | "unknown">): OperatorUssdAction[] {
  return MOROCCO_OPERATOR_USSD.filter((u) => u.operator === operator);
}

export function getOperatorApn(operator: Exclude<TelecomOperatorId, "shared" | "unknown">): OperatorApnProfile | null {
  return MOROCCO_OPERATOR_APN.find((p) => p.operator === operator) ?? null;
}
