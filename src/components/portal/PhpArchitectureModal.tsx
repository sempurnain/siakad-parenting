import React, { useState } from 'react';
import {
  Code2,
  FileSpreadsheet,
  FolderTree,
  ShieldCheck,
  Copy,
  Check,
  Database,
  Layers,
  Server,
  Download,
  BookOpen,
  ArrowLeft,
} from 'lucide-react';

export const PhpArchitectureModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const [activeSection, setActiveSection] = useState<'SHEETS' | 'STRUCTURE' | 'CODE_PHP' | 'ENV_COMPOSER' | 'MATRIX'>('SHEETS');
  const [selectedSheetIndex, setSelectedSheetIndex] = useState(0);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const sheetsSchema = [
    {
      name: 'Users',
      desc: 'Penyimpanan akun pengguna terotentikasi Firebase',
      cols: ['id (UUID)', 'firebase_uid', 'email', 'name', 'role (ADMIN|GURU|WALI|SISWA)', 'phone', 'avatar_url', 'is_active', 'created_at', 'updated_at'],
      sample: 'USR-001 | fb_uid_8971 | hendra.g@gmail.com | Ir. Hendra Gunawan | WALI | 081298765432 | https://... | TRUE | 2026-10-01 07:00:00 | 2026-10-01 07:00:00',
    },
    {
      name: 'Students',
      desc: 'Data induk murid terdaftar',
      cols: ['id', 'nisn', 'nis', 'name', 'gender (L/P)', 'class_id', 'guardian_id', 'birth_date', 'birth_place', 'address', 'phone', 'status (AKTIF/LULUS)', 'created_at'],
      sample: 'STD-001 | 0089234511 | 232407001 | Sarah Az-Zahra Gunawan | P | CLS-7A | GDN-001 | 2012-04-12 | Jakarta | Jl. Melati Indah 14 | 081211112222 | AKTIF | 2025-07-10',
    },
    {
      name: 'Teachers',
      desc: 'Data dewan guru & wali kelas',
      cols: ['id', 'user_id', 'nip', 'name', 'gender', 'email', 'phone', 'subjects (JSON)', 'homeroom_class_id', 'status', 'created_at'],
      sample: 'TCH-001 | USR-002 | 197503122002121001 | Drs. H. Ahmad Fauzi, M.Pd. | L | ahmad.f@sch.id | 0811223344 | ["Matematika"] | CLS-7A | AKTIF | 2020-01-01',
    },
    {
      name: 'Guardians',
      desc: 'Data orang tua / wali murid',
      cols: ['id', 'user_id', 'name', 'relationship (Ayah/Ibu/Wali)', 'phone', 'email', 'occupation', 'address', 'created_at'],
      sample: 'GDN-001 | USR-001 | Ir. Hendra Gunawan | Ayah | 081298765432 | hendra.g@gmail.com | Wiraswasta | Jl. Melati Indah 14 | 2025-07-01',
    },
    {
      name: 'GuardianStudents',
      desc: 'Tabel relasi many-to-many atau one-to-many wali dan siswa',
      cols: ['id', 'guardian_id', 'student_id', 'is_primary_contact', 'relationship_note', 'created_at'],
      sample: 'GS-001 | GDN-001 | STD-001 | TRUE | Orang Tua Kandung | 2025-07-10',
    },
    {
      name: 'Classes',
      desc: 'Rombongan belajar & tahun ajaran',
      cols: ['id', 'name', 'grade (7/8/9/10/11/12)', 'homeroom_teacher_id', 'academic_year_id', 'capacity', 'room_location'],
      sample: 'CLS-7A | Kelas VII-A | 7 | TCH-001 | AY-2025-2026 | 32 | Gedung B Lantai 2',
    },
    {
      name: 'Subjects',
      desc: 'Daftar mata pelajaran kurikulum',
      cols: ['id', 'code', 'name', 'kkm', 'category (Umum/Kejuruan/Peminatan)', 'hours_per_week'],
      sample: 'SBJ-01 | MTK | Matematika | 75 | Umum | 4',
    },
    {
      name: 'AcademicYears',
      desc: 'Kalender & semester aktif',
      cols: ['id', 'name', 'semester (Ganjil/Genap)', 'is_active', 'start_date', 'end_date'],
      sample: 'AY-2025-2026-1 | 2025/2026 | Ganjil | TRUE | 2025-07-14 | 2025-12-20',
    },
    {
      name: 'Schedules',
      desc: 'Jadwal pelajaran mingguan',
      cols: ['id', 'class_id', 'subject_id', 'teacher_id', 'day (Senin..Sabtu)', 'start_time', 'end_time', 'room'],
      sample: 'SCH-01 | CLS-7A | SBJ-01 | TCH-001 | Senin | 07:15 | 08:45 | Ruang 7A',
    },
    {
      name: 'Attendance',
      desc: 'Rekam presensi harian siswa',
      cols: ['id', 'student_id', 'class_id', 'date (YYYY-MM-DD)', 'status (HADIR/SAKIT/IZIN/ALPA)', 'check_in_time', 'notes', 'recorded_by_teacher_id', 'created_at'],
      sample: 'ATT-001 | STD-001 | CLS-7A | 2026-10-14 | HADIR | 06:48 WIB | Tepat waktu | TCH-001 | 2026-10-14 06:48:30',
    },
    {
      name: 'Assignments',
      desc: 'Tugas dan materi pembelajaran',
      cols: ['id', 'class_id', 'subject_id', 'teacher_id', 'title', 'description', 'due_date', 'max_score', 'attachment_url', 'created_at'],
      sample: 'ASG-01 | CLS-7A | SBJ-01 | TCH-001 | Latihan SPLDV Bab 3 | Kerjakan soal 1-10 | 2026-10-18 | 100 | https://res.cloudinary.com/... | 2026-10-10',
    },
    {
      name: 'AssignmentSubmissions',
      desc: 'Pengumpulan tugas oleh siswa',
      cols: ['id', 'assignment_id', 'student_id', 'submitted_at', 'file_url', 'notes', 'score', 'feedback', 'graded_at'],
      sample: 'SUB-01 | ASG-01 | STD-001 | 2026-10-15 14:00:00 | https://... | Jawaban SPLDV | 92 | Sangat baik | 2026-10-16',
    },
    {
      name: 'Grades',
      desc: 'Rekap nilai rapor semester',
      cols: ['id', 'student_id', 'subject_id', 'academic_year_id', 'tugas1', 'tugas2', 'uts', 'uas', 'final_score', 'letter_grade', 'attitude_grade', 'teacher_notes'],
      sample: 'GRD-01 | STD-001 | SBJ-01 | AY-2025-2026-1 | 92 | 88 | 90 | 94 | 91.0 | A | Sangat Baik | Sangat aktif di kelas',
    },
    {
      name: 'Announcements',
      desc: 'Surat edaran & siaran kabar sekolah',
      cols: ['id', 'title', 'content', 'category', 'target_role (SEMUA/WALI/GURU/SISWA)', 'author_id', 'is_important', 'published_at'],
      sample: 'ANN-01 | Rapat Parenting & Rapor | Hadir di Aula Utama | Kegiatan | WALI | USR-TU | TRUE | 2026-10-12 10:00:00',
    },
    {
      name: 'SchoolEvents',
      desc: 'Agenda kalender akademik kegiatan sekolah',
      cols: ['id', 'title', 'start_date', 'end_date', 'event_type', 'description'],
      sample: 'EVT-01 | Ujian Tengah Semester (UTS) | 2026-10-26 | 2026-10-31 | Ujian | Dilakukan berbasis CBT',
    },
    {
      name: 'Invoices',
      desc: 'Master tagihan SPP dan administrasi',
      cols: ['id', 'invoice_number', 'student_id', 'guardian_id', 'title', 'description', 'month', 'amount', 'due_date', 'status (UNPAID/PENDING/PAID/EXPIRED)', 'payment_method', 'payment_ref', 'paid_at', 'created_at'],
      sample: 'INV-01 | SPP/2026/10/00142 | STD-001 | GDN-001 | SPP Oktober 2026 | Biaya operasional | Oktober 2026 | 650000 | 2026-10-20 | PAID | BCA_VA | MID-9821 | 2026-10-10 14:22:10 | 2026-10-01',
    },
    {
      name: 'Payments',
      desc: 'Transaksi pembayaran resmi & log gateway',
      cols: ['id', 'invoice_id', 'gateway (MIDTRANS/XENDIT)', 'transaction_status', 'payment_type', 'gross_amount', 'signature_key', 'settlement_time', 'raw_payload_json'],
      sample: 'PAY-01 | INV-01 | MIDTRANS | settlement | bank_transfer | 650000 | sha512_hash... | 2026-10-10 14:22:10 | {"order_id":"SPP-..."}',
    },
    {
      name: 'Notifications',
      desc: 'Notifikasi in-app & log WhatsApp',
      cols: ['id', 'user_id', 'target_role', 'title', 'message', 'type', 'is_read', 'created_at'],
      sample: 'NTF-01 | USR-001 | WALI | Presensi Hadir | Ananda Sarah telah hadir di sekolah | ATTENDANCE | FALSE | 2026-10-14 06:49:00',
    },
    {
      name: 'ActivityLogs',
      desc: 'Audit trail semua mutasi data penting',
      cols: ['id', 'actor_id', 'actor_role', 'action', 'details', 'ip_address', 'timestamp'],
      sample: 'LOG-01 | TCH-001 | GURU | RECORD_ATTENDANCE | Presensi HADIR Sarah Az-Zahra | 192.168.1.45 | 2026-10-14 06:48:30',
    },
    {
      name: 'Settings',
      desc: 'Pengaturan global konfigurasi sekolah',
      cols: ['setting_key', 'setting_value', 'description', 'updated_at'],
      sample: 'spp_default_amount | 650000 | Nominal standar SPP jenjang SMP | 2026-10-01',
    },
  ];

  const phpControllerSample = `<?php
declare(strict_types=1);

namespace App\\Controllers;

use App\\Services\\PaymentService;
use App\\Services\\AttendanceService;
use App\\Repositories\\GoogleSheets\\InvoiceRepository;
use App\\Middleware\\FirebaseAuthMiddleware;

class SppController
{
    private InvoiceRepository $invoiceRepo;
    private PaymentService $paymentService;

    public function __construct(InvoiceRepository $invoiceRepo, PaymentService $paymentService)
    {
        $this->invoiceRepo = $invoiceRepo;
        $this->paymentService = $paymentService;
    }

    /**
     * Wali Murid melihat tagihan anak
     */
    public function getStudentInvoices(string $studentId): void
    {
        // 1. Verifikasi kepemilikan anak (Wali tidak boleh lihat anak orang lain)
        $currentUser = FirebaseAuthMiddleware::getAuthenticatedUser();
        if ($currentUser['role'] === 'WALI') {
            if (!$this->invoiceRepo->isChildBelongsToGuardian($studentId, $currentUser['id'])) {
                http_response_code(403);
                echo json_encode(['error' => 'Akses ditolak: Siswa bukan anak yang terhubung dengan akun Anda']);
                return;
            }
        }

        $invoices = $this->invoiceRepo->findByStudentId($studentId);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['success' => true, 'data' => $invoices]);
    }

    /**
     * Webhook Midtrans / Xendit Payment Settlement Handler (Idempotent)
     */
    public function handlePaymentWebhook(): void
    {
        $rawPayload = file_get_contents('php://input');
        $notification = json_decode($rawPayload, true);

        // Verifikasi HMAC Signature Resmi Provider
        if (!$this->paymentService->verifySignature($notification)) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid Webhook Signature']);
            return;
        }

        $orderId = $notification['order_id'] ?? null;
        $transactionStatus = $notification['transaction_status'] ?? null;

        // Idempotency check: jika sudah paid, abaikan duplicate webhook
        $invoice = $this->invoiceRepo->findByInvoiceNumber($orderId);
        if ($invoice && $invoice['status'] === 'PAID') {
            http_response_code(200);
            echo json_encode(['message' => 'Invoice already settled']);
            return;
        }

        if ($transactionStatus === 'settlement' || $transactionStatus === 'capture') {
            $this->paymentService->settleInvoice($invoice['id'], $notification);
        }

        http_response_code(200);
        echo json_encode(['status' => 'OK']);
    }
}`;

  const phpRepositorySample = `<?php
declare(strict_types=1);

namespace App\\Repositories\\GoogleSheets;

use Google\\Client;
use Google\\Service\\Sheets;
use App\\Repositories\\Contracts\\StudentRepositoryInterface;

class StudentRepository implements StudentRepositoryInterface
{
    private Sheets $sheetsService;
    private string $spreadsheetId;
    private string $sheetName = 'Students';

    public function __construct(Client $client, string $spreadsheetId)
    {
        $this->sheetsService = new Sheets($client);
        $this->spreadsheetId = $spreadsheetId;
    }

    public function findById(string $id): ?array
    {
        $range = "{$this->sheetName}!A2:M";
        $response = $this->sheetsService->spreadsheets_values->get($this->spreadsheetId, $range);
        $rows = $response->getValues() ?? [];

        foreach ($rows as $row) {
            if (isset($row[0]) && $row[0] === $id) {
                return $this->mapRowToStudent($row);
            }
        }
        return null;
    }

    public function create(array $data): array
    {
        $newId = 'STD-' . bin2hex(random_bytes(4));
        $row = [
            $newId,
            $data['nisn'],
            $data['nis'],
            $data['name'],
            $data['gender'],
            $data['class_id'],
            $data['guardian_id'],
            $data['birth_date'],
            $data['birth_place'] ?? '-',
            $data['address'] ?? '-',
            $data['phone'] ?? '-',
            'AKTIF',
            date('Y-m-d H:i:s')
        ];

        $body = new Sheets\\ValueRange(['values' => [$row]]);
        $params = ['valueInputOption' => 'RAW'];
        $this->sheetsService->spreadsheets_values->append(
            $this->spreadsheetId,
            "{$this->sheetName}!A:M",
            $body,
            $params
        );

        $data['id'] = $newId;
        return $data;
    }

    private function mapRowToStudent(array $r): array
    {
        return [
            'id' => $r[0] ?? '',
            'nisn' => $r[1] ?? '',
            'nis' => $r[2] ?? '',
            'name' => $r[3] ?? '',
            'gender' => $r[4] ?? 'L',
            'class_id' => $r[5] ?? '',
            'guardian_id' => $r[6] ?? '',
            'birth_date' => $r[7] ?? '',
            'address' => $r[9] ?? '',
            'phone' => $r[10] ?? '',
            'status' => $r[11] ?? 'AKTIF',
        ];
    }
}`;

  const phpFolderTree = `siakad-parenting/
├── .env.example
├── .gitignore
├── composer.json
├── README.md
├── public/
│   ├── index.php                    # Front Controller (Entry Point)
│   ├── .htaccess                    # Rewrite rule to index.php
│   └── assets/                      # CSS, JS, logo assets
├── app/
│   ├── Controllers/
│   │   ├── AuthController.php       # Firebase ID Token exchange & Session
│   │   ├── AttendanceController.php # Presensi harian & rekap kelas
│   │   ├── GradeController.php      # Nilai tugas, UTS, UAS, Rapor
│   │   ├── SppController.php        # Tagihan & Webhook Payment Settlement
│   │   ├── StudentController.php    # CRUD Siswa (Admin)
│   │   ├── TeacherController.php    # Guru & Rombel
│   │   └── AnnouncementController.php
│   ├── Middleware/
│   │   ├── FirebaseAuthMiddleware.php # Verifikasi token JWT Firebase
│   │   ├── RoleAuthorizationMiddleware.php # RBAC least privilege
│   │   └── CsrfProtectionMiddleware.php
│   ├── Services/
│   │   ├── PaymentService.php       # Midtrans Snap & Xendit adapter
│   │   ├── CloudinaryMediaService.php # Upload signed image
│   │   └── NotificationService.php  # Broadcast in-app & WhatsApp API
│   ├── Repositories/
│   │   ├── Contracts/               # Interface (StudentRepositoryInterface, dll)
│   │   └── GoogleSheets/            # Implementasi pembacaan/penulisan Sheets
│   │       ├── StudentRepository.php
│   │       ├── AttendanceRepository.php
│   │       ├── GradeRepository.php
│   │       ├── InvoiceRepository.php
│   │       └── ActivityLogRepository.php
│   └── Views/                       # Template tampilan responsif PHP
├── config/
│   ├── app.php
│   ├── firebase.php
│   ├── google_sheets.php
│   ├── cloudinary.php
│   └── payment.php
└── docs/
    ├── INSTALLATION.md
    ├── SECURITY.md
    └── DATABASE_SCHEMA.md`;

  const composerJsonSample = `{
  "name": "siakad/parenting-system",
  "description": "Sistem Informasi Akademik & Portal Wali Murid Berbasis PHP 8.2",
  "type": "project",
  "require": {
    "php": "^8.2",
    "vlucas/phpdotenv": "^5.6",
    "google/apiclient": "^2.15",
    "kreait/firebase-php": "^7.11",
    "midtrans/midtrans-php": "^2.5",
    "xendit/xendit-php": "^3.0",
    "cloudinary/cloudinary_php": "^2.1",
    "guzzlehttp/guzzle": "^7.8"
  },
  "autoload": {
    "psr-4": {
      "App\\\\": "app/"
    }
  }
}`;

  const envSample = `# App Settings
APP_NAME="SIAKAD Parenting"
APP_ENV="production"
APP_URL="https://siakad.sekolah.sch.id"
TIMEZONE="Asia/Jakarta"

# Firebase Authentication
FIREBASE_PROJECT_ID="siakad-parenting-live"
FIREBASE_CREDENTIALS_PATH="/secure/firebase-service-account.json"

# Google Sheets Data Storage
GOOGLE_SHEETS_SPREADSHEET_ID="1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms"
GOOGLE_APPLICATION_CREDENTIALS="/secure/google-sheets-service-account.json"

# Cloudinary Media
CLOUDINARY_CLOUD_NAME="sekolah-media"
CLOUDINARY_API_KEY="798124987123456"
CLOUDINARY_API_SECRET="YOUR_CLOUDINARY_SECRET"

# Payment Gateway (Midtrans)
MIDTRANS_SERVER_KEY="SB-Mid-server-XXXXX"
MIDTRANS_CLIENT_KEY="SB-Mid-client-YYYYY"
MIDTRANS_IS_PRODUCTION=false

# Xendit Alternative
XENDIT_SECRET_KEY="xnd_development_ZZZZ"`;

  return (
    <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-2xs space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-xs">
            <Code2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-black text-slate-900">
              Arsitektur PHP 8.2 & Skema Google Sheets
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Dokumentasi teknis lengkap sesuai Master Prompt: struktur folder, 20 tabel Sheets, controller, dan repository pattern.
            </p>
          </div>
        </div>

        <button
          onClick={onClose}
          className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer self-start sm:self-center flex items-center gap-1.5"
          title="Kembali ke halaman sebelumnya"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex overflow-x-auto gap-2 pb-1 border-b border-slate-200">
        {[
          { id: 'SHEETS', label: '20 Skema Google Sheets', icon: FileSpreadsheet },
          { id: 'STRUCTURE', label: 'Struktur Folder PHP MVC', icon: FolderTree },
          { id: 'CODE_PHP', label: 'Source Code PHP (Controller & Repo)', icon: Code2 },
          { id: 'ENV_COMPOSER', label: 'composer.json & .env.example', icon: Server },
          { id: 'MATRIX', label: 'Matriks Otorisasi RBAC', icon: ShieldCheck },
        ].map((t) => {
          const Icon = t.icon;
          const isActive = activeSection === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveSection(t.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                isActive ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* SECTION 1: GOOGLE SHEETS SCHEMAS */}
      {activeSection === 'SHEETS' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-1.5 max-h-120 overflow-y-auto pr-1">
            <div className="text-xs font-bold text-slate-400 uppercase mb-2">Daftar 20 Worksheet:</div>
            {sheetsSchema.map((sheet, idx) => (
              <button
                key={sheet.name}
                onClick={() => setSelectedSheetIndex(idx)}
                className={`w-full text-left p-3 rounded-xl border text-xs transition cursor-pointer ${
                  selectedSheetIndex === idx
                    ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 font-bold shadow-2xs'
                    : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>{sheet.name}</span>
                  <span className="text-[10px] text-slate-400">#{idx + 1}</span>
                </div>
                <div className="text-[11px] text-slate-500 font-normal truncate mt-0.5">{sheet.desc}</div>
              </button>
            ))}
          </div>

          <div className="lg:col-span-2 bg-slate-50 rounded-2xl p-6 border border-slate-200 space-y-4">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">
                  Worksheet #{selectedSheetIndex + 1}
                </span>
                <h3 className="text-lg font-black text-slate-900 mt-1">
                  Sheet: {sheetsSchema[selectedSheetIndex].name}
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">{sheetsSchema[selectedSheetIndex].desc}</p>
              </div>
              <button
                onClick={() => copyToClipboard(sheetsSchema[selectedSheetIndex].cols.join(', '), 'cols')}
                className="flex items-center gap-1 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
              >
                {copiedKey === 'cols' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Salin Kolom</span>
              </button>
            </div>

            <div>
              <div className="text-xs font-bold text-slate-700 mb-2">Struktur Kolom (Headers Baris 1):</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {sheetsSchema[selectedSheetIndex].cols.map((col, cIdx) => (
                  <div key={cIdx} className="p-2 rounded-lg bg-white border border-slate-200 text-xs font-mono text-slate-800 flex items-center gap-2">
                    <span className="w-4 h-4 rounded bg-slate-100 text-slate-500 text-[10px] flex items-center justify-center font-bold">
                      {cIdx + 1}
                    </span>
                    <span>{col}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-bold text-slate-700 mb-1.5">Contoh Data Baris (Sample Record):</div>
              <pre className="p-3 bg-slate-900 text-emerald-400 rounded-xl text-xs font-mono overflow-x-auto whitespace-pre-wrap">
                {sheetsSchema[selectedSheetIndex].sample}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: FOLDER STRUCTURE */}
      {activeSection === 'STRUCTURE' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-extrabold text-slate-900">
              Struktur Direktori Bersih PHP Native MVC (Shared Hosting & VPS Ready)
            </h3>
            <button
              onClick={() => copyToClipboard(phpFolderTree, 'tree')}
              className="flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold text-slate-700 cursor-pointer"
            >
              {copiedKey === 'tree' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>Salin Tree</span>
            </button>
          </div>
          <pre className="p-5 bg-slate-900 text-slate-200 rounded-2xl text-xs font-mono overflow-x-auto leading-relaxed">
            {phpFolderTree}
          </pre>
        </div>
      )}

      {/* SECTION 3: CODE SAMPLES */}
      {activeSection === 'CODE_PHP' && (
        <div className="space-y-6">
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <div>
                <h4 className="text-sm font-extrabold text-slate-900">
                  1. SppController.php (Validasi Hak Akses Wali & Idempotent Webhook Payment)
                </h4>
                <p className="text-xs text-slate-500">Mencegah wali melihat tagihan orang lain & menangani notifikasi pembayaran Midtrans.</p>
              </div>
              <button
                onClick={() => copyToClipboard(phpControllerSample, 'ctrl')}
                className="flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold text-slate-700 cursor-pointer"
              >
                {copiedKey === 'ctrl' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Salin PHP</span>
              </button>
            </div>
            <pre className="p-5 bg-slate-900 text-blue-200 rounded-2xl text-xs font-mono overflow-x-auto leading-relaxed">
              {phpControllerSample}
            </pre>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <div>
                <h4 className="text-sm font-extrabold text-slate-900">
                  2. StudentRepository.php (Data Access Layer Google Sheets API)
                </h4>
                <p className="text-xs text-slate-500">Isolasi logika baca/tulis Google Sheets terpusat.</p>
              </div>
              <button
                onClick={() => copyToClipboard(phpRepositorySample, 'repo')}
                className="flex items-center gap-1 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold text-slate-700 cursor-pointer"
              >
                {copiedKey === 'repo' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Salin PHP</span>
              </button>
            </div>
            <pre className="p-5 bg-slate-900 text-blue-200 rounded-2xl text-xs font-mono overflow-x-auto leading-relaxed">
              {phpRepositorySample}
            </pre>
          </div>
        </div>
      )}

      {/* SECTION 4: COMPOSER & ENV */}
      {activeSection === 'ENV_COMPOSER' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h4 className="text-sm font-extrabold text-slate-900">composer.json</h4>
              <button
                onClick={() => copyToClipboard(composerJsonSample, 'comp')}
                className="flex items-center gap-1 px-3 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-bold text-slate-700 cursor-pointer"
              >
                {copiedKey === 'comp' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Salin</span>
              </button>
            </div>
            <pre className="p-4 bg-slate-900 text-amber-300 rounded-2xl text-xs font-mono overflow-x-auto">
              {composerJsonSample}
            </pre>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <h4 className="text-sm font-extrabold text-slate-900">.env.example</h4>
              <button
                onClick={() => copyToClipboard(envSample, 'env')}
                className="flex items-center gap-1 px-3 py-1 bg-slate-100 hover:bg-slate-200 rounded-lg text-xs font-bold text-slate-700 cursor-pointer"
              >
                {copiedKey === 'env' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Salin</span>
              </button>
            </div>
            <pre className="p-4 bg-slate-900 text-emerald-300 rounded-2xl text-xs font-mono overflow-x-auto">
              {envSample}
            </pre>
          </div>
        </div>
      )}

      {/* SECTION 5: RBAC MATRIX */}
      {activeSection === 'MATRIX' && (
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Matriks Hak Akses Pengguna (Enforced di Backend PHP & Firebase)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Prinsip Least-Privilege: browser tidak boleh dipercaya, semua pengecekan relasi divalidasi server-side.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-slate-200">
              <thead className="bg-slate-900 text-white font-bold uppercase text-[10px]">
                <tr>
                  <th className="py-3 px-4">Fitur / Modul</th>
                  <th className="py-3 px-3 text-center">ADMIN</th>
                  <th className="py-3 px-3 text-center">GURU</th>
                  <th className="py-3 px-3 text-center">WALI MURID</th>
                  <th className="py-3 px-3 text-center">SISWA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 text-xs font-medium">
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-900">Manajemen Pengguna & Siswa</td>
                  <td className="py-3 px-3 text-center text-emerald-600 font-bold">Penuh (CRUD)</td>
                  <td className="py-3 px-3 text-center text-slate-400">Hanya Lihat Kelas</td>
                  <td className="py-3 px-3 text-center text-slate-400">Hanya Anak Sendiri</td>
                  <td className="py-3 px-3 text-center text-slate-400">Profil Sendiri</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-900">Input & Rekap Presensi</td>
                  <td className="py-3 px-3 text-center text-emerald-600 font-bold">Penuh</td>
                  <td className="py-3 px-3 text-center text-emerald-600 font-bold">Input Kelas Binaan</td>
                  <td className="py-3 px-3 text-center text-slate-400">Lihat Anak Sendiri</td>
                  <td className="py-3 px-3 text-center text-slate-400">Lihat Diri Sendiri</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-900">Input Nilai & Rapor</td>
                  <td className="py-3 px-3 text-center text-emerald-600 font-bold">Supervisi</td>
                  <td className="py-3 px-3 text-center text-emerald-600 font-bold">Input Mapel Sendiri</td>
                  <td className="py-3 px-3 text-center text-slate-400">Lihat Rapor Anak</td>
                  <td className="py-3 px-3 text-center text-slate-400">Lihat Nilai Sendiri</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-900">Penerbitan Tagihan SPP</td>
                  <td className="py-3 px-3 text-center text-emerald-600 font-bold">Penuh (Create/Batch)</td>
                  <td className="py-3 px-3 text-center text-rose-500 font-bold">Dilarang</td>
                  <td className="py-3 px-3 text-center text-rose-500 font-bold">Dilarang</td>
                  <td className="py-3 px-3 text-center text-rose-500 font-bold">Dilarang</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-900">Pembayaran SPP (QRIS & VA)</td>
                  <td className="py-3 px-3 text-center text-slate-400">Monitoring & Audit</td>
                  <td className="py-3 px-3 text-center text-slate-400">Dilarang</td>
                  <td className="py-3 px-3 text-center text-emerald-600 font-bold">Bayar via Gateway</td>
                  <td className="py-3 px-3 text-center text-slate-400">Lihat Status</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-900">Verifikasi Settlement Webhook</td>
                  <td className="py-3 px-3 text-center text-blue-600 font-bold">Sistem / Rekonsiliasi</td>
                  <td className="py-3 px-3 text-center text-rose-500 font-bold">Dilarang</td>
                  <td className="py-3 px-3 text-center text-rose-500 font-bold">Dilarang</td>
                  <td className="py-3 px-3 text-center text-rose-500 font-bold">Dilarang</td>
                </tr>
                <tr>
                  <td className="py-3 px-4 font-bold text-slate-900">Audit Log Mutasi Data</td>
                  <td className="py-3 px-3 text-center text-emerald-600 font-bold">Penuh</td>
                  <td className="py-3 px-3 text-center text-rose-500 font-bold">Dilarang</td>
                  <td className="py-3 px-3 text-center text-rose-500 font-bold">Dilarang</td>
                  <td className="py-3 px-3 text-center text-rose-500 font-bold">Dilarang</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
