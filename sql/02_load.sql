-- Run from the repository root: the paths are relative to the current folder.
USE pharmacy;

LOAD DATA LOCAL INFILE 'data/irpd/processed_dataset/sales_processed.csv' INTO TABLE sales
CHARACTER SET utf8mb4
FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '"' ESCAPED BY ''
LINES TERMINATED BY '\r\n' IGNORE 1 LINES
(sale_date, @skip, @skip, @skip, @skip, sale_time, @skip, invoice_no, shift, cashier_id, product_code, product_name, category, @skip, manufacturer, @skip, @expiry, quantity, unit, @skip, unit_price, @skip, @skip, @skip, @skip, @skip, @skip, @skip, @skip, @skip, @skip, payment_type, @skip, line_total, row_id)
SET expiry_date = NULLIF(@expiry, '');

LOAD DATA LOCAL INFILE 'data/irpd/processed_dataset/stock_processed.csv' INTO TABLE stock_moves
CHARACTER SET utf8mb4
FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '"' ESCAPED BY ''
LINES TERMINATED BY '\r\n' IGNORE 1 LINES
(move_date, @skip, @skip, @skip, @skip, move_time, @skip, document_no, move_type, product_code, product_name, category, @skip, @skip, @skip, qty_before, qty_in, qty_out, qty_after, unit, row_id);

LOAD DATA LOCAL INFILE 'data/irpd/raw_dataset/stock_raw.csv' INTO TABLE stock_locations
CHARACTER SET utf8mb4
FIELDS TERMINATED BY ',' OPTIONALLY ENCLOSED BY '"' ESCAPED BY ''
LINES TERMINATED BY '\r\n' IGNORE 1 LINES
(row_id, @skip, location, @skip, @skip, @skip, @skip, @skip, @skip, @skip, @skip, @skip, @skip, @skip, @skip);
