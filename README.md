# Which Medicines Should This Pharmacy Restock First?

SQL analysis of three years of sales and stock movements from one retail pharmacy in Central Java, Indonesia (2 January 2023 to 31 December 2025). Bahasa Indonesia: [README.id.md](README.id.md).

## Key findings
- **Shortages are concentrated.** The 1,020 products sold on at least 100 days had an empty shelf on 2.86% of days overall, but 179 of them were empty on more than 5% of days.
- **Fifty products carry half of the exposure.** Empty days times usual daily revenue comes to about Rp221 million, or 1.8% of product revenue. The top 50 products account for 52% of it.
- **The list needs a pharmacist's eye.** Simvastatin 20mg Invion was empty on 44.9% of its days, yet the pharmacy sells the same medicine from four other makers. An empty shelf is not always a lost sale.

| Priority | Product | Days empty | Share of days | Revenue at risk |
|---|---|---|---|---|
| 1 | L Salep A | 337 | 40.9% | Rp14.7 million |
| 2 | Ventolin Nebules 2,5mg | 261 | 23.9% | Rp6.8 million |
| 3 | L Salep B | 141 | 20.2% | Rp6.5 million |
| 4 | SGM Eksplor gain optigrow 400gr | 103 | 11.1% | Rp4.7 million |
| 5 | Mom Uung 30s | 237 | 21.7% | Rp4.6 million |

## How it is measured
- A day counts as empty when the closing stock, added over both storage locations, is zero or less. Only days between a product's first and last sale count.
- Revenue at risk = empty days x average revenue on the other days. It is a rough upper guide for ordering the list, not an estimate of lost sales.

## Files
| File | What it does |
|---|---|
| `sql/01_schema.sql` | Creates the `pharmacy` database and tables |
| `sql/02_load.sql` | Loads the CSV files |
| `sql/03_quality_checks.sql` | Row counts, stock arithmetic, agreement between sales and stock |
| `sql/04_stockouts.sql` | Empty days and the priority list |

## Run it locally
Needs MySQL 8 or MariaDB 10.2 or newer, with `local_infile` enabled.

1. Download version 3 of the [IRPD dataset](https://data.mendeley.com/datasets/w6zjtdjk9m/3) and extract it to `data/irpd/`, so that `data/irpd/processed_dataset/sales_processed.csv` exists.
2. From the repository root, run each file in order:

```
mysql --local-infile=1 -u root -e "source sql/01_schema.sql"
mysql --local-infile=1 -u root -e "source sql/02_load.sql"
mysql --local-infile=1 -u root -t -e "source sql/03_quality_checks.sql"
mysql --local-infile=1 -u root -t -e "source sql/04_stockouts.sql"
```

## Data quality
- Before + in - out equals the recorded balance in all 775,560 stock rows.
- 623,655 of 627,383 invoice and product pairs in sales also appear in stock, 98.9% with the same quantity.
- Recorded expiry dates are not reliable: 9,572 sales lines are dated after the product's expiry, because staff often leave old values unchanged. They are not used here.

## Limitations
- One pharmacy, so the results do not describe others.
- No purchase prices, so profit cannot be calculated.
- Substitutes, seasons and made-to-order products are not taken into account.

## Data source
Nugroho, D. P., Sudargo, E. R., Liong, E. C. E., and Sutoyo, R. (2026). *IRPD: Indonesian Retail Pharmacy Sales and Stock Transaction Dataset (2023–2025)*, version 3. Mendeley Data. https://doi.org/10.17632/w6zjtdjk9m.3. Licence: CC BY 4.0. The data files are not included in this repository.
