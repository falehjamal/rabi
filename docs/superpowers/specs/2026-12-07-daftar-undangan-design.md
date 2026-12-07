# Daftar undangan pernikahan

Faleh dan Merdika memakai satu daftar untuk mengelola tamu pernikahan. Keduanya dapat menambah, melihat, mengubah, dan menghapus undangan di kategori mana pun. Kategori membantu memfilter daftar.

## Pendekatan

- Daftar bersama sesuai akses yang dipilih. Pembatasan per kategori akan membatasi siapa yang bisa mengelola undangan.
- Log penghapusan di aplikasi dipilih agar kedua akun bisa melihat siapa yang menghapus undangan dan kapan. Arsip undangan lebih sesuai untuk kebutuhan pemulihan dan menyimpan data tamu lebih banyak.

## Alur aplikasi

- Halaman Welcome diganti dengan alur masuk. Pengunjung diarahkan ke halaman login, lalu ke daftar undangan setelah berhasil masuk. Pengguna dapat keluar dari sesi. Daftar, detail, form, dan riwayat memerlukan login.
- Seeder membuat akun `faleh` dan `merdika`. Kata sandi awal diambil dari konfigurasi lingkungan dan disimpan dalam bentuk hash. Seeder dapat dijalankan ulang dengan tetap mempertahankan kata sandi akun yang sudah dibuat.
- Daftar menampilkan filter **Semua**, **Faleh**, dan **Merdika**. Tiap entri memuat nama yang bisa diklik, nomor HP berukuran kecil di bawahnya jika diisi, dan badge kategori. Alamat ditampilkan di halaman detail. Form tambah dan ubah mewajibkan nama serta kategori. Nomor HP dan alamat opsional.
- Detail menyediakan aksi **Ubah** dan **Hapus**. Penghapusan meminta konfirmasi. Penghapusan dan pencatatan log dilakukan dalam satu transaksi basis data agar riwayat konsisten dengan daftar. Halaman **Riwayat hapus** dapat dibuka oleh kedua akun dan menampilkan nama undangan, kategori, akun yang menghapus, dan waktu penghapusan, dengan entri terbaru di atas.
- Gunakan Laravel for Go dan frontend Inertia yang terpasang. Tampilan mengikuti aturan flat dan mobile-first. Tambahkan migrasi maju agar pengguna yang sudah ada tetap tersimpan.

## Cek hasil

Pastikan kedua akun bisa masuk, saling mengelola undangan, dan memfilter kedua kategori. Periksa bahwa undangan bisa disimpan tanpa nomor HP dan alamat, alamat muncul di detail, serta undangan yang sudah dihapus hilang dari daftar dan tercatat satu kali dengan akun pelaku yang benar.
