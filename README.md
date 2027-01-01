# Which Medicines Should This Pharmacy Restock First?

SQL analysis of three years of sales and stock movements from one retail pharmacy in Central Java, Indonesia (2 January 2023 to 31 December 2025). Bahasa Indonesia: [README.id.md](README.id.md).

## Key findings
- **Shortages are concentrated.** The 1,020 products sold on at least 100 days had an empty shelf on 2.86% of days overall, but 179 of them were empty on more than 5% of days.
- **Fifty products carry half of the exposure.** Empty days times usual daily revenue comes to about Rp221 million, or 1.8% of product revenue. The top 50 products account for 52% of it.
- **The list needs a pharmacist's eye.** Simvastatin 20mg Invion was empty on 44.9% of its days, yet the pharmacy sells the same medicine from four other makers. An empty shelf is not always a lost sale.
- **One fifth of the stock is slow.** On 31 December 2025, 241 products had no sale in 180 days or more than 180 days of stock. They hold about Rp79 million, 20% of the stock valued at selling price.
- **Some stock records look wrong.** 18 products were bought again in the last 60 days although the system showed more than a year of stock. For Ketoconazole 2% cr 15gr novell it shows 818 tubes against 82 sold in 180 days. Count these on the shelf before acting on the list.
- **Less popular products are restocked too late more often.** 15.7% of deliveries for the least-sold quarter of products arrived to an empty shelf, against 2.1% for the most-sold quarter.
- **Fewer invoices, larger ones.** Revenue per open day fell 10.3% in 2024, with 16.0% fewer invoices, and rose 4.9% in 2025, when revenue per invoice grew 6.4% and invoices fell 1.4%.

## Products to restock first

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
- Slow stock compares the closing stock on 31 December 2025 with units sold since 5 July 2025. Products that first appeared after that date are left out of the slow group.
- Stock value uses the average selling price per stock unit over the product's last year of sales, because purchase prices are not in the data.
- A delivery "arrived to an empty shelf" when the previous recorded closing stock was zero or less. This covers 1,015 products sold on at least 100 days and bought at least 5 times.

## Files
| File | What it does |
|---|---|
| `sql/01_schema.sql` | Creates the `pharmacy` database and tables |
| `sql/02_load.sql` | Loads the CSV files |
| `sql/03_quality_checks.sql` | Row counts, stock arithmetic, agreement between sales and stock |
| `sql/04_stockouts.sql` | Empty days and the priority list |
| `sql/05_monthly_kpis.sql` | Revenue, invoices and invoice size by month and year |
| `sql/06_slow_stock.sql` | Slow-moving stock and records to count again |
| `sql/07_purchase_intervals.sql` | Days between purchases and deliveries to an empty shelf |

## Run it locally
Needs MySQL 8 or MariaDB 10.2 or newer, with `local_infile` enabled.

1. Download version 3 of the [IRPD dataset](https://data.mendeley.com/datasets/w6zjtdjk9m/3) and extract it to `data/irpd/`, so that `data/irpd/processed_dataset/sales_processed.csv` exists.
2. From the repository root, run each file in order:

```
mysql --local-infile=1 -u root -e "source sql/01_schema.sql"
mysql --local-infile=1 -u root -e "source sql/02_load.sql"
mysql --local-infile=1 -u root -t -e "source sql/03_quality_checks.sql"
mysql --local-infile=1 -u root -t -e "source sql/04_stockouts.sql"
mysql --local-infile=1 -u root -t -e "source sql/05_monthly_kpis.sql"
mysql --local-infile=1 -u root -t -e "source sql/06_slow_stock.sql"
mysql --local-infile=1 -u root -t -e "source sql/07_purchase_intervals.sql"
```

## Data quality
- Before + in - out equals the recorded balance in all 775,560 stock rows.
- 623,655 of 627,383 invoice and product pairs in sales also appear in stock, 98.9% with the same quantity.
- Recorded expiry dates are not reliable: 9,572 sales lines are dated after the product's expiry, because staff often leave old values unchanged. They are not used here.

## Limitations
- One pharmacy, so the results do not describe others.
- No purchase prices, so profit cannot be calculated.
- No order dates, so the days between purchases do not show how long a supplier takes to deliver.
- 50 products with stock but no recorded sale are left out of the slow-stock figures.
- Substitutes, seasons and made-to-order products are not taken into account.

## Data source
Nugroho, D. P., Sudargo, E. R., Liong, E. C. E., and Sutoyo, R. (2026). *IRPD: Indonesian Retail Pharmacy Sales and Stock Transaction Dataset (2023–2025)*, version 3. Mendeley Data. https://doi.org/10.17632/w6zjtdjk9m.3. Licence: CC BY 4.0. The data files are not included in this repository.
