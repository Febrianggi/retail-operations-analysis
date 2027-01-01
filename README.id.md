# Apa yang Perlu Dipesan Ulang, dan Kenapa Pesanan Online Gagal: Dua Kasus Ritel Indonesia

Analisis SQL dan R atas dua usaha yang terpisah, lengkap dengan dashboard:

1. **Apotek** di Jawa Tengah: produk apa yang sering habis dan apa yang perlu dipesan (2 Januari 2023 sampai 31 Desember 2025).
2. **Toko Shopee** perabot rumah tangga: kenapa pesanan dibatalkan (Desember 2023 sampai November 2025).

Keduanya tidak punya produk atau pelanggan yang sama, jadi datanya tidak pernah digabung. English: [README.md](README.md).

## Rekomendasi
1. **Hitung dulu 18 produk secara fisik.** Produk ini dibeli lagi pada November atau Desember 2025 padahal sistem menunjukkan stok untuk lebih dari setahun.
2. **Pesan saat stok menyentuh titik pesan ulang.** Kalau pengiriman butuh 3 hari, 232 dari 982 produk sudah di titik itu atau di bawahnya pada 31 Desember 2025.
3. **Konfirmasi pesanan COD ke luar Jawa sebelum dikirim.** Sebanyak 4,9% gagal terkirim, dibanding 1,1% di Jawa.

## Temuan utama: apotek
- **Kekosongan stok terpusat di sebagian produk.** Dari 1.020 produk yang terjual pada sedikitnya 100 hari, rata-rata 2,86% harinya kosong, tetapi 179 produk kosong lebih dari 5% hari.
- **Lima puluh produk menanggung separuh risikonya.** Hari kosong dikali omzet harian biasa mencapai sekitar Rp221 juta, atau 1,8% dari omzet produk. Lima puluh produk teratas menyumbang 52%.
- **Daftar ini tetap perlu dinilai apoteker.** Simvastatin 20mg Invion kosong 44,9% hari, tetapi apotek menjual obat yang sama dari empat produsen lain. Stok kosong tidak selalu berarti penjualan hilang.
- **Seperlima stok lambat terjual.** Pada 31 Desember 2025, 241 produk tidak terjual selama 180 hari atau stoknya cukup untuk lebih dari 180 hari. Nilainya sekitar Rp79 juta, 20% dari stok menurut harga jual.
- **Sebagian catatan stok tampak keliru.** 18 produk dibeli lagi dalam 60 hari terakhir padahal sistem menunjukkan stok untuk lebih dari setahun. Untuk Ketoconazole 2% cr 15gr novell tercatat 818 tube, sedangkan yang terjual dalam 180 hari hanya 82. Hitung dulu fisiknya di rak sebelum memakai daftar ini.
- **Produk yang jarang laku lebih sering terlambat diisi.** Untuk seperempat produk yang paling jarang terjual, 15,7% kiriman datang saat stok sudah kosong, dibanding 2,1% untuk seperempat yang paling sering terjual.
- **Faktur lebih sedikit, nilainya lebih besar.** Omzet per hari buka turun 10,3% pada 2024 dengan 16,0% lebih sedikit faktur, lalu naik 4,9% pada 2025 ketika nilai per faktur naik 6,4% dan jumlah faktur turun 1,4%.

- **Rata-rata penjualan bukan patokan yang baik untuk memesan.** Dengan pengiriman 3 hari, pemesanan berdasarkan rata-rata hanya mencukupi 77,7% periode pada Juli sampai Desember 2025. Titik pesan ulang di sini mencukupi 96,5%, dengan stok sekitar 10 hari penjualan rata-rata.

## Temuan utama: toko Shopee
- **13,6% pesanan dibatalkan** (2.830 dari 20.848). Kelompok terbesar, 39%, ingin mengubah barang, alamat, atau voucher.
- **Gagal kirim adalah masalah COD di luar Jawa.** 159 dari 3.215 pesanan seperti ini gagal (4,9%), dibanding 92 dari 8.323 di Jawa (1,1%): selisih 3,8 poin, selang 95% 3,1 sampai 4,6. Pesanan prabayar hampir tidak pernah gagal (4 dari 9.310).
- Selisihnya tetap ada setelah memperhitungkan berat dan tahun: odds 4,5 kali lebih tinggi, selang 95% 3,45 sampai 5,86.

## Produk yang paling sering habis

| Prioritas | Produk | Hari kosong | Porsi hari | Omzet berisiko |
|---|---|---|---|---|
| 1 | L Salep A (terakhir terjual 3 April 2025) | 337 | 40,9% | Rp14,7 juta |
| 2 | Ventolin Nebules 2,5mg | 261 | 23,9% | Rp6,8 juta |
| 3 | L Salep B | 141 | 20,2% | Rp6,5 juta |
| 4 | SGM Eksplor gain optigrow 400gr | 103 | 11,1% | Rp4,7 juta |
| 5 | Mom Uung 30s | 237 | 21,7% | Rp4,6 juta |

Tabel ini melihat ke belakang selama tiga tahun. Untuk pesanan saat ini, pakai daftar pesan ulang di dashboard atau `results/reorder_points.csv`.

## Cara membaca dashboard
Dashboard ini berbentuk lemari obat apotek. Pakai tombol di kiri untuk berpindah topik, **ID** atau **EN** untuk mengganti bahasa, dan sakelar **Lampu** untuk tema gelap.
- **Ringkasan:** empat angka kunci dan **Yang perlu dilakukan dulu**, dengan tombol ke tiap daftar.
- **Stok kosong:** satu rak per produk. Kotak hijau berarti ada stok, celah oranye berarti kosong saat tutup. Arahkan kursor ke celah untuk melihat tanggalnya. Urutkan, saring per kategori, atau pilih titik di grafik untuk menemukan raknya.
- **Pesan ulang:** di **Coba satu produk**, pilih produk, lama pengiriman (1 sampai 14 hari), dan seberapa sering permintaan harus tercukupi. Putar kenopnya, atau pakai − dan +. Lampunya menyala oranye kalau sudah waktunya memesan. **Daftar pesan ulang** bisa diurutkan, dicari, dan diunduh.
- **Stok lambat:** **Hitung fisik** menampilkan 18 produk yang catatannya mungkin keliru.
- **Penjualan:** bandingkan tiga tahun menurut omzet, jumlah struk, atau rata-rata nilai struk, dan lihat jam tersibuk.
- **Toko online:** warnai peta menurut COD gagal terkirim, pesanan batal, atau jumlah pesanan. Di daftarnya, titik adalah porsinya dan garis adalah selang 95%. Provinsi dengan kurang dari 50 pesanan berwarna abu-abu.
- **Data dan metode:** definisi, pemeriksaan, batasan, dan unduhan CSV.

## Cara mengukurnya
- Satu hari dihitung kosong kalau stok penutupan, dijumlahkan dari kedua lokasi penyimpanan, nol atau kurang. Yang dihitung hanya hari antara penjualan pertama dan terakhir produk itu.
- Omzet berisiko = hari kosong x rata-rata omzet pada hari lainnya. Ini batas atas kasar untuk mengurutkan daftar, bukan taksiran penjualan yang hilang.
- Stok lambat membandingkan stok penutupan 31 Desember 2025 dengan jumlah terjual sejak 5 Juli 2025. Produk yang baru muncul setelah tanggal itu tidak dimasukkan ke kelompok lambat.
- Nilai stok memakai rata-rata harga jual per satuan stok selama setahun terakhir penjualan produk itu, karena harga beli tidak tersedia.
- Kiriman disebut datang saat stok kosong kalau stok penutupan terakhir sebelumnya nol atau kurang. Ini mencakup 1.015 produk yang terjual pada sedikitnya 100 hari dan dibeli sedikitnya 5 kali.

- Titik pesan ulang adalah jumlah yang mencukupi permintaan selama masa pengiriman pada 95% periode dalam setahun terakhir. Hari yang tutup dengan stok kosong tidak dihitung, karena permintaan yang tidak terpenuhi tidak tercatat.
- Aturannya dihitung dari data sampai Juni 2025 dan diuji pada Juli sampai Desember 2025, untuk 962 produk yang datanya cukup.
- Gagal kirim adalah porsi dari semua pesanan di kelompok itu yang dibatalkan Shopee karena pengiriman gagal. Selangnya selang Wilson.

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
| `sql/08_shopee_load.sql`, `sql/09_shopee_cancellations.sql` | Pesanan Shopee: muat data, alasan, gagal kirim |
| `analysis/reorder_points.R` | Titik pesan ulang dan pengujiannya |
| `analysis/export_results.R` | Tabel untuk dashboard, selang untuk kasus Shopee |
| `results/` | Tabel hasil dalam CSV, siap dipakai di Excel atau Power BI |
| `index.html`, `assets/` | Dashboard |

## Menjalankan di komputer sendiri
Untuk melihat dashboard saja, jalankan `python -m http.server 8000` di folder utama repositori, lalu buka http://localhost:8000.

Untuk mengulang analisisnya, perlu MySQL 8 atau MariaDB 10.2 ke atas dengan `local_infile` aktif, dan R (tanpa paket tambahan).

1. Unduh [dataset IRPD](https://data.mendeley.com/datasets/w6zjtdjk9m/3) versi 3 dan ekstrak ke `data/irpd/`, sehingga ada `data/irpd/processed_dataset/sales_processed.csv`.
2. Unduh [dataset Shopee](https://www.kaggle.com/datasets/bakitacos/indonesia-e-commerce-sales-and-shipping-20232025) dan taruh `all_months_clean.csv` di `data/shopee/`.
3. Dari folder utama repositori, jalankan berurutan:

```
mysql --local-infile=1 -u root -e "source sql/01_schema.sql"
mysql --local-infile=1 -u root -e "source sql/02_load.sql"
mysql --local-infile=1 -u root -t -e "source sql/03_quality_checks.sql"
mysql --local-infile=1 -u root -t -e "source sql/04_stockouts.sql"
mysql --local-infile=1 -u root -t -e "source sql/05_monthly_kpis.sql"
mysql --local-infile=1 -u root -t -e "source sql/06_slow_stock.sql"
mysql --local-infile=1 -u root -t -e "source sql/07_purchase_intervals.sql"
mysql --local-infile=1 -u root -e "source sql/08_shopee_load.sql"
mysql --local-infile=1 -u root -t -e "source sql/09_shopee_cancellations.sql"
Rscript analysis/reorder_points.R
Rscript analysis/export_results.R
```

Skrip R memanggil klien `mysql`. Kalau tidak ada di PATH, isi variabel lingkungan `MYSQL` dengan path lengkapnya.

## Kualitas data
- Stok awal + masuk - keluar sama dengan sisa stok di seluruh 775.560 baris stok.
- 623.655 dari 627.383 pasangan faktur dan produk di penjualan juga ada di stok, 98,9% dengan jumlah yang sama.
- Tanggal kedaluwarsa yang tercatat tidak bisa diandalkan: 9.572 baris penjualan terjadi setelah tanggal kedaluwarsa, karena nilai lama sering tidak diperbarui. Kolom itu tidak dipakai di sini.

## Keterbatasan
- Hanya satu apotek dan satu toko online, jadi hasilnya tidak mewakili yang lain.
- Data Shopee tidak punya ID pelanggan, jadi tidak diketahui apakah pesanan yang batal dibuat ulang. Nilai pesanan yang batal tercatat nol, jadi omzet yang hilang tidak diketahui.
- Perbandingan Jawa bersifat observasional: jarak, kurir, dan pembelinya berbeda sekaligus.
- Tidak ada harga beli, jadi laba tidak bisa dihitung.
- Tidak ada tanggal pemesanan, jadi jarak antar-pembelian tidak menunjukkan lama pengiriman pemasok.
- 50 produk yang punya stok tetapi tidak pernah tercatat terjual tidak masuk angka stok lambat.
- Obat pengganti, musim, dan produk racikan belum diperhitungkan.

## Sumber data
Nugroho, D. P., Sudargo, E. R., Liong, E. C. E., dan Sutoyo, R. (2026). *IRPD: Indonesian Retail Pharmacy Sales and Stock Transaction Dataset (2023–2025)*, versi 3. Mendeley Data. https://doi.org/10.17632/w6zjtdjk9m.3. Lisensi: CC BY 4.0. File sumbernya tidak disertakan di repositori ini.

Bakitacos. *Indonesia E-Commerce Sales & Shipping 2023–2025*. Kaggle. Lisensi: CC BY-SA 4.0; tabel `results/shopee_*.csv` diturunkan dari data ini dan memakai lisensi yang sama.

Batas provinsi: Deny Herianto, [*Indonesia GeoJSON & TopoJSON maps (38 provinces)*](https://github.com/denyherianto/indonesia-geojson-topojson-maps-with-38-provinces), CC BY 4.0, disederhanakan dan digabung menjadi 34 provinsi sesuai data pesanan. Ini untuk tampilan, bukan batas resmi.

Dashboard memakai Chart.js 4.4.1 serta font Barlow, Courier Prime, dan DSEG7 (lisensi di `assets/`). Tekstur kayu, logam, dan kertasnya dibuat khusus untuk proyek ini.
