USE shopee;
-- Must be 20848 orders, 24 months and 2830 cancelled orders.
SELECT COUNT(*) AS orders, COUNT(DISTINCT month) AS months, SUM(is_cancelled) AS cancelled, ROUND(100 * AVG(is_cancelled), 1) AS pct_cancelled,
       SUM(province IS NULL OR province = '') AS no_province FROM orders;

SELECT reason_group, COUNT(*) AS cancelled, ROUND(100 * COUNT(*) / SUM(COUNT(*)) OVER (), 1) AS pct_of_cancelled,
       SUM(is_cod) AS cod, SUM(1 - is_cod) AS prepaid
FROM orders WHERE is_cancelled GROUP BY reason_group ORDER BY cancelled DESC;

-- Failed deliveries as a share of all orders in the group.
SELECT IF(is_cod, 'COD', 'prepaid') AS payment, IF(on_java, 'Java', 'outside Java') AS destination, COUNT(*) AS orders,
       SUM(reason LIKE '%Pengiriman gagal%') AS failed, ROUND(100 * AVG(COALESCE(reason LIKE '%Pengiriman gagal%', 0)), 2) AS pct_failed
FROM orders GROUP BY is_cod, on_java ORDER BY is_cod DESC, on_java DESC;

SELECT province, COUNT(*) AS cod_orders, SUM(reason LIKE '%Pengiriman gagal%') AS failed,
       ROUND(100 * AVG(COALESCE(reason LIKE '%Pengiriman gagal%', 0)), 1) AS pct_failed
FROM orders WHERE is_cod GROUP BY province HAVING COUNT(*) >= 150 ORDER BY pct_failed DESC;

SELECT YEAR(month) AS yr, COUNT(*) AS orders, ROUND(100 * AVG(is_cancelled), 1) AS pct_cancelled, ROUND(100 * AVG(is_cod), 1) AS pct_cod
FROM orders GROUP BY YEAR(month) ORDER BY yr;
