# Reorder points per product, for assumed lead times of 1, 3 and 7 days.
# Run from the repository root after sql/04_stockouts.sql. Base R only.
source("analysis/query.R")

leads  <- c(1, 3, 7)
target <- 0.95
z      <- qnorm(target)
days   <- seq(as.Date("2023-01-02"), as.Date("2025-12-31"), by = "day")
split  <- as.Date("2025-07-01")                     # test period: July to December 2025

products <- query("SELECT product_code, product_name, category FROM stockouts WHERE days_with_sales >= 100")
keep     <- "product_code IN (SELECT product_code FROM stockouts WHERE days_with_sales >= 100)"
sold     <- query(paste("SELECT product_code, move_date, SUM(qty_out) AS units FROM stock_moves WHERE move_type = 'Penjualan' AND", keep, "GROUP BY product_code, move_date"))
balance  <- query(paste("SELECT product_code, move_date, qty FROM stock_balance WHERE", keep, "ORDER BY product_code, move_date"))
sold$day    <- match(as.Date(sold$move_date), days)
balance$day <- match(as.Date(balance$move_date), days)
sold    <- split(sold, sold$product_code)
balance <- split(balance, balance$product_code)

# Daily units sold. Days that ended empty are NA: what customers wanted that day is unknown.
daily <- function(code) {
  s <- sold[[code]]; b <- balance[[code]]
  d <- numeric(length(days)); d[s$day] <- s$units
  i <- findInterval(seq_along(days), b$day)
  qty <- c(NA, b$qty)[i + 1]
  d[seq_along(days) < min(s$day)] <- NA
  d[!is.na(qty) & qty <= 0] <- NA
  list(demand = d, stock = tail(qty, 1))
}
window_sum <- function(d, k) if (k == 1) d else { s <- stats::filter(d, rep(1, k), sides = 1); as.numeric(s) }

# Three ways to set the reorder point from past demand d and lead time k.
rules <- list(
  average   = function(d, k) k * mean(d, na.rm = TRUE),
  normal    = function(d, k) k * mean(d, na.rm = TRUE) + z * sd(d, na.rm = TRUE) * sqrt(k),
  empirical = function(d, k) quantile(window_sum(d, k), target, na.rm = TRUE, names = FALSE, type = 1)
)

all_days <- lapply(products$product_code, daily)
in_year_before <- function(end) days < end & days >= end - 365
train <- in_year_before(split); test <- days >= split
enough <- vapply(all_days, function(x) sum(!is.na(x$demand[train])) >= 180 && sum(!is.na(x$demand[test])) >= 90 &&
                   sum(x$demand[train], na.rm = TRUE) > 0, logical(1))

# Test: how often was demand during the lead time covered by the reorder point?
score <- do.call(rbind, lapply(leads, function(k) do.call(rbind, lapply(names(rules), function(r) {
  one <- vapply(all_days[enough], function(x) {
    point  <- ceiling(rules[[r]](x$demand[train], k) - 1e-9)
    actual <- window_sum(x$demand[test], k)
    c(mean(actual <= point, na.rm = TRUE), point / mean(x$demand[train], na.rm = TRUE))
  }, numeric(2))
  data.frame(lead_days = k, rule = r, products = ncol(one), pct_covered = round(100 * mean(one[1, ]), 1),
             pct_products_90 = round(100 * mean(one[1, ] >= 0.9), 1), median_days_of_stock = round(median(one[2, ]), 1))
}))))
print(score, row.names = FALSE)

# Final reorder points from the last year, with the empirical rule.
last_year <- in_year_before(max(days) + 1)
final <- products
for (k in leads) final[[paste0("reorder_point_", k, "d")]] <- vapply(all_days, function(x) {
  d <- x$demand[last_year]
  if (sum(!is.na(d)) < 180 || sum(d[days[last_year] >= split], na.rm = TRUE) == 0) return(NA_real_)
  ceiling(rules$empirical(d, k))
}, numeric(1))
final$stock_2025_12_31 <- vapply(all_days, function(x) x$stock, numeric(1))
final$units_per_day    <- round(vapply(all_days, function(x) mean(x$demand[last_year], na.rm = TRUE), numeric(1)), 2)
final <- final[!is.na(final$reorder_point_3d), ]
final$order_now_3d <- final$stock_2025_12_31 <= final$reorder_point_3d
final <- final[order(!final$order_now_3d, -final$units_per_day), ]

save_csv(score, "reorder_rule_test")
save_csv(final, "reorder_points")

# Units sold per day in 2025 for the dashboard simulator; an empty entry is a day that closed with no stock.
demand <- vapply(all_days[match(final$product_code, products$product_code)], function(x) {
  d <- x$demand[last_year]; paste(ifelse(is.na(d), "", d), collapse = ";")
}, character(1))
save_csv(data.frame(product_name = final$product_name, units = demand), "daily_demand")
cat("\nProducts with a reorder point:", nrow(final), "\nAt or below it on 2025-12-31:\n")
print(c("1 day" = sum(final$stock_2025_12_31 <= final$reorder_point_1d), "3 days" = sum(final$order_now_3d),
        "7 days" = sum(final$stock_2025_12_31 <= final$reorder_point_7d)))
print(head(final[c("product_name", "units_per_day", "stock_2025_12_31", "reorder_point_3d")], 10), row.names = FALSE)
