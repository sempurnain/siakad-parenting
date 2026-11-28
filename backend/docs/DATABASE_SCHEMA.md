# DOKUMENTASI LENGKAP SKEMA GOOGLE SHEETS — SIAKAD PARENTING

SIAKAD Parenting menggunakan 1 (satu) Spreadsheet Google Sheets terpusat yang diakses melalui service account resmi Google Cloud dengan izin terbatas.

Terdapat 20 worksheet utama yang saling berelasi:

---

### 1. `Users`
Menyimpan kredensial dan peran pengguna (tersinkronisasi dengan Firebase Authentication).
- `id` (STRING, Primary Key): ID pengguna internal (misal: `USR-001`)
- `firebase_uid` (STRING, Unique): UID dari Firebase Authentication
- `email` (STRING): Alamat email terdaftar
- `name` (STRING): Nama lengkap
- `role` (ENUM): `ADMIN` | `GURU` | `WALI` | `SISWA`
- `phone` (STRING): Nomor WhatsApp aktif
- `avatar_url` (STRING, Optional): URL foto profil di Cloudinary
- `is_active` (BOOLEAN): Status keaktifan akun
- `created_at` (DATETIME): Timestamp pendaftaran
- `updated_at` (DATETIME): Timestamp pembaruan terakhir

---

### 2. `Students`
Data induk murid terdaftar.
- `id` (STRING, Primary Key): misal `STD-001`
- `nisn` (STRING, Unique): Nomor Induk Siswa Nasional (10 digit)
- `nis` (STRING): Nomor Induk Sekolah
- `name` (STRING): Nama lengkap siswa
- `gender` (ENUM): `L` (Laki-laki) | `P` (Perempuan)
- `class_id` (STRING, Foreign Key -> `Classes.id`)
- `guardian_id` (STRING, Foreign Key -> `Guardians.id`)
- `birth_date` (DATE): YYYY-MM-DD
- `birth_place` (STRING): Kota kelahiran
- `address` (STRING): Alamat domisili
- `phone` (STRING): Nomor kontak
- `status` (ENUM): `AKTIF` | `LULUS` | `MUTASI`
- `created_at` (DATETIME)

---

### 3. `Teachers`
Data dewan guru & wali kelas.
- `id` (STRING, Primary Key): misal `TCH-001`
- `user_id` (STRING, Foreign Key -> `Users.id`)
- `nip` (STRING): Nomor Induk Pegawai
- `name` (STRING): Nama dan gelar
- `gender` (ENUM): `L` | `P`
- `email` (STRING)
- `phone` (STRING)
- `subjects` (JSON STRING): Array ID atau nama mata pelajaran
- `homeroom_class_id` (STRING, Foreign Key -> `Classes.id`, Optional): Kelas yang diwalikan
- `status` (ENUM): `AKTIF` | `NONAKTIF`
- `created_at` (DATETIME)

---

### 4. `Guardians`
Data orang tua / wali murid.
- `id` (STRING, Primary Key): misal `GDN-001`
- `user_id` (STRING, Foreign Key -> `Users.id`)
- `name` (STRING): Nama lengkap wali
- `relationship` (ENUM): `Ayah` | `Ibu` | `Wali`
- `phone` (STRING): Nomor WhatsApp aktif untuk notifikasi
- `email` (STRING)
- `occupation` (STRING): Pekerjaan
- `address` (STRING): Alamat tempat tinggal
- `created_at` (DATETIME)

---

### 5. `GuardianStudents`
Relasi penghubung siswa dengan wali murid (bisa mendukung multi-anak).
- `id` (STRING, Primary Key): misal `GS-001`
- `guardian_id` (STRING, Foreign Key -> `Guardians.id`)
- `student_id` (STRING, Foreign Key -> `Students.id`)
- `is_primary_contact` (BOOLEAN): Kontak utama jika ada keadaan darurat
- `relationship_note` (STRING): Catatan relasi
- `created_at` (DATETIME)

---

### 6. `Classes`
Daftar rombongan belajar.
- `id` (STRING, Primary Key): misal `CLS-7A`
- `name` (STRING): Nama kelas (misal: "Kelas VII-A")
- `grade` (INTEGER): Tingkat jenjang (7, 8, 9)
- `homeroom_teacher_id` (STRING, Foreign Key -> `Teachers.id`)
- `academic_year_id` (STRING, Foreign Key -> `AcademicYears.id`)
- `capacity` (INTEGER): Kapasitas maksimal siswa
- `room_location` (STRING): Lokasi gedung/ruang kelas

---

### 7. `Subjects`
Mata pelajaran kurikulum.
- `id` (STRING, Primary Key): misal `SBJ-01`
- `code` (STRING): Kode mapel (misal: `MTK`, `IPA`)
- `name` (STRING): Nama mata pelajaran
- `kkm` (FLOAT): Kriteria Ketuntasan Minimal (misal: 75.0)
- `category` (STRING): Umum / Keagamaan / Peminatan
- `hours_per_week` (INTEGER): Alokasi jam tatap muka per minggu

---

### 8. `AcademicYears`
Tahun pelajaran dan semester aktif.
- `id` (STRING, Primary Key): misal `AY-2025-2026-1`
- `name` (STRING): misal `2025/2026`
- `semester` (ENUM): `Ganjil` | `Genap`
- `is_active` (BOOLEAN): Status semester berjalan
- `start_date` (DATE)
- `end_date` (DATE)

---

### 9. `Schedules`
Jadwal tatap muka pelajaran mingguan.
- `id` (STRING, Primary Key): misal `SCH-01`
- `class_id` (STRING, Foreign Key -> `Classes.id`)
- `subject_id` (STRING, Foreign Key -> `Subjects.id`)
- `teacher_id` (STRING, Foreign Key -> `Teachers.id`)
- `day` (ENUM): `Senin` | `Selasa` | `Rabu` | `Kamis` | `Jumat` | `Sabtu`
- `start_time` (TIME): HH:MM
- `end_time` (TIME): HH:MM
- `room` (STRING): Ruang kelas / laboratorium

---

### 10. `Attendance`
Rekap presensi harian per siswa.
- `id` (STRING, Primary Key): misal `ATT-001`
- `student_id` (STRING, Foreign Key -> `Students.id`)
- `class_id` (STRING, Foreign Key -> `Classes.id`)
- `date` (DATE): YYYY-MM-DD
- `status` (ENUM): `HADIR` | `SAKIT` | `IZIN` | `ALPA`
- `check_in_time` (STRING): Jam pencatatan kehadiran
- `notes` (STRING): Alasan izin/keterangan sakit
- `recorded_by_teacher_id` (STRING, Foreign Key -> `Teachers.id`)
- `created_at` (DATETIME)

---

### 11. `Assignments`
Penugasan kelas dan bahan ajar.
- `id` (STRING, Primary Key): misal `ASG-01`
- `class_id` (STRING, Foreign Key -> `Classes.id`)
- `subject_id` (STRING, Foreign Key -> `Subjects.id`)
- `teacher_id` (STRING, Foreign Key -> `Teachers.id`)
- `title` (STRING): Judul tugas
- `description` (STRING): Petunjuk pengerjaan
- `due_date` (DATETIME): Batas waktu pengumpulan
- `max_score` (INTEGER): Bobot maksimal (misal: 100)
- `attachment_url` (STRING, Optional): Link materi di Cloudinary / Google Drive
- `created_at` (DATETIME)

---

### 12. `AssignmentSubmissions`
Pengumpulan berkas tugas oleh siswa.
- `id` (STRING, Primary Key): misal `SUB-01`
- `assignment_id` (STRING, Foreign Key -> `Assignments.id`)
- `student_id` (STRING, Foreign Key -> `Students.id`)
- `submitted_at` (DATETIME)
- `file_url` (STRING): Berkas jawaban siswa
- `notes` (STRING)
- `score` (FLOAT, Optional): Nilai yang diberikan guru
- `feedback` (STRING, Optional): Ulasan guru
- `graded_at` (DATETIME, Optional)

---

### 13. `Grades`
Rekapitulasi nilai rapor semester.
- `id` (STRING, Primary Key): misal `GRD-01`
- `student_id` (STRING, Foreign Key -> `Students.id`)
- `subject_id` (STRING, Foreign Key -> `Subjects.id`)
- `academic_year_id` (STRING, Foreign Key -> `AcademicYears.id`)
- `tugas1` (FLOAT)
- `tugas2` (FLOAT)
- `uts` (FLOAT)
- `uas` (FLOAT)
- `final_score` (FLOAT): Nilai akhir terhitung otomatis
- `letter_grade` (ENUM): `A` | `B` | `C` | `D`
- `attitude_grade` (STRING): Catatan sikap siswa
- `teacher_notes` (STRING): Deskripsi capaian kompetensi

---

### 14. `Announcements`
Pemberitahuan resmi dan surat edaran sekolah.
- `id` (STRING, Primary Key): misal `ANN-01`
- `title` (STRING): Judul pengumuman
- `content` (STRING): Isi lengkap surat edaran
- `category` (ENUM): `Akademik` | `Administrasi` | `Kegiatan` | `Darurat`
- `target_role` (ENUM): `SEMUA` | `WALI` | `GURU` | `SISWA`
- `author_id` (STRING, Foreign Key -> `Users.id`)
- `is_important` (BOOLEAN): Tanda bintang urgensi
- `published_at` (DATETIME)

---

### 15. `SchoolEvents`
Kalender agenda kegiatan sekolah.
- `id` (STRING, Primary Key): misal `EVT-01`
- `title` (STRING): Nama agenda kegiatan
- `start_date` (DATE)
- `end_date` (DATE)
- `event_type` (STRING): Libur / Ujian / Rapat Wali / Ekstrakurikuler
- `description` (STRING)

---

### 16. `Invoices`
Data tagihan SPP dan administrasi keuangan.
- `id` (STRING, Primary Key): misal `INV-01`
- `invoice_number` (STRING, Unique): misal `SPP/2026/10/00142`
- `student_id` (STRING, Foreign Key -> `Students.id`)
- `guardian_id` (STRING, Foreign Key -> `Guardians.id`)
- `title` (STRING): misal `SPP Bulanan - Oktober 2026`
- `description` (STRING)
- `month` (STRING): Periode bulan tagihan
- `amount` (INTEGER): Nominal tagihan dalam Rupiah
- `due_date` (DATE): Tanggal jatuh tempo
- `status` (ENUM): `UNPAID` | `PENDING` | `PAID` | `EXPIRED` | `CANCELLED`
- `payment_method` (STRING, Optional): Metode bayar yang dipakai
- `payment_ref` (STRING, Optional): Nomor referensi payment gateway
- `paid_at` (DATETIME, Optional): Waktu verifikasi lunas
- `created_at` (DATE)

---

### 17. `Payments`
Jejak transaksi payment gateway resmi.
- `id` (STRING, Primary Key): misal `PAY-01`
- `invoice_id` (STRING, Foreign Key -> `Invoices.id`)
- `gateway` (ENUM): `MIDTRANS` | `XENDIT`
- `transaction_status` (STRING): `settlement`, `pending`, `expire`, dll.
- `payment_type` (STRING): `qris`, `bank_transfer`, `echannel`
- `gross_amount` (INTEGER)
- `signature_key` (STRING): SHA-512 Signature verifikasi keaslian webhook
- `settlement_time` (DATETIME)
- `raw_payload_json` (LONGTEXT): Simpan log payload asli gateway

---

### 18. `Notifications`
Notifikasi dalam aplikasi dan log broadcast WhatsApp.
- `id` (STRING, Primary Key): misal `NTF-01`
- `user_id` (STRING, Foreign Key -> `Users.id`)
- `target_role` (ENUM): `WALI` | `GURU` | `ADMIN` | `SISWA`
- `title` (STRING)
- `message` (STRING)
- `type` (ENUM): `ATTENDANCE` | `INVOICE` | `GRADE` | `ANNOUNCEMENT`
- `is_read` (BOOLEAN): Status dibaca
- `created_at` (DATETIME)

---

### 19. `ActivityLogs`
Audit trail mutasi data penting.
- `id` (STRING, Primary Key): misal `LOG-01`
- `actor_id` (STRING)
- `actor_role` (ENUM): `ADMIN` | `GURU` | `WALI` | `SISWA`
- `action` (STRING): `UPDATE_GRADE`, `RECORD_ATTENDANCE`, `PAYMENT_SETTLEMENT`
- `details` (STRING)
- `ip_address` (STRING)
- `timestamp` (DATETIME)

---

### 20. `Settings`
Konfigurasi operasional global aplikasi.
- `setting_key` (STRING, Primary Key)
- `setting_value` (STRING)
- `description` (STRING)
- `updated_at` (DATETIME)
