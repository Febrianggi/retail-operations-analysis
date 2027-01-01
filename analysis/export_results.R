# Writes the tables behind the dashboard to results/. Run after all files in sql/. Base R only.
source("analysis/query.R")

# Pharmacy. Empty periods are written as first day + number of days, counted from 2023-01-02 (day 0).
base <- query("SELECT product_code, product_name, category, first_sale, last_sale, days_on_sale, zero_days,
  ROUND(100 * zero_days / days_on_sale, 1) AS pct_empty, ROUND(revenue / (days_on_sale - zero_days)) AS revenue_per_stocked_day,
  ROUND(zero_days * revenue / (days_on_sale - zero_days)) AS revenue_at_risk
  FROM stockouts WHERE days_with_sales >= 100 ORDER BY zero_days * revenue / (days_on_sale - zero_days) DESC, product_code")
empty <- query("SELECT product_code, DATEDIFF(GREATEST(b.move_date, t.first_sale), '2023-01-02') AS start,
    DATEDIFF(LEAST(COALESCE(b.next_date, t.last_sale + INTERVAL 1 DAY), t.last_sale + INTERVAL 1 DAY), '2023-01-02') AS stop
  FROM stockouts t JOIN stock_balance b USING (product_code)
  WHERE t.days_with_sales >= 100 AND b.qty <= 0 AND b.move_date <= t.last_sale AND COALESCE(b.next_date, '2026-01-01') > t.first_sale
  ORDER BY product_code, b.move_date")
periods <- tapply(seq_len(nrow(empty)), empty$product_code, function(i) paste0(empty$start[i], "+", empty$stop[i] - empty$start[i], collapse = ";"))
base$empty_periods <- periods[base$product_code]
stopifnot(sum(empty$stop - empty$start) == sum(base$zero_days))
save_csv(base[names(base) != "product_code"], "stockouts")

# Share of product-days that closed empty, by month
origin <- as.Date("2023-01-02"); days <- seq(origin, as.Date("2025-12-31"), by = "day")
count <- function(from, to) cumsum(tabulate(from + 1, length(days) + 1) - tabulate(to + 1, length(days) + 1))[seq_along(days)]
on_sale  <- count(as.integer(as.Date(base$first_sale) - origin), as.integer(as.Date(base$last_sale) - origin) + 1L)
is_empty <- count(empty$start, empty$stop)
by_month <- aggregate(cbind(product_days = on_sale, empty_days = is_empty), list(month = format(days, "%Y-%m")), sum)
by_month$pct_empty <- round(100 * by_month$empty_days / by_month$product_days, 2)
save_csv(by_month, "empty_share")

save_csv(query("SELECT WEEKDAY(sale_date) + 1 AS weekday, HOUR(sale_time) AS hour, COUNT(DISTINCT invoice_no) AS receipts, SUM(line_total) AS revenue
  FROM sales GROUP BY WEEKDAY(sale_date), HOUR(sale_time) ORDER BY weekday, hour"), "pharmacy_hours")
save_csv(query("SELECT WEEKDAY(sale_date) + 1 AS weekday, COUNT(DISTINCT sale_date) AS open_days FROM sales GROUP BY WEEKDAY(sale_date) ORDER BY weekday"), "pharmacy_weekdays")
save_csv(query("SELECT YEAR(sale_date) AS year, category, SUM(line_total) AS revenue FROM sales GROUP BY YEAR(sale_date), category ORDER BY year, revenue DESC"), "pharmacy_categories")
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
place <- query("SELECT province, MAX(on_java) AS on_java, COUNT(*) AS orders, SUM(is_cancelled) AS cancelled, SUM(is_cod) AS cod_orders,
  SUM(is_cod AND COALESCE(reason LIKE '%Pengiriman gagal%', 0)) AS cod_failed FROM orders GROUP BY province ORDER BY orders DESC", "shopee")
ci <- t(mapply(function(x, n) if (n > 0) suppressWarnings(prop.test(x, n, correct = FALSE)$conf.int) else c(NA, NA), place$cod_failed, place$cod_orders))   # Wilson interval
place$pct_cancelled  <- round(100 * place$cancelled / place$orders, 2)
place$pct_cod_failed <- ifelse(place$cod_orders > 0, round(100 * place$cod_failed / place$cod_orders, 2), NA)
place$low  <- round(100 * ci[, 1], 2)
place$high <- round(100 * ci[, 2], 2)
save_csv(place, "shopee_provinces")

group <- aggregate(cbind(failed, orders = 1) ~ on_java, cod, sum)
gap <- prop.test(group$failed, group$orders, correct = FALSE)
cat("COD failed delivery, outside Java minus Java (points):", round(100 * diff(rev(group$failed / group$orders)), 2),
    " 95% interval:", round(100 * gap$conf.int, 2), "\n")
fit <- glm(failed ~ I(1 - on_java) + log(weight_gr) + factor(yr), binomial, cod)
est <- coef(summary(fit))[2, 1:2]
cat("Odds ratio outside Java, adjusted for weight and year:", round(exp(est[1] + c(0, -1.96, 1.96) * est[2]), 2), "\n")
