USE pharmacy;
-- Closing stock per product, both locations together. Each row is valid until the day before next_date.
DROP TABLE IF EXISTS stock_balance, stockouts;
CREATE TABLE stock_balance (KEY (product_code, move_date)) AS
WITH last_move AS (            -- closing balance per product, location and day
  SELECT m.product_code, l.location, m.move_date, m.qty_after,
         ROW_NUMBER() OVER (PARTITION BY m.product_code, l.location, m.move_date ORDER BY m.move_time DESC, m.row_id DESC) AS rn
  FROM stock_moves m JOIN stock_locations l USING (row_id)
), change_by_location AS (     -- change since the location's previous closing balance
  SELECT product_code, move_date,
         qty_after - COALESCE(LAG(qty_after) OVER (PARTITION BY product_code, location ORDER BY move_date), 0) AS change_qty
  FROM last_move WHERE rn = 1
), change_by_day AS (
  SELECT product_code, move_date, SUM(change_qty) AS change_qty FROM change_by_location GROUP BY product_code, move_date
)
SELECT product_code, move_date,
       SUM(change_qty) OVER (PARTITION BY product_code ORDER BY move_date) AS qty,
       LEAD(move_date) OVER (PARTITION BY product_code ORDER BY move_date) AS next_date
FROM change_by_day;

-- One row per product: days that closed with nothing in stock, between its first and last sale.
CREATE TABLE stockouts AS
WITH sold AS (
  SELECT product_code, MAX(product_name) AS product_name, MAX(category) AS category,
         MIN(sale_date) AS first_sale, MAX(sale_date) AS last_sale,
         COUNT(DISTINCT sale_date) AS days_with_sales, SUM(line_total) AS revenue
  FROM sales GROUP BY product_code
), zero AS (
  SELECT s.product_code,
         SUM(CASE WHEN b.qty <= 0 THEN GREATEST(0, DATEDIFF(
               LEAST(COALESCE(b.next_date, s.last_sale + INTERVAL 1 DAY), s.last_sale + INTERVAL 1 DAY),
               GREATEST(b.move_date, s.first_sale))) ELSE 0 END) AS zero_days
  FROM sold s JOIN stock_balance b USING (product_code) GROUP BY s.product_code
)
SELECT s.*, DATEDIFF(s.last_sale, s.first_sale) + 1 AS days_on_sale, z.zero_days
FROM sold s JOIN zero z USING (product_code);

-- Products sold on at least 100 days.
SELECT COUNT(*) AS products, ROUND(100 * SUM(zero_days) / SUM(days_on_sale), 2) AS pct_days_empty,
       SUM(zero_days > 0.05 * days_on_sale) AS products_empty_over_5pct
FROM stockouts WHERE days_with_sales >= 100;

-- Priority: empty days x average revenue on the other days. A rough upper guide, not lost sales.
SELECT RANK() OVER (ORDER BY zero_days * revenue / (days_on_sale - zero_days) DESC) AS priority,
       product_name, category, zero_days, ROUND(100 * zero_days / days_on_sale, 1) AS pct_empty,
       ROUND(revenue / (days_on_sale - zero_days)) AS revenue_per_stocked_day,
       ROUND(zero_days * revenue / (days_on_sale - zero_days)) AS revenue_at_risk
FROM stockouts WHERE days_with_sales >= 100 ORDER BY priority LIMIT 15;
SELECT ROUND(SUM(zero_days * revenue / (days_on_sale - zero_days))) AS total_at_risk, (SELECT SUM(revenue) FROM stockouts) AS revenue_all_products
FROM stockouts WHERE days_with_sales >= 100;
