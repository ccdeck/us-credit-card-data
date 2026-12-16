---
license: cc-by-4.0
language:
  - en
pretty_name: U.S. Credit Card Terms, Fees, and Benefits
tags:
  - finance
  - credit-cards
  - personal-finance
  - tabular
  - us-banking
configs:
  - config_name: apr_fee_index
    data_files:
      - split: train
        path: data/us-credit-card-apr-fee-index-2026.csv
  - config_name: authorized_user_reporting
    data_files:
      - split: train
        path: data/authorized-user-reporting-by-bank.csv
  - config_name: airport_lounge_and_tsa_credits
    data_files:
      - split: train
        path: data/airport-lounge-and-tsa-precheck-credits.csv
  - config_name: elevated_welcome_offers
    data_files:
      - split: train
        path: data/elevated-credit-card-welcome-offers.csv
  - config_name: eligibility_and_prequalification
    data_files:
      - split: train
        path: data/eligibility-and-prequalification-by-bank.csv
  - config_name: rental_car_and_cell_phone_protection
    data_files:
      - split: train
        path: data/rental-car-and-cell-phone-protection.csv
---

# U.S. Credit Card Terms, Fees, and Benefits

Six structured CSV tables compiled from U.S. card provider disclosures, Schumer-box pricing tables, and benefits guides maintained at [ccdeck.com/guides/](https://ccdeck.com/guides/) and mirrored weekly at [github.com/ccdeck/us-credit-card-data](https://github.com/ccdeck/us-credit-card-data).

## Subsets

- `apr_fee_index`: Annual fees, variable purchase APR ranges, foreign transaction fees, pre-qualification methods, lounge flags, credit score bands, and source links.
- `authorized_user_reporting`: Provider-level authorized-user credit bureau reporting policies and fee summaries.
- `airport_lounge_and_tsa_credits`: Airport lounge network access, visit caps, and TSA PreCheck / Global Entry / NEXUS / CLEAR statement credits.
- `elevated_welcome_offers`: Active elevated welcome bonuses, spend requirements, windows, and estimated first-year net values.
- `eligibility_and_prequalification`: Soft-pull pre-qualification methods, credit score bands, and welcome-bonus eligibility disclosures.
- `rental_car_and_cell_phone_protection`: Primary and secondary rental car CDW caps alongside cell phone protection caps, deductibles, and annual claim limits.

## License and Citation

Licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Credit **ccdeck** (`https://ccdeck.com`) when redistributing or citing these datasets. Informational use only; card provider application disclosures govern account terms.
