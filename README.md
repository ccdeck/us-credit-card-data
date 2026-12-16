# U.S. Credit Card Terms, Fees, and Benefits Datasets

Open tabular datasets covering U.S. credit card APR ranges, annual fees, foreign transaction fees, authorized-user bureau reporting policies, airport lounge access, trusted-traveler fee credits, elevated welcome offers, pre-qualification methods, and purchase or travel protections.

Every figure is extracted from card provider marketing pages, Schumer-box pricing disclosures, and benefits guides maintained at [ccdeck.com](https://ccdeck.com). Each row carries direct source links and a `ccdeck_url` pointing to the corresponding card or provider reference page.

## Datasets

All six CSV files live in [`data/`](data/) and mirror the live endpoints published under `https://ccdeck.com/data/`. Column schemas are also defined in [`datapackage.json`](datapackage.json), and current row counts with SHA-256 checksums are tracked in [`MANIFEST.json`](MANIFEST.json).

| File | Coverage | Guide & Methodology | Live CSV |
| :--- | :--- | :--- | :--- |
| [`data/us-credit-card-apr-fee-index-2026.csv`](data/us-credit-card-apr-fee-index-2026.csv) | Annual fees, purchase APR ranges, foreign transaction fees, pre-qualification methods, lounge flags, credit score bands, and per-card verification dates | [APR & Fee Index](https://ccdeck.com/guides/us-credit-card-apr-fee-index-2026/) | [Download](https://ccdeck.com/data/us-credit-card-apr-fee-index-2026.csv) |
| [`data/authorized-user-reporting-by-bank.csv`](data/authorized-user-reporting-by-bank.csv) | Provider-level authorized-user credit bureau reporting policies, free vs. paid AU card counts, and source citations | [AU Reporting Guide](https://ccdeck.com/guides/authorized-user-credit-reporting-by-bank/) | [Download](https://ccdeck.com/data/authorized-user-reporting-by-bank.csv) |
| [`data/airport-lounge-and-tsa-precheck-credits.csv`](data/airport-lounge-and-tsa-precheck-credits.csv) | Airport lounge network access, visit limits, guest policy summaries, and TSA PreCheck / Global Entry / NEXUS / CLEAR credits | [Lounge & TSA Guide](https://ccdeck.com/guides/credit-card-airport-lounge-and-tsa-precheck-credits/) | [Download](https://ccdeck.com/data/airport-lounge-and-tsa-precheck-credits.csv) |
| [`data/elevated-credit-card-welcome-offers.csv`](data/elevated-credit-card-welcome-offers.csv) | Active elevated welcome offers with spend requirements, bonus windows, estimated bonus value, and first-year net value | [Elevated Offers](https://ccdeck.com/guides/elevated-credit-card-welcome-offers/) | [Download](https://ccdeck.com/data/elevated-credit-card-welcome-offers.csv) |
| [`data/eligibility-and-prequalification-by-bank.csv`](data/eligibility-and-prequalification-by-bank.csv) | Soft-pull pre-qualification availability, estimated credit score bands, and welcome-offer eligibility disclosures | [Eligibility & Pre-Qual](https://ccdeck.com/guides/credit-card-eligibility-and-prequalification-by-bank/) | [Download](https://ccdeck.com/data/eligibility-and-prequalification-by-bank.csv) |
| [`data/rental-car-and-cell-phone-protection.csv`](data/rental-car-and-cell-phone-protection.csv) | Primary and secondary rental car CDW caps alongside cell phone protection claim caps, deductibles, and annual claim limits | [Rental & Cell Protection](https://ccdeck.com/guides/credit-card-rental-car-insurance-and-cell-phone-protection/) | [Download](https://ccdeck.com/data/rental-car-and-cell-phone-protection.csv) |

## Quick start

### Python (pandas)

```python
import pandas as pd

df = pd.read_csv(
    "https://raw.githubusercontent.com/ccdeck/us-credit-card-data/main/data/us-credit-card-apr-fee-index-2026.csv"
)
print(df[["card_name", "issuer", "annual_fee_usd", "apr_purchase_min_pct", "apr_purchase_max_pct"]].head())
```

### DuckDB

```sql
SELECT
  issuer,
  COUNT(*) AS cards,
  ROUND(AVG(annual_fee_usd), 2) AS avg_annual_fee_usd,
  ROUND(AVG(apr_purchase_min_pct), 2) AS avg_min_apr_pct
FROM read_csv_auto('data/us-credit-card-apr-fee-index-2026.csv')
GROUP BY issuer
ORDER BY cards DESC;
```

## Provenance and update cadence

Source pages at card providers are monitored daily for pricing, fee, and offer changes (see [ccdeck.com/methodology/](https://ccdeck.com/methodology/) and the public change log at [ccdeck.com/updates/](https://ccdeck.com/updates/)).

This repository runs a scheduled GitHub Action every Monday at 14:00 UTC ([`.github/workflows/sync-datasets.yml`](.github/workflows/sync-datasets.yml)) that fetches all six CSVs from `https://ccdeck.com/data/`, validates every header row and minimum row floor, updates `MANIFEST.json`, and commits only when a file's SHA-256 checksum changes.

To verify local files and checksums offline:

```bash
node scripts/sync.mjs --check
```

## License and attribution

The CSV datasets and metadata in this repository are licensed under [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/).

You may copy, redistribute, and adapt these files for research, journalism, or software projects provided you credit **ccdeck** and link to `https://ccdeck.com`.

### Citation

Plain text:

> ccdeck. (2026). *U.S. Credit Card Terms, Fees, and Benefits Datasets* [Data set]. https://ccdeck.com/guides/

BibTeX:

```bibtex
@dataset{ccdeck_us_credit_card_data_2026,
  author       = {{ccdeck}},
  title        = {U.S. Credit Card Terms, Fees, and Benefits Datasets},
  year         = {2026},
  publisher    = {ccdeck},
  url          = {https://ccdeck.com/guides/}
}
```

## Disclaimer

These datasets are provided for research and informational use only and do not constitute financial, credit, or legal advice. Card rates, fees, and promotional offers change frequently; the terms shown on the card provider's official application page govern any account.
