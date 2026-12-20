# Moroccan PCGE Accounting, Regime Comparator & Contract Templates (`v0.8.0`)

Offline reference helpers inside `@kharta/tax-law-ma` (and Python parity inside `kharta.tax_pcge`).

## Included Capabilities
- **PCGE Core Chart of Accounts (`MOROCCO_PCGE_ACCOUNTS`):** Classes `1–8` (`Loi 9-88`) with Arabic/French labels, balance-sheet/CPC mapping, normal side, double-entry journal equilibrium validator (`validatePcgeJournal`), and B2B invoice entry builder (`buildSalesInvoiceJournal`).
- **Investment Charter (`Loi-cadre 03-22`):** `estimateInvestmentCharterGrants()` models indicative main-scheme bonuses (territorial tiers A/B/C, job intensity, priority sector, sustainability, local integration) capped at `30%`.
- **Company Setup Estimator:** `estimateCompanySetupCost()` for `AE`, `SARL_AU`, `SARL`, and `SA`.
- **Printable Legal Contract Templates:** `renderCdiContractHtml`, `renderB2bServiceContractHtml`, `renderRentalLeaseContractHtml`, and `renderNdaContractHtml` (XSS-escaped, CNDP Loi 09-08 compatible, BiDi French/Arabic titles).
