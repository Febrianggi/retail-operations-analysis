-- Second case: orders from one Shopee store. A separate database, because the two businesses share no key.
-- Run from the repository root.
CREATE DATABASE IF NOT EXISTS shopee CHARACTER SET utf8mb4;
USE shopee;
DROP TABLE IF EXISTS orders;
CREATE TABLE orders (
  order_id VARCHAR(20) PRIMARY KEY, month DATE NULL, qty INT, weight_gr INT, categories VARCHAR(300),
  status VARCHAR(120), reason VARCHAR(200), shipping VARCHAR(80), payment VARCHAR(60),
  city VARCHAR(80), province VARCHAR(60), paid INT, est_shipping INT, source_file VARCHAR(40),
  is_cancelled TINYINT, is_cod TINYINT, on_java TINYINT, reason_group VARCHAR(30)
);
LOAD DATA LOCAL INFILE 'data/shopee/all_months_clean.csv' INTO TABLE orders
CHARACTER SET utf8mb4
FIELDS TERMINATED BY ';' OPTIONALLY ENCLOSED BY '"' ESCAPED BY ''
LINES TERMINATED BY '\r\n' IGNORE 1 LINES
(order_id, qty, weight_gr, @skip, @skip, categories, @skip, status, reason, shipping, payment,
 city, province, @skip, @skip, paid, est_shipping, @skip, source_file)
SET month = STR_TO_DATE(CONCAT('1 ', REPLACE(source_file, 'Sales', ' ')), '%e %M %Y.xlsx'),  -- two months have no order time
    is_cancelled = status = 'Batal',
    is_cod = payment LIKE 'COD%',
    on_java = province IN ('DKI JAKARTA', 'JAWA BARAT', 'JAWA TENGAH', 'JAWA TIMUR', 'BANTEN', 'DI YOGYAKARTA'),
    reason_group = CASE
      WHEN status <> 'Batal' THEN NULL
      WHEN reason LIKE '%Ubah Pesanan%' OR reason LIKE '%mengubah%' OR reason LIKE '%change delivery address%' THEN 'changing the order'
      WHEN reason LIKE '%belum dibayar%' OR reason LIKE '%pembayaran sulit%' THEN 'not paid'
      WHEN reason LIKE '%Pengiriman gagal%' OR reason LIKE '%hilang%' THEN 'delivery failed or lost'
      WHEN reason LIKE '%Penjual%' AND reason NOT LIKE '%hilang%' THEN 'seller late, silent or out'
      ELSE 'changed mind or other' END;
