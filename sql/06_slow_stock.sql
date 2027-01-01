USE pharmacy;
-- Stock left on 2025-12-31 against sales in the last 180 days (from 2025-07-05).
-- Some products are sold by the box but stocked by the sachet, so units sold come from the stock file.
DROP TABLE IF EXISTS slow_stock;
CREATE TABLE slow_stock AS
WITH info AS (
  SELECT product_code, MAX(product_name) AS product_name, MAX(category) AS category, MAX(unit) AS unit, MIN(move_date) AS first_move,
         MAX(CASE WHEN move_type = 'Penjualan' THEN move_date END) AS last_sale,
         SUM(CASE WHEN move_type = 'Penjualan' AND move_date >= '2025-07-05' THEN qty_out ELSE 0 END) AS sold_180,
         MAX(CASE WHEN move_type LIKE 'Pembelian%' AND qty_in > 0 THEN move_date END) AS last_purchase
  FROM stock_moves GROUP BY product_code
), units AS (                  -- units sold in the 365 days up to the product's last sale
  SELECT i.product_code, SUM(m.qty_out) AS qty FROM info i
  JOIN stock_moves m ON m.product_code = i.product_code AND m.move_type = 'Penjualan' AND m.move_date > i.last_sale - INTERVAL 365 DAY
  GROUP BY i.product_code
), revenue AS (
  SELECT i.product_code, SUM(s.line_total) AS amount FROM info i
  JOIN sales s ON s.product_code = i.product_code AND s.sale_date > i.last_sale - INTERVAL 365 DAY
  GROUP BY i.product_code
)
SELECT b.product_code, i.product_name, i.category, b.qty, i.unit, ROUND(r.amount / u.qty) AS avg_price,
       ROUND(b.qty * r.amount / u.qty) AS value_at_price, i.sold_180,
       ROUND(b.qty * 180 / NULLIF(i.sold_180, 0)) AS days_of_cover, i.last_purchase,
       CASE WHEN i.first_move >= '2025-07-05' THEN 'new product'
            WHEN i.sold_180 = 0 THEN 'no sale in 180 days'
            WHEN b.qty > i.sold_180 THEN 'over 180 days of stock'
            ELSE 'moving' END AS status
FROM stock_balance b
JOIN info i ON i.product_code = b.product_code
JOIN units u ON u.product_code = b.product_code
JOIN revenue r ON r.product_code = b.product_code
WHERE b.next_date IS NULL AND b.qty > 0;

SELECT status, COUNT(*) AS products, SUM(value_at_price) AS value_at_price,
       ROUND(100 * SUM(value_at_price) / SUM(SUM(value_at_price)) OVER (), 1) AS pct_value
FROM slow_stock GROUP BY status ORDER BY value_at_price DESC;

SELECT product_name, qty, unit, value_at_price, sold_180, days_of_cover, last_purchase, status
FROM slow_stock WHERE status IN ('no sale in 180 days', 'over 180 days of stock') ORDER BY value_at_price DESC LIMIT 15;

-- Bought again in the last 60 days although the system shows over a year of stock: count these on the shelf first.
SELECT COUNT(*) AS products, SUM(value_at_price) AS value_at_price
FROM slow_stock WHERE days_of_cover > 365 AND last_purchase >= '2025-11-02' AND status <> 'new product';
SELECT product_name, qty, unit, sold_180, days_of_cover, last_purchase
FROM slow_stock WHERE days_of_cover > 365 AND last_purchase >= '2025-11-02' AND status <> 'new product' ORDER BY value_at_price DESC LIMIT 10;
