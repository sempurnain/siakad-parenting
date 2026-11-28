export type UserRole = 'ADMIN' | 'GURU' | 'WALI' | 'SISWA';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  phone: string;
  avatarUrl?: string;
  studentId?: string;
  guardianId?: string;
  createdAt: string;
}

export interface Student {
  id: string;
  nisn: string;
  nis: string;
  name: string;
  gender: 'L' | 'P';
  classId: string;
  className: string;
  email?: string;
  guardianId: string;
  guardianName: string;
  guardianEmail?: string;
  phone: string;
  birthDate: string;
  address: string;
  avatarUrl?: string;
}

export interface Teacher {
  id: string;
  nip: string;
  name: string;
  gender: 'L' | 'P';
  email: string;
  phone: string;
  subjects: string[];
  homeroomClassId?: string;
  homeroomClassName?: string;
  avatarUrl?: string;
}

export interface Guardian {
  id: string;
  name: string;
  relationship: 'Ayah' | 'Ibu' | 'Wali';
  phone: string;
  email: string;
  occupation: string;
  address: string;
  studentId: string; // Exactly one student linked per 1-to-1 rule
  studentName?: string;
  avatarUrl?: string;
}

export interface ClassRoom {
  id: string;
  name: string;
  grade: number;
  homeroomTeacherId: string;
  homeroomTeacherName: string;
  academicYear: string;
  totalStudents: number;
}

export interface Subject {
  id: string;
  code: string;
  name: string;
  kkm: number;
}

export interface ScheduleItem {
  id: string;
  classId: string;
  className: string;
  subjectId?: string;
  subjectName: string;
  teacherId?: string;
  teacherName: string;
  day: 'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat' | 'Sabtu';
  startTime: string;
  endTime: string;
  room: string;
}

export type AttendanceStatus = 'HADIR' | 'SAKIT' | 'IZIN' | 'ALPA';

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  classId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
  checkInTime?: string;
  notes?: string;
  recordedBy: string;
}

export interface GradeRecord {
  id: string;
  studentId: string;
  studentName: string;
  subjectId: string;
  subjectName: string;
  tugas1: number;
  tugas2: number;
  uts: number;
  uas: number;
  finalScore: number;
  letterGrade: 'A' | 'B' | 'C' | 'D';
  attitudeGrade: 'Sangat Baik' | 'Baik' | 'Cukup' | 'Perlu Perhatian';
  teacherNotes: string;
  semester: 'Ganjil' | 'Genap';
  academicYear: string;
}

export interface Assignment {
  id: string;
  title: string;
  subjectName: string;
  classId: string;
  className: string;
  teacherName: string;
  dueDate: string;
  description: string;
  totalSubmissions: number;
  maxScore: number;
}

export type InvoiceStatus = 'UNPAID' | 'PENDING' | 'PAID' | 'EXPIRED' | 'CANCELLED';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  studentId: string;
  studentName: string;
  className: string;
  guardianId: string;
  guardianName: string;
  title: string;
  description: string;
  month: string; // e.g. "Oktober 2026"
  amount: number;
  dueDate: string;
  status: InvoiceStatus;
  paymentMethod?: string;
  paymentRef?: string;
  paidAt?: string;
  createdAt: string;
}

export interface PaymentTransaction {
  id: string;
  invoiceId: string;
  invoiceNumber: string;
  studentName: string;
  guardianName: string;
  amount: number;
  paymentGateway: 'MIDTRANS' | 'XENDIT';
  paymentMethod: 'QRIS' | 'BCA_VA' | 'MANDIRI_VA' | 'BRI_VA' | 'GOPAY';
  transactionStatus: 'SETTLEMENT' | 'PENDING' | 'EXPIRE' | 'DENY';
  signatureHash: string;
  verifiedAt: string;
  vaNumber?: string;
  qrCodeUrl?: string;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  category: 'Akademik' | 'Administrasi' | 'Kegiatan' | 'Darurat';
  targetRole: 'SEMUA' | 'WALI' | 'GURU' | 'SISWA';
  publishedAt: string;
  authorName: string;
  isImportant?: boolean;
}

export interface NotificationItem {
  id: string;
  userId: string;
  targetRole: UserRole | 'SEMUA';
  title: string;
  message: string;
  type: 'INVOICE' | 'ATTENDANCE' | 'GRADE' | 'ANNOUNCEMENT';
  read: boolean;
  createdAt: string;
  linkTab?: string;
}

export interface AuditLog {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  details: string;
  ipAddress: string;
}
