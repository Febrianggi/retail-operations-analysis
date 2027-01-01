# What to Reorder, and Why Online Orders Fail: Two Indonesian Retail Cases

SQL and R analysis of two separate businesses, with a dashboard:

1. **Pharmacy** in Central Java: which products run out, and what to reorder (2 January 2023 to 31 December 2025).
2. **Shopee store** for household goods: why orders are cancelled (December 2023 to November 2025).

The two share no products or customers, so their data are never combined. Bahasa Indonesia: [README.id.md](README.id.md).

## Recommendations
1. **Count 18 products by hand first.** They were bought again in November or December 2025 although the system showed more than a year of stock.
2. **Reorder at the reorder point.** If delivery takes 3 days, 232 of 982 products were at or below it on 31 December 2025.
3. **Confirm cash-on-delivery orders outside Java before sending them.** 4.9% of them fail, against 1.1% in Java.

## Key findings: pharmacy
- **Shortages are concentrated.** The 1,020 products sold on at least 100 days had an empty shelf on 2.86% of days overall, but 179 of them were empty on more than 5% of days.
- **Fifty products carry half of the exposure.** Empty days times usual daily revenue comes to about Rp221 million, or 1.8% of product revenue. The top 50 products account for 52% of it.
- **The list needs a pharmacist's eye.** Simvastatin 20mg Invion was empty on 44.9% of its days, yet the pharmacy sells the same medicine from four other makers. An empty shelf is not always a lost sale.
- **One fifth of the stock is slow.** On 31 December 2025, 241 products had no sale in 180 days or more than 180 days of stock. They hold about Rp79 million, 20% of the stock valued at selling price.
- **Some stock records look wrong.** 18 products were bought again in the last 60 days although the system showed more than a year of stock. For Ketoconazole 2% cr 15gr novell it shows 818 tubes against 82 sold in 180 days. Count these on the shelf before acting on the list.
- **Less popular products are restocked too late more often.** 15.7% of deliveries for the least-sold quarter of products arrived to an empty shelf, against 2.1% for the most-sold quarter.
- **Fewer invoices, larger ones.** Revenue per open day fell 10.3% in 2024, with 16.0% fewer invoices, and rose 4.9% in 2025, when revenue per invoice grew 6.4% and invoices fell 1.4%.

- **Average sales are a poor guide for reordering.** With a 3-day delivery, ordering on the average covered demand in 77.7% of periods from July to December 2025. The reorder point used here covered 96.5%, and needs about 10 days of average sales in stock.

## Key findings: Shopee store
- **13.6% of orders are cancelled** (2,830 of 20,848). The largest group, 39%, wanted to change the items, address or voucher.
- **Failed delivery is a cash-on-delivery problem outside Java.** 159 of 3,215 such orders failed (4.9%), against 92 of 8,323 in Java (1.1%): a gap of 3.8 points, 95% interval 3.1 to 4.6. Prepaid orders almost never fail (4 of 9,310).
- The gap remains after accounting for weight and year: odds 4.5 times higher, 95% interval 3.45 to 5.86.

## Products that ran out most

| Priority | Product | Days empty | Share of days | Revenue at risk |
|---|---|---|---|---|
| 1 | L Salep A (last sold 3 April 2025) | 337 | 40.9% | Rp14.7 million |
| 2 | Ventolin Nebules 2,5mg | 261 | 23.9% | Rp6.8 million |
| 3 | L Salep B | 141 | 20.2% | Rp6.5 million |
| 4 | SGM Eksplor gain optigrow 400gr | 103 | 11.1% | Rp4.7 million |
| 5 | Mom Uung 30s | 237 | 21.7% | Rp4.6 million |

This table looks back over three years. For what to order now, use the reorder list in the dashboard or `results/reorder_points.csv`.

## How to read the dashboard
The dashboard looks like a pharmacy's medicine cabinet. Use the buttons on the left to move between topics, **ID** or **EN** to change the language, and the **Lights** switch for the dark theme.
- **Overview:** four key figures and **What to do first**, with a button to each list.
- **Empty shelves:** one shelf per product. Green boxes mean it was in stock, an orange gap means it was empty at closing time. Point at a gap to see its dates. Sort, filter by category, or select a dot in the chart to find its shelf.
- **Reorder:** in **Try a product**, choose a product, how long delivery takes (1 to 14 days) and how often demand must be covered. Turn the knobs, or use − and +. The lamp turns orange when it is time to reorder. **Reorder list** can be sorted, searched and downloaded.
- **Slow stock:** **Count by hand** shows the 18 products whose records may be wrong.
- **Sales:** compare the three years by revenue, receipts or average receipt, and see the busiest hours.
- **Online store:** colour the map by failed cash on delivery, cancelled orders or number of orders. In the list, the dot is the share and the line its 95% interval. Provinces with fewer than 50 orders are grey.
- **Data and method:** definitions, checks, limits and CSV downloads.

## How it is measured
- A day counts as empty when the closing stock, added over both storage locations, is zero or less. Only days between a product's first and last sale count.
- Revenue at risk = empty days x average revenue on the other days. It is a rough upper guide for ordering the list, not an estimate of lost sales.
- Slow stock compares the closing stock on 31 December 2025 with units sold since 5 July 2025. Products that first appeared after that date are left out of the slow group.
- Stock value uses the average selling price per stock unit over the product's last year of sales, because purchase prices are not in the data.
- A delivery "arrived to an empty shelf" when the previous recorded closing stock was zero or less. This covers 1,015 products sold on at least 100 days and bought at least 5 times.

- The reorder point is the amount that covered demand during the delivery time in 95% of periods over the last year. Days that closed empty are left out, because unmet demand was not recorded.
- The rule was set on data up to June 2025 and checked on July to December 2025, for 962 products with enough data.
- Failed delivery is the share of all orders in the group that Shopee cancelled as failed. Intervals are Wilson intervals.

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
| `sql/08_shopee_load.sql`, `sql/09_shopee_cancellations.sql` | Shopee orders: load, reasons, failed deliveries |
| `analysis/reorder_points.R` | Reorder points and their test |
| `analysis/export_results.R` | Tables for the dashboard, intervals for the Shopee case |
| `results/` | Result tables as CSV, ready for Excel or Power BI |
| `index.html`, `assets/` | Dashboard |

## Run it locally
To see the dashboard only, run `python -m http.server 8000` in the repository root and open http://localhost:8000.

To repeat the analysis you need MySQL 8 or MariaDB 10.2 or newer with `local_infile` enabled, and R (no packages).

1. Download version 3 of the [IRPD dataset](https://data.mendeley.com/datasets/w6zjtdjk9m/3) and extract it to `data/irpd/`, so that `data/irpd/processed_dataset/sales_processed.csv` exists.
2. Download the [Shopee dataset](https://www.kaggle.com/datasets/bakitacos/indonesia-e-commerce-sales-and-shipping-20232025) and put `all_months_clean.csv` in `data/shopee/`.
3. From the repository root, run each file in order:

```
mysql --local-infile=1 -u root -e "source sql/01_schema.sql"
mysql --local-infile=1 -u root -e "source sql/02_load.sql"
mysql --local-infile=1 -u root -t -e "source sql/03_quality_checks.sql"
mysql --local-infile=1 -u root -t -e "source sql/04_stockouts.sql"
mysql --local-infile=1 -u root -t -e "source sql/05_monthly_kpis.sql"
mysql --local-infile=1 -u root -t -e "source sql/06_slow_stock.sql"
mysql --local-infile=1 -u root -t -e "source sql/07_purchase_intervals.sql"
mysql --local-infile=1 -u root -e "source sql/08_shopee_load.sql"
mysql --local-infile=1 -u root -t -e "source sql/09_shopee_cancellations.sql"
Rscript analysis/reorder_points.R
Rscript analysis/export_results.R
```

The R scripts call the `mysql` client. If it is not on the PATH, set the `MYSQL` environment variable to its full path.

## Data quality
- Before + in - out equals the recorded balance in all 775,560 stock rows.
- 623,655 of 627,383 invoice and product pairs in sales also appear in stock, 98.9% with the same quantity.
- Recorded expiry dates are not reliable: 9,572 sales lines are dated after the product's expiry, because staff often leave old values unchanged. They are not used here.

## Limitations
- One pharmacy and one online store, so the results do not describe others.
- The Shopee data have no customer IDs, so it is unknown whether a cancelled order was placed again. Cancelled orders have a value of zero, so lost revenue is unknown.
- The Java comparison is observational: distance, couriers and buyers differ at the same time.
- No purchase prices, so profit cannot be calculated.
- No order dates, so the days between purchases do not show how long a supplier takes to deliver.
- 50 products with stock but no recorded sale are left out of the slow-stock figures.
- Substitutes, seasons and made-to-order products are not taken into account.

## Data source
Nugroho, D. P., Sudargo, E. R., Liong, E. C. E., and Sutoyo, R. (2026). *IRPD: Indonesian Retail Pharmacy Sales and Stock Transaction Dataset (2023–2025)*, version 3. Mendeley Data. https://doi.org/10.17632/w6zjtdjk9m.3. Licence: CC BY 4.0. The source files are not included in this repository.

Bakitacos. *Indonesia E-Commerce Sales & Shipping 2023–2025*. Kaggle. Licence: CC BY-SA 4.0; the `results/shopee_*.csv` tables are derived from it and carry the same licence.

Province boundaries: Deny Herianto, [*Indonesia GeoJSON & TopoJSON maps (38 provinces)*](https://github.com/denyherianto/indonesia-geojson-topojson-maps-with-38-provinces), CC BY 4.0, simplified and merged to the 34 provinces in the order data. They are for display, not official boundaries.

The dashboard uses Chart.js 4.4.1 and the Barlow, Courier Prime and DSEG7 fonts (licences in `assets/`). The wood, metal and paper textures were generated for this project.
