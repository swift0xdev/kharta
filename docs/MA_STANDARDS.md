# Moroccan Standards & CNDP Loi 09-08 Reference (`@kharta/ma-standards`)

## Banking

- **Moroccan RIB (`24 digits`):** `3` bank + `3` branch + `16` account + `2` check key.
  - Key formula: `97 - ((BigInt(first22) * 100n) % 97n)` (left-padded to 2 digits).
- **Moroccan IBAN (`28 chars`):** `MA` + `2` ISO 7064 Mod-97-10 check digits + `24`-digit RIB.
- Both `validateRib()` and `validateMoroccanIban()` normalize Arabic-Indic digits (`٠-٩`) and whitespace/dashes automatically.

## Enterprise & Civil Identifiers

- **ICE (`15 digits`):** `9`-digit entity root + `4`-digit establishment (`0000` = headquarters) + `2`-digit Mod-97 check key.
  - *Note:* Legacy pre-2011 corporate registrations can differ from strict Mod-97 parity; mathematical validation verifies structure, not live DGI/OMPIC registration.
- **CIN / CNIE:** `1–2` letter series prefix + `3–7` digits, with issuing prefecture hint (`BE`, `EE`, `SH`, `OD`, etc.) and masked output (`BE****56`).
- **IF / CNSS / Patente / RC:** Structural digit validators + normalized strings.

## Telecom (`ANRT` Plan)

- `parseMoroccanPhone()` accepts `+212...`, `00212...`, `212...`, `05/06/07...`, 9-digit NSN, and Arabic-Indic numerals.
- Outputs E.164 (`+212661234567`), national (`06 61 23 45 67`), landline geographic zone hints (`0522` Casa, `0537` Rabat, `0524` Marrakech, `0539` Tanger, `0528` Agadir/Souss/South, etc.), and original mobile carrier block hints (`IAM`, `Orange`, `Inwi`). Number portability caveats are explicitly returned.

## Invoice Formatting (`MAD`)

- `formatMad(amount, "fr-MA" | "ar-MA" | "en-US")`
- `madToFrenchWords(1250.5)` → `"mille deux cent cinquante dirhams et cinquante centimes"`

## CNDP `Loi 09-08` Reversible PII Vault

- `scanMoroccanPII(text)` combines checksum validation with Arabic/French/Darija context scoring (`rib`, `compte`, `حساب`, `ice`, `bita9a`, `بطاقة`, `nemra`, `هاتف`) to catch sensitive values while suppressing random SKUs and timestamps.
- `redactPII(text)` swaps matches with deterministic placeholders (`<MA_RIB_1>`, `<MA_CIN_1>`, `<MA_PHONE_1>`, `<MA_ICE_1>`, `<MA_IBAN_1>`, `<MA_EMAIL_1>`) and returns a local vault map for `rehydratePII(response, vault)`.
