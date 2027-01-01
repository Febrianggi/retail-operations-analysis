# Obat Mana yang Harus Dipesan Ulang Lebih Dulu?

Analisis SQL atas tiga tahun penjualan dan pergerakan stok satu apotek di Jawa Tengah (2 Januari 2023 sampai 31 Desember 2025). English: [README.md](README.md).

## Temuan utama
- **Kekosongan stok terpusat di sebagian produk.** Dari 1.020 produk yang terjual pada sedikitnya 100 hari, rata-rata 2,86% harinya kosong, tetapi 179 produk kosong lebih dari 5% hari.
- **Lima puluh produk menanggung separuh risikonya.** Hari kosong dikali omzet harian biasa mencapai sekitar Rp221 juta, atau 1,8% dari omzet produk. Lima puluh produk teratas menyumbang 52%.
- **Daftar ini tetap perlu dinilai apoteker.** Simvastatin 20mg Invion kosong 44,9% hari, tetapi apotek menjual obat yang sama dari empat produsen lain. Stok kosong tidak selalu berarti penjualan hilang.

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

## Berkas
| Berkas | Fungsi |
|---|---|
| `sql/01_schema.sql` | Membuat database `pharmacy` dan tabelnya |
| `sql/02_load.sql` | Memuat file CSV |
| `sql/03_quality_checks.sql` | Jumlah baris, hitungan stok, kecocokan penjualan dan stok |
| `sql/04_stockouts.sql` | Hari kosong dan daftar prioritas |

## Menjalankan di komputer sendiri
Perlu MySQL 8 atau MariaDB 10.2 ke atas, dengan `local_infile` aktif.

1. Unduh [dataset IRPD](https://data.mendeley.com/datasets/w6zjtdjk9m/3) versi 3 dan ekstrak ke `data/irpd/`, sehingga ada `data/irpd/processed_dataset/sales_processed.csv`.
2. Dari folder utama repositori, jalankan berurutan:

```
mysql --local-infile=1 -u root -e "source sql/01_schema.sql"
mysql --local-infile=1 -u root -e "source sql/02_load.sql"
mysql --local-infile=1 -u root -t -e "source sql/03_quality_checks.sql"
mysql --local-infile=1 -u root -t -e "source sql/04_stockouts.sql"
```

## Kualitas data
- Stok awal + masuk - keluar sama dengan sisa stok di seluruh 775.560 baris stok.
- 623.655 dari 627.383 pasangan faktur dan produk di penjualan juga ada di stok, 98,9% dengan jumlah yang sama.
- Tanggal kedaluwarsa yang tercatat tidak bisa diandalkan: 9.572 baris penjualan terjadi setelah tanggal kedaluwarsa, karena nilai lama sering tidak diperbarui. Kolom itu tidak dipakai di sini.

## Keterbatasan
- Hanya satu apotek, jadi hasilnya tidak mewakili apotek lain.
- Tidak ada harga beli, jadi laba tidak bisa dihitung.
- Obat pengganti, musim, dan produk racikan belum diperhitungkan.

## Sumber data
Nugroho, D. P., Sudargo, E. R., Liong, E. C. E., dan Sutoyo, R. (2026). *IRPD: Indonesian Retail Pharmacy Sales and Stock Transaction Dataset (2023–2025)*, versi 3. Mendeley Data. https://doi.org/10.17632/w6zjtdjk9m.3. Lisensi: CC BY 4.0. File datanya tidak disertakan di repositori ini.
