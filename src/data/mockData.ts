import {
  Student,
  Teacher,
  Guardian,
  ClassRoom,
  Subject,
  ScheduleItem,
  AttendanceRecord,
  GradeRecord,
  Assignment,
  Invoice,
  PaymentTransaction,
  Announcement,
  AuditLog,
  NotificationItem,
} from '../types/siakad';

// Master Rombel Kelas Sekolah
export const initialClasses: ClassRoom[] = [
  { id: 'CLS-7A', name: 'Kelas VII-A', grade: 7, homeroomTeacherId: '', homeroomTeacherName: 'Belum Ditentukan', academicYear: '2025/2026', totalStudents: 0 },
  { id: 'CLS-8B', name: 'Kelas VIII-B', grade: 8, homeroomTeacherId: '', homeroomTeacherName: 'Belum Ditentukan', academicYear: '2025/2026', totalStudents: 0 },
  { id: 'CLS-9C', name: 'Kelas IX-C', grade: 9, homeroomTeacherId: '', homeroomTeacherName: 'Belum Ditentukan', academicYear: '2025/2026', totalStudents: 0 },
];

// Master Mata Pelajaran Kurikulum
export const initialSubjects: Subject[] = [
  { id: 'SBJ-01', code: 'MTK', name: 'Matematika', kkm: 75 },
  { id: 'SBJ-02', code: 'IPA', name: 'Ilmu Pengetahuan Alam', kkm: 75 },
  { id: 'SBJ-03', code: 'BIN', name: 'Bahasa Indonesia', kkm: 78 },
  { id: 'SBJ-04', code: 'BIG', name: 'Bahasa Inggris', kkm: 75 },
  { id: 'SBJ-05', code: 'PAI', name: 'Pendidikan Agama Islam', kkm: 80 },
  { id: 'SBJ-06', code: 'TIK', name: 'Informatika & Komputer', kkm: 78 },
];

// Data pengguna lama (peserta didik, dewan guru, wali murid) telah dikosongkan sesuai permintaan Bagian 5
export const initialGuardians: Guardian[] = [];

export const initialStudents: Student[] = [];

export const initialTeachers: Teacher[] = [];

export const initialSchedules: ScheduleItem[] = [];

export const initialAttendance: AttendanceRecord[] = [];

export const initialGrades: GradeRecord[] = [];

export const initialAssignments: Assignment[] = [];

export const initialInvoices: Invoice[] = [];

export const initialTransactions: PaymentTransaction[] = [];

export const initialAnnouncements: Announcement[] = [
  {
    id: 'ANN-001',
    title: 'Selamat Datang di Sistem Informasi Akademik (SIAKAD) Parenting',
    content: 'Sistem SIAKAD Parenting telah siap digunakan dengan integrasi Firebase Authentication, Cloud Firestore, Cloudinary Media Storage, dan Manajemen Jadwal.',
    category: 'Administrasi',
    targetRole: 'SEMUA',
    publishedAt: new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) + ' WIB',
    authorName: 'Administrator Sekolah',
    isImportant: true,
  },
];

export const initialNotifications: NotificationItem[] = [];

export const initialAuditLogs: AuditLog[] = [
  {
    id: 'LOG-INIT',
    timestamp: new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' }) + ' WIB',
    actorName: 'System Administrator',
    actorRole: 'ADMIN',
    action: 'SYSTEM_RESET_CLEAN_SLATE',
    details: 'Pembersihan data lama peserta didik, wali murid, dan guru. Sistem siap untuk data baru.',
    ipAddress: '127.0.0.1',
  },
];
