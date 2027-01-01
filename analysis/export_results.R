# Writes the tables behind the dashboard to results/. Run after all files in sql/. Base R only.
source("analysis/query.R")

# Pharmacy
save_csv(query("SELECT product_name, category, first_sale, last_sale, days_on_sale, zero_days,
  ROUND(100 * zero_days / days_on_sale, 1) AS pct_empty, ROUND(zero_days * revenue / (days_on_sale - zero_days)) AS revenue_at_risk
  FROM stockouts WHERE days_with_sales >= 100 ORDER BY zero_days * revenue / (days_on_sale - zero_days) DESC"), "stockouts")
save_csv(query("WITH top AS (SELECT * FROM stockouts WHERE days_with_sales >= 100
    ORDER BY zero_days * revenue / (days_on_sale - zero_days) DESC LIMIT 12)
  SELECT t.product_name, GREATEST(b.move_date, t.first_sale) AS empty_from,
         LEAST(COALESCE(b.next_date, t.last_sale + INTERVAL 1 DAY), t.last_sale + INTERVAL 1 DAY) AS empty_until
  FROM top t JOIN stock_balance b USING (product_code)
  WHERE b.qty <= 0 AND b.move_date <= t.last_sale AND COALESCE(b.next_date, '2026-01-01') > t.first_sale
  ORDER BY t.product_name, b.move_date"), "empty_periods")
save_csv(query("SELECT DATE_FORMAT(sale_date, '%Y-%m') AS month, COUNT(DISTINCT sale_date) AS open_days,
  COUNT(DISTINCT invoice_no) AS invoices, SUM(line_total) AS revenue FROM sales GROUP BY DATE_FORMAT(sale_date, '%Y-%m') ORDER BY month"), "pharmacy_months")
save_csv(query("SELECT product_name, qty, unit, sold_180, days_of_cover, value_at_price, last_purchase, status,
  IF(COALESCE(days_of_cover, 0) > 365 AND last_purchase >= '2025-11-02', 1, 0) AS recount
  FROM slow_stock WHERE status IN ('no sale in 180 days', 'over 180 days of stock') ORDER BY value_at_price DESC"), "slow_stock")

# Shopee store
save_csv(query("SELECT reason_group, COUNT(*) AS cancelled, SUM(is_cod) AS cod, SUM(1 - is_cod) AS prepaid
  FROM orders WHERE is_cancelled GROUP BY reason_group ORDER BY cancelled DESC", "shopee"), "shopee_reasons")
save_csv(query("SELECT DATE_FORMAT(month, '%Y-%m') AS month, COUNT(*) AS orders, SUM(is_cancelled) AS cancelled, SUM(is_cod) AS cod
  FROM orders GROUP BY month ORDER BY month", "shopee"), "shopee_months")

cod <- query("SELECT province, on_java, weight_gr, YEAR(month) AS yr, COALESCE(reason LIKE '%Pengiriman gagal%', 0) AS failed
  FROM orders WHERE is_cod", "shopee")
place <- aggregate(cbind(failed, orders = 1) ~ province + on_java, cod, sum)
place <- place[place$orders >= 150, ]
ci <- t(mapply(function(x, n) prop.test(x, n, correct = FALSE)$conf.int, place$failed, place$orders))   # Wilson interval
place$pct_failed <- round(100 * place$failed / place$orders, 2)
place$low  <- round(100 * ci[, 1], 2)
place$high <- round(100 * ci[, 2], 2)
save_csv(place[order(-place$pct_failed), ], "shopee_cod_provinces")

group <- aggregate(cbind(failed, orders = 1) ~ on_java, cod, sum)
gap <- prop.test(group$failed, group$orders, correct = FALSE)
cat("COD failed delivery, outside Java minus Java (points):", round(100 * diff(rev(group$failed / group$orders)), 2),
    " 95% interval:", round(100 * gap$conf.int, 2), "\n")
fit <- glm(failed ~ I(1 - on_java) + log(weight_gr) + factor(yr), binomial, cod)
est <- coef(summary(fit))[2, 1:2]
cat("Odds ratio outside Java, adjusted for weight and year:", round(exp(est[1] + c(0, -1.96, 1.96) * est[2]), 2), "\n")
