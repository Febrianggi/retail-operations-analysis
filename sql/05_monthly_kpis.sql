USE pharmacy;
-- Months differ in open days, so compare revenue per open day, not the monthly total.
WITH m AS (
  SELECT DATE_FORMAT(sale_date, '%Y-%m') AS month, COUNT(DISTINCT sale_date) AS open_days,
         COUNT(DISTINCT invoice_no) AS invoices, SUM(line_total) AS revenue
  FROM sales GROUP BY DATE_FORMAT(sale_date, '%Y-%m')
)
SELECT month, open_days, revenue, ROUND(revenue / open_days) AS revenue_per_day,
       ROUND(invoices / open_days, 1) AS invoices_per_day, ROUND(revenue / invoices) AS revenue_per_invoice,
       ROUND(100 * (revenue / open_days / LAG(revenue / open_days, 12) OVER (ORDER BY month) - 1), 1) AS pct_vs_last_year
FROM m ORDER BY month;

-- Did revenue move because of the number of invoices or their size?
WITH y AS (
  SELECT YEAR(sale_date) AS yr, COUNT(DISTINCT sale_date) AS open_days,
         COUNT(DISTINCT invoice_no) AS invoices, SUM(line_total) AS revenue
  FROM sales GROUP BY YEAR(sale_date)
)
SELECT yr, open_days, revenue, ROUND(invoices / open_days, 1) AS invoices_per_day, ROUND(revenue / invoices) AS revenue_per_invoice,
       ROUND(100 * (revenue / open_days / LAG(revenue / open_days) OVER (ORDER BY yr) - 1), 1) AS pct_revenue_per_day,
       ROUND(100 * (invoices / open_days / LAG(invoices / open_days) OVER (ORDER BY yr) - 1), 1) AS pct_invoices_per_day,
       ROUND(100 * (revenue / invoices / LAG(revenue / invoices) OVER (ORDER BY yr) - 1), 1) AS pct_revenue_per_invoice
FROM y ORDER BY yr;
