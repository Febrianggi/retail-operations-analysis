# Obat Mana yang Harus Dipesan Ulang Lebih Dulu?

Analisis SQL atas tiga tahun penjualan dan pergerakan stok satu apotek di Jawa Tengah (2 Januari 2023 sampai 31 Desember 2025). English: [README.md](README.md).

## Temuan utama
- **Kekosongan stok terpusat di sebagian produk.** Dari 1.020 produk yang terjual pada sedikitnya 100 hari, rata-rata 2,86% harinya kosong, tetapi 179 produk kosong lebih dari 5% hari.
- **Lima puluh produk menanggung separuh risikonya.** Hari kosong dikali omzet harian biasa mencapai sekitar Rp221 juta, atau 1,8% dari omzet produk. Lima puluh produk teratas menyumbang 52%.
- **Daftar ini tetap perlu dinilai apoteker.** Simvastatin 20mg Invion kosong 44,9% hari, tetapi apotek menjual obat yang sama dari empat produsen lain. Stok kosong tidak selalu berarti penjualan hilang.
- **Seperlima stok lambat terjual.** Pada 31 Desember 2025, 241 produk tidak terjual selama 180 hari atau stoknya cukup untuk lebih dari 180 hari. Nilainya sekitar Rp79 juta, 20% dari stok menurut harga jual.
- **Sebagian catatan stok tampak keliru.** 18 produk dibeli lagi dalam 60 hari terakhir padahal sistem menunjukkan stok untuk lebih dari setahun. Untuk Ketoconazole 2% cr 15gr novell tercatat 818 tube, sedangkan yang terjual dalam 180 hari hanya 82. Hitung dulu fisiknya di rak sebelum memakai daftar ini.
- **Produk yang jarang laku lebih sering terlambat diisi.** Untuk seperempat produk yang paling jarang terjual, 15,7% kiriman datang saat stok sudah kosong, dibanding 2,1% untuk seperempat yang paling sering terjual.
- **Faktur lebih sedikit, nilainya lebih besar.** Omzet per hari buka turun 10,3% pada 2024 dengan 16,0% lebih sedikit faktur, lalu naik 4,9% pada 2025 ketika nilai per faktur naik 6,4% dan jumlah faktur turun 1,4%.

## Produk yang perlu diisi dulu

| Prioritas | Produk | Hari kosong | Porsi hari | Omzet berisiko |
|---|---|---|---|---|
| 1 | L Salep A | 337 | 40,9% | Rp14,7 juta |
| 2 | Ventolin Nebules 2,5mg | 261 | 23,9% | Rp6,8 juta |
| 3 | L Salep B | 141 | 20,2% | Rp6,5 juta |
| 4 | SGM Eksplor gain optigrow 400gr | 103 | 11,1% | Rp4,7 juta |
| 5 | Mom Uung 30s | 237 | 21,7% | Rp4,6 juta |

## Cara mengukurnya
- Satu hari dihitung kosong kalau stok penutupan, dijumlahkan dari kedua lokasi penyimpanan, nol atau kurang. Yang dihitung hanya hari antara penjualan pertama dan terakhir produk itu.
- Omzet berisiko = hari kosong x rata-rata omzet pada hari lainnya. Ini batas atas kasar untuk mengurutkan daftar, bukan taksiran penjualan yang hilang.
- Stok lambat membandingkan stok penutupan 31 Desember 2025 dengan jumlah terjual sejak 5 Juli 2025. Produk yang baru muncul setelah tanggal itu tidak dimasukkan ke kelompok lambat.
- Nilai stok memakai rata-rata harga jual per satuan stok selama setahun terakhir penjualan produk itu, karena harga beli tidak tersedia.
- Kiriman disebut datang saat stok kosong kalau stok penutupan terakhir sebelumnya nol atau kurang. Ini mencakup 1.015 produk yang terjual pada sedikitnya 100 hari dan dibeli sedikitnya 5 kali.

## Berkas
| Berkas | Fungsi |
|---|---|
| `sql/01_schema.sql` | Membuat database `pharmacy` dan tabelnya |
| `sql/02_load.sql` | Memuat file CSV |
| `sql/03_quality_checks.sql` | Jumlah baris, hitungan stok, kecocokan penjualan dan stok |
| `sql/04_stockouts.sql` | Hari kosong dan daftar prioritas |
| `sql/05_monthly_kpis.sql` | Omzet, faktur, dan nilai per faktur tiap bulan dan tahun |
| `sql/06_slow_stock.sql` | Stok lambat terjual dan catatan yang perlu dihitung ulang |
| `sql/07_purchase_intervals.sql` | Jarak antar-pembelian dan kiriman saat stok kosong |

## Menjalankan di komputer sendiri
Perlu MySQL 8 atau MariaDB 10.2 ke atas, dengan `local_infile` aktif.

1. Unduh [dataset IRPD](https://data.mendeley.com/datasets/w6zjtdjk9m/3) versi 3 dan ekstrak ke `data/irpd/`, sehingga ada `data/irpd/processed_dataset/sales_processed.csv`.
2. Dari folder utama repositori, jalankan berurutan:

```
mysql --local-infile=1 -u root -e "source sql/01_schema.sql"
mysql --local-infile=1 -u root -e "source sql/02_load.sql"
mysql --local-infile=1 -u root -t -e "source sql/03_quality_checks.sql"
mysql --local-infile=1 -u root -t -e "source sql/04_stockouts.sql"
mysql --local-infile=1 -u root -t -e "source sql/05_monthly_kpis.sql"
mysql --local-infile=1 -u root -t -e "source sql/06_slow_stock.sql"
mysql --local-infile=1 -u root -t -e "source sql/07_purchase_intervals.sql"
```

## Kualitas data
- Stok awal + masuk - keluar sama dengan sisa stok di seluruh 775.560 baris stok.
- 623.655 dari 627.383 pasangan faktur dan produk di penjualan juga ada di stok, 98,9% dengan jumlah yang sama.
- Tanggal kedaluwarsa yang tercatat tidak bisa diandalkan: 9.572 baris penjualan terjadi setelah tanggal kedaluwarsa, karena nilai lama sering tidak diperbarui. Kolom itu tidak dipakai di sini.

## Keterbatasan
- Hanya satu apotek, jadi hasilnya tidak mewakili apotek lain.
- Tidak ada harga beli, jadi laba tidak bisa dihitung.
- Tidak ada tanggal pemesanan, jadi jarak antar-pembelian tidak menunjukkan lama pengiriman pemasok.
- 50 produk yang punya stok tetapi tidak pernah tercatat terjual tidak masuk angka stok lambat.
- Obat pengganti, musim, dan produk racikan belum diperhitungkan.

## Sumber data
Nugroho, D. P., Sudargo, E. R., Liong, E. C. E., dan Sutoyo, R. (2026). *IRPD: Indonesian Retail Pharmacy Sales and Stock Transaction Dataset (2023–2025)*, versi 3. Mendeley Data. https://doi.org/10.17632/w6zjtdjk9m.3. Lisensi: CC BY 4.0. File datanya tidak disertakan di repositori ini.
