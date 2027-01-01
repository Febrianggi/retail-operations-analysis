USE pharmacy;
-- One row per product: how often it is bought, and how often the shelf was already empty when stock arrived.
-- The gap between purchases is not the supplier's lead time: order dates are not in the data.
DROP TABLE IF EXISTS purchase_intervals;
CREATE TABLE purchase_intervals AS
WITH days AS (
  SELECT product_code, move_date, SUM(qty_in) AS qty
  FROM stock_moves WHERE move_type LIKE 'Pembelian%' AND qty_in > 0 GROUP BY product_code, move_date
), gaps AS (
  SELECT d.*, DATEDIFF(move_date, LAG(move_date) OVER (PARTITION BY product_code ORDER BY move_date)) AS gap FROM days d
), ranked AS (
  SELECT product_code, gap, ROW_NUMBER() OVER (PARTITION BY product_code ORDER BY gap) AS rn,
         COUNT(*) OVER (PARTITION BY product_code) AS n
  FROM gaps WHERE gap IS NOT NULL
), med AS (
  SELECT product_code, AVG(gap) AS median_gap FROM ranked WHERE rn IN (FLOOR((n + 1) / 2), CEIL((n + 1) / 2)) GROUP BY product_code
), before_delivery AS (        -- closing stock on the day before each purchase
  SELECT d.product_code, COUNT(*) AS checked, SUM(b.qty <= 0) AS arrived_to_empty
  FROM days d JOIN stock_balance b ON b.product_code = d.product_code AND b.move_date < d.move_date AND b.next_date >= d.move_date
  GROUP BY d.product_code
), totals AS (
  SELECT product_code, COUNT(*) AS purchase_days, AVG(qty) AS avg_qty FROM days GROUP BY product_code
), sup AS (
  SELECT product_code, COUNT(DISTINCT move_type) AS suppliers FROM stock_moves
  WHERE move_type LIKE 'Pembelian%' AND qty_in > 0 GROUP BY product_code
)
SELECT t.product_code, t.purchase_days, s.suppliers, t.avg_qty, m.median_gap, b.checked, b.arrived_to_empty
FROM totals t JOIN sup s USING (product_code) LEFT JOIN med m USING (product_code) LEFT JOIN before_delivery b USING (product_code);

-- Products sold on at least 100 days and bought at least 5 times, by how often they sell.
-- Group 1 sells most often, group 4 least.
WITH p AS (
  SELECT i.*, NTILE(4) OVER (ORDER BY s.days_with_sales DESC) AS sales_group, s.zero_days, s.days_on_sale
  FROM purchase_intervals i JOIN stockouts s USING (product_code) WHERE s.days_with_sales >= 100 AND i.purchase_days >= 5
)
SELECT sales_group, COUNT(*) AS products, ROUND(AVG(median_gap), 1) AS avg_median_gap_days,
       ROUND(100 * SUM(arrived_to_empty) / SUM(checked), 1) AS pct_arrived_to_empty,
       ROUND(100 * SUM(zero_days) / SUM(days_on_sale), 2) AS pct_days_empty
FROM p GROUP BY sales_group ORDER BY sales_group;

SELECT COUNT(*) AS products, SUM(checked) AS purchases, SUM(arrived_to_empty) AS arrived_to_empty,
       ROUND(100 * SUM(arrived_to_empty) / SUM(checked), 1) AS pct
FROM purchase_intervals i JOIN stockouts s USING (product_code) WHERE s.days_with_sales >= 100 AND i.purchase_days >= 5;
