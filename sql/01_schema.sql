-- Creates the database. Running it again starts from empty tables.
CREATE DATABASE IF NOT EXISTS pharmacy CHARACTER SET utf8mb4;
USE pharmacy;
DROP TABLE IF EXISTS sales, stock_moves, stock_locations;

CREATE TABLE sales (
  row_id INT PRIMARY KEY, invoice_no VARCHAR(30) NOT NULL, sale_date DATE NOT NULL, sale_time TIME NOT NULL,
  shift VARCHAR(10), cashier_id VARCHAR(20), product_code VARCHAR(30) NOT NULL, product_name VARCHAR(200),
  category VARCHAR(30), manufacturer VARCHAR(100), expiry_date DATE NULL,
  quantity DECIMAL(10,2) NOT NULL, unit VARCHAR(20), unit_price INT NOT NULL, line_total INT NOT NULL,
  payment_type VARCHAR(20),
  KEY (product_code, sale_date), KEY (invoice_no)
);

CREATE TABLE stock_moves (
  row_id INT PRIMARY KEY, move_date DATE NOT NULL, move_time TIME NOT NULL, document_no VARCHAR(60),
  move_type VARCHAR(60) NOT NULL, product_code VARCHAR(30) NOT NULL, product_name VARCHAR(200), category VARCHAR(30),
  qty_before INT NOT NULL, qty_in INT NOT NULL, qty_out INT NOT NULL, qty_after INT NOT NULL, unit VARCHAR(20),
  KEY (product_code, move_date), KEY (document_no)
);

-- The processed stock file drops the storage location, but each balance belongs to one location.
CREATE TABLE stock_locations (row_id INT PRIMARY KEY, location VARCHAR(30) NOT NULL);
