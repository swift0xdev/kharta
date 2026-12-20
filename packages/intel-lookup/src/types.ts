/** Shared structured intelligence-card types for UI, CLI, REST API, and MCP. */

export type IntelInputKind =
  | "phone"
  | "foreign_phone"
  | "short_code"
  | "iban"
  | "rib"
  | "ice"
  | "cin"
  | "plate"
  | "postcode"
  | "coords"
  | "email"
  | "airport_iata"
  | "fiscal"
  | "directory_query"
  | "mixed_text"
  | "unknown";

export type IntelSeverity = "ok" | "bad" | "warn" | "info";

export interface IntelField {
  readonly label: string;
  readonly value: string;
  readonly copyable?: boolean;
  readonly dir?: "ltr" | "rtl";
}

export interface IntelActionLink {
  readonly label: string;
  readonly url: string;
}

export interface IntelCard {
  readonly id: string;
  readonly kind: IntelInputKind;
  readonly title: string;
  readonly subtitle?: string;
  readonly badge: string;
  readonly status: IntelSeverity;
  readonly accentColor?: string;
  readonly fields: readonly IntelField[];
  readonly notes: readonly string[];
  readonly links: readonly IntelActionLink[];
  readonly coords?: readonly [number, number];
}

export interface OmniLookupResult {
  readonly query: string;
  readonly detectedKind: IntelInputKind;
  readonly confidence: number;
  readonly cards: readonly IntelCard[];
  readonly privacyMaskedText?: string;
  readonly maskedCount: number;
  readonly elapsedMs: number;
}

export interface TextIntelScanResult {
  readonly originalLength: number;
  readonly privacySafeText: string;
  readonly maskedCount: number;
  readonly language: string;
  readonly isCodeSwitched: boolean;
  readonly codIntent: string | null;
  readonly cards: readonly IntelCard[];
  readonly counts: Readonly<Record<string, number>>;
}
