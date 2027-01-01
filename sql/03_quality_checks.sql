USE pharmacy;
-- The first three must equal the row counts in the dataset README: 627389, 775560, 804027.
SELECT 'sales rows' AS check_name, COUNT(*) AS n FROM sales
UNION ALL SELECT 'stock rows', COUNT(*) FROM stock_moves
UNION ALL SELECT 'location rows', COUNT(*) FROM stock_locations
UNION ALL SELECT 'stock rows without a location',
  (SELECT COUNT(*) FROM stock_moves m LEFT JOIN stock_locations l USING (row_id) WHERE l.row_id IS NULL)
UNION ALL SELECT 'rows where before + in - out <> after', COUNT(*) FROM stock_moves WHERE qty_before + qty_in - qty_out <> qty_after
UNION ALL SELECT 'negative balances', COUNT(*) FROM stock_moves WHERE qty_after < 0
UNION ALL SELECT 'sold products with no stock record',
  (SELECT COUNT(DISTINCT s.product_code) FROM sales s LEFT JOIN stock_moves m USING (product_code) WHERE m.product_code IS NULL)
UNION ALL SELECT 'sales lines sold after the recorded expiry date', COUNT(*) FROM sales WHERE expiry_date < sale_date;

-- Do the two files agree? Compare units sold per invoice and product.
WITH a AS (SELECT invoice_no, product_code, SUM(quantity) AS q FROM sales GROUP BY invoice_no, product_code),
     b AS (SELECT document_no, product_code, SUM(qty_out) AS q FROM stock_moves WHERE move_type = 'Penjualan' GROUP BY document_no, product_code)
SELECT COUNT(*) AS invoice_products, COUNT(b.q) AS found_in_stock, ROUND(100 * SUM(a.q = b.q) / COUNT(b.q), 1) AS pct_same_quantity
FROM a LEFT JOIN b ON b.document_no = a.invoice_no AND b.product_code = a.product_code;
