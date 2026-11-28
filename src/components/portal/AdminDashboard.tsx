import React, { useState } from 'react';
import { useSiakad } from '../../context/SiakadContext';
import { Teacher } from '../../types/siakad';
import {
  Users,
  GraduationCap,
  CreditCard,
  Calendar,
  Bell,
  ShieldCheck,
  Plus,
  Search,
  Filter,
  Download,
  CheckCircle2,
  AlertTriangle,
  Receipt,
  Clock,
  Sparkles,
  Trash2,
  UserPlus,
  Lock,
  Mail,
  HeartHandshake,
  X,
  Edit,
  BookOpen,
  UserCheck,
  Phone,
} from 'lucide-react';

import { ImageUpload } from '../common/ImageUpload';
import { ScheduleManagement } from './ScheduleManagement';
import { UserRoleManagement } from './UserRoleManagement';
import { CleanDataManagement } from './CleanDataManagement';

interface AdminDashboardProps {
  activeTabProp?: string;
  onTabChange?: (tab: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ activeTabProp, onTabChange }) => {
  const {
    students,
    teachers,
    guardians,
    classes,
    invoices,
    transactions,
    announcements,
    auditLogs,
    registerStudentAndGuardian,
    registerSingleUser,
    updateTeacher,
    deleteTeacher,
    deleteUserAccount,
    deleteStudent,
    createInvoice,
    createAnnouncement,
    showToast,
  } = useSiakad();

  const [internalTab, setInternalTab] = useState<
    'statistik' | 'siswa' | 'guru' | 'jadwal' | 'pengguna' | 'spp' | 'pengumuman' | 'pembersihan' | 'audit'
  >('statistik');
  const activeTab = (activeTabProp as any) || internalTab;
  const setActiveTab = (tab: any) => {
    setInternalTab(tab);
    if (onTabChange) onTabChange(tab);
  };

  // Search & filter for students
  const [searchStudent, setSearchStudent] = useState('');
  const [filterClass, setFilterClass] = useState('ALL');

  // Modal form states
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  // Paired Student & Guardian Registration form state (Ketentuan 6 & 7)
  const initialStudentFormData = {
    // Student
    studentName: '',
    studentNisn: '',
    studentNis: '',
    studentGender: 'L' as 'L' | 'P',
    classId: 'CLS-7A',
    studentEmail: '',
    studentPassword: '',
    studentPhone: '',
    studentBirthDate: '',
    studentAddress: '',
    studentAvatarUrl: '',
    // Guardian (1 Wali = 1 Siswa)
    guardianName: '',
    guardianRelationship: 'Ayah' as 'Ayah' | 'Ibu' | 'Wali',
    guardianEmail: '',
    guardianPassword: '',
    guardianPhone: '',
    guardianOccupation: '',
    guardianAddress: '',
    guardianAvatarUrl: '',
  };

  const [newStudentData, setNewStudentData] = useState(initialStudentFormData);
  const [isSubmittingStudent, setIsSubmittingStudent] = useState(false);
  const [studentFormError, setStudentFormError] = useState<string | null>(null);

  // Formulir Data Guru State (Requirement 1)
  const [showAddTeacherModal, setShowAddTeacherModal] = useState(false);
  const initialTeacherFormData = {
    name: '',
    nip: '',
    gender: 'L' as 'L' | 'P',
    email: '',
    password: '',
    phone: '',
    subjects: 'Matematika',
    homeroomClassId: '',
    avatarUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
  };
  const [newTeacherData, setNewTeacherData] = useState(initialTeacherFormData);
  const [isSubmittingTeacher, setIsSubmittingTeacher] = useState(false);
  const [teacherFormError, setTeacherFormError] = useState<string | null>(null);

  // Edit Teacher State
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [editTeacherData, setEditTeacherData] = useState({
    name: '',
    nip: '',
    phone: '',
    subjects: '',
    homeroomClassId: '',
  });
  const [isSubmittingEditTeacher, setIsSubmittingEditTeacher] = useState(false);

  // Delete Teacher State
  const [deletingTeacher, setDeletingTeacher] = useState<Teacher | null>(null);
  const [isDeletingTeacher, setIsDeletingTeacher] = useState(false);

  // New Invoice modal
  const [showCreateInvoiceModal, setShowCreateInvoiceModal] = useState(false);
  const [newInvData, setNewInvData] = useState({
    studentId: 'STD-001',
    title: 'SPP Bulanan - November 2026',
    description: 'Biaya SPP dan fasilitas sekolah',
    month: 'November 2026',
    amount: 650000,
    dueDate: '2026-11-20',
  });

  // New Announcement
  const [showAnnModal, setShowAnnModal] = useState(false);
  const [newAnnData, setNewAnnData] = useState({
    title: '',
    content: '',
    category: 'Akademik' as 'Akademik' | 'Administrasi' | 'Kegiatan' | 'Darurat',
    targetRole: 'SEMUA' as 'SEMUA' | 'WALI' | 'GURU' | 'SISWA',
    authorName: 'Tata Usaha Sekolah',
  });

  // Filtered students
  const filteredStudents = students.filter((s) => {
    const matchName = s.name.toLowerCase().includes(searchStudent.toLowerCase()) || s.nisn.includes(searchStudent);
    const matchClass = filterClass === 'ALL' || s.classId === filterClass;
    return matchName && matchClass;
  });

  // Calculate totals
  const totalStudents = students.length;
  const totalTeachers = teachers.length;
  const totalGuardians = guardians.length;
  const totalClasses = classes.length;

  const unpaidInvoices = invoices.filter((i) => i.status === 'UNPAID');
  const unpaidTotalAmount = unpaidInvoices.reduce((sum, i) => sum + i.amount, 0);

  const paidInvoices = invoices.filter((i) => i.status === 'PAID');
  const paidTotalAmount = paidInvoices.reduce((sum, i) => sum + i.amount, 0);

  const handleAddStudentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStudentFormError(null);

    if (!newStudentData.studentName || !newStudentData.studentNisn) {
      setStudentFormError('Nama lengkap siswa dan NISN wajib diisi.');
      return;
    }
    if (!newStudentData.guardianName) {
      setStudentFormError('Nama wali murid wajib diisi.');
      return;
    }
    if (!newStudentData.studentEmail || !newStudentData.guardianEmail) {
      setStudentFormError('Email peserta didik dan email wali murid wajib diisi.');
      return;
    }
    if (newStudentData.studentEmail.toLowerCase().trim() === newStudentData.guardianEmail.toLowerCase().trim()) {
      setStudentFormError('Email peserta didik dan email wali murid harus BERBEDA.');
      return;
    }
    if (newStudentData.studentPassword.length < 6 || newStudentData.guardianPassword.length < 6) {
      setStudentFormError('Password peserta didik dan wali murid masing-masing minimal 6 karakter.');
      return;
    }

    setIsSubmittingStudent(true);
    try {
      await registerStudentAndGuardian({
        studentName: newStudentData.studentName,
        studentNisn: newStudentData.studentNisn,
        studentNis: newStudentData.studentNis || newStudentData.studentNisn,
        studentGender: newStudentData.studentGender,
        classId: newStudentData.classId,
        studentEmail: newStudentData.studentEmail,
        studentPassword: newStudentData.studentPassword,
        studentPhone: newStudentData.studentPhone || '0812-0000-0000',
        studentBirthDate: newStudentData.studentBirthDate || '2013-01-01',
        studentAddress: newStudentData.studentAddress || 'Indonesia',
        studentAvatarUrl: newStudentData.studentAvatarUrl,
        guardianName: newStudentData.guardianName,
        guardianRelationship: newStudentData.guardianRelationship,
        guardianEmail: newStudentData.guardianEmail,
        guardianPassword: newStudentData.guardianPassword,
        guardianPhone: newStudentData.guardianPhone || '0812-0000-0000',
        guardianOccupation: newStudentData.guardianOccupation || 'Karyawan',
        guardianAddress: newStudentData.guardianAddress || 'Indonesia',
        guardianAvatarUrl: newStudentData.guardianAvatarUrl,
      });

      setShowAddStudentModal(false);
      setNewStudentData(initialStudentFormData);
    } catch (err: any) {
      setStudentFormError(err.message || 'Gagal mendaftarkan akun siswa & wali ke Firebase.');
    } finally {
      setIsSubmittingStudent(false);
    }
  };

  const handleCreateInvoiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetStudent = students.find((s) => s.id === newInvData.studentId);
    if (!targetStudent) return;

    createInvoice({
      invoiceNumber: `SPP/${new Date().getFullYear()}/${String(new Date().getMonth() + 1).padStart(2, '0')}/${Math.floor(
        Math.random() * 90000 + 10000
      )}`,
      studentId: targetStudent.id,
      studentName: targetStudent.name,
      className: targetStudent.className,
      guardianId: targetStudent.guardianId,
      guardianName: targetStudent.guardianName,
      title: newInvData.title,
      description: newInvData.description,
      month: newInvData.month,
      amount: Number(newInvData.amount),
      dueDate: newInvData.dueDate,
    });

    setShowCreateInvoiceModal(false);
  };

  const handleCreateAnnouncementSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnnData.title || !newAnnData.content) return;
    createAnnouncement(newAnnData);
    setShowAnnModal(false);
    setNewAnnData({
      title: '',
      content: '',
      category: 'Akademik',
      targetRole: 'SEMUA',
      authorName: 'Tata Usaha Sekolah',
    });
  };

  // Handle Add Teacher (Requirement 1)
  const handleAddTeacherSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTeacherFormError(null);

    if (!newTeacherData.name || !newTeacherData.email) {
      setTeacherFormError('Nama lengkap dan email guru wajib diisi.');
      return;
    }
    if (newTeacherData.password.length < 6) {
      setTeacherFormError('Password akun minimal 6 karakter sesuai standar Firebase Authentication.');
      return;
    }

    setIsSubmittingTeacher(true);
    try {
      await registerSingleUser({
        name: newTeacherData.name,
        email: newTeacherData.email,
        password: newTeacherData.password,
        role: 'GURU',
        phone: newTeacherData.phone || '0812-0000-0000',
        nip: newTeacherData.nip,
        subjects: newTeacherData.subjects
          ? newTeacherData.subjects.split(',').map((s) => s.trim()).filter(Boolean)
          : ['Matematika'],
        homeroomClassId: newTeacherData.homeroomClassId || undefined,
      });

      setShowAddTeacherModal(false);
      setNewTeacherData(initialTeacherFormData);
      showToast(
        'success',
        'Guru Berhasil Ditambahkan',
        `Data dewan guru ${newTeacherData.name} tersimpan dan akun Firebase Auth aktif.`
      );
    } catch (err: any) {
      setTeacherFormError(err.message || 'Gagal mendaftarkan data guru.');
    } finally {
      setIsSubmittingTeacher(false);
    }
  };

  const handleOpenEditTeacher = (teacher: Teacher) => {
    setEditingTeacher(teacher);
    setEditTeacherData({
      name: teacher.name,
      nip: teacher.nip || '',
      phone: teacher.phone || '',
      subjects: teacher.subjects ? teacher.subjects.join(', ') : '',
      homeroomClassId: teacher.homeroomClassId || '',
    });
  };

  const handleEditTeacherSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTeacher) return;

    setIsSubmittingEditTeacher(true);
    try {
      const subjectsArray = editTeacherData.subjects
        ? editTeacherData.subjects.split(',').map((s) => s.trim()).filter(Boolean)
        : editingTeacher.subjects;

      const targetClass = classes.find((c) => c.id === editTeacherData.homeroomClassId);

      await updateTeacher(editingTeacher.id, {
        name: editTeacherData.name,
        nip: editTeacherData.nip,
        phone: editTeacherData.phone,
        subjects: subjectsArray,
        homeroomClassId: editTeacherData.homeroomClassId || undefined,
        homeroomClassName: targetClass ? targetClass.name : undefined,
      });

      setEditingTeacher(null);
      showToast('success', 'Data Guru Diperbarui', `Perubahan data ${editTeacherData.name} tersimpan di Firestore.`);
    } catch (err: any) {
      showToast('error', 'Gagal Memperbarui Guru', err.message || 'Terjadi kesalahan sistem.');
    } finally {
      setIsSubmittingEditTeacher(false);
    }
  };

  const handleConfirmDeleteTeacher = async () => {
    if (!deletingTeacher) return;
    setIsDeletingTeacher(true);
    try {
      await deleteTeacher(deletingTeacher.id);
      await deleteUserAccount(deletingTeacher.id, 'GURU', deletingTeacher.email);
      setDeletingTeacher(null);
      showToast('info', 'Guru Dihapus', `Data ${deletingTeacher.name} telah dihapus dari sistem.`);
    } catch (err: any) {
      showToast('error', 'Gagal Menghapus Guru', err.message || 'Terjadi kesalahan.');
    } finally {
      setIsDeletingTeacher(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
              Hak Akses: Administrator Sekolah
            </span>
            <span className="text-xs text-slate-400 font-mono">TU & Kepala Sekolah</span>
          </div>
          <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 mt-1">
            Pusat Kendali Administrasi & SIAKAD
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Kelola data master siswa, dewan guru, keuangan SPP, serta audit log aktivitas.
          </p>
        </div>

        <div className="flex gap-2">
          {activeTab === 'guru' ? (
            <button
              onClick={() => setShowAddTeacherModal(true)}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
            >
              <UserPlus className="w-4 h-4" />
              <span>Tambah Guru</span>
            </button>
          ) : (
            <button
              onClick={() => setShowAddStudentModal(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Siswa</span>
            </button>
          )}
          <button
            onClick={() => setShowCreateInvoiceModal(true)}
            className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Terbitkan SPP</span>
          </button>
        </div>
      </div>

      {/* Nav Tabs (Only shown if not inside vertical sidebar) */}
      {!activeTabProp && (
        <div className="flex overflow-x-auto gap-2 pb-1 border-b border-slate-200">
          {[
            { id: 'statistik', label: 'Statistik & Ringkasan', icon: Sparkles },
            { id: 'siswa', label: `Manajemen Siswa (${totalStudents})`, icon: GraduationCap },
            { id: 'guru', label: `Guru & Kelas (${totalTeachers})`, icon: Users },
            { id: 'spp', label: `Monitoring SPP & Gateway`, icon: CreditCard },
            { id: 'pengumuman', label: 'Pengumuman Sekolah', icon: Bell },
            { id: 'audit', label: 'Audit Log & Keamanan', icon: ShieldCheck },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs md:text-sm font-bold whitespace-nowrap transition cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-blue-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* TAB 1: STATISTIK */}
      {activeTab === 'statistik' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs">
              <span className="text-xs font-bold text-slate-400 uppercase">Total Siswa Aktif</span>
              <div className="text-3xl font-black text-slate-900 mt-1">{totalStudents}</div>
              <div className="text-[11px] text-emerald-600 font-bold mt-1">100% Terdaftar NISN</div>
            </div>
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs">
              <span className="text-xs font-bold text-slate-400 uppercase">Dewan Guru</span>
              <div className="text-3xl font-black text-slate-900 mt-1">{totalTeachers}</div>
              <div className="text-[11px] text-blue-600 font-bold mt-1">{totalClasses} Rombel Kelas</div>
            </div>
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs">
              <span className="text-xs font-bold text-slate-400 uppercase">SPP Belum Lunas</span>
              <div className="text-2xl font-black text-rose-600 mt-1">
                Rp {unpaidTotalAmount.toLocaleString('id-ID')}
              </div>
              <div className="text-[11px] text-rose-500 font-bold mt-1">{unpaidInvoices.length} Tagihan Berjalan</div>
            </div>
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs">
              <span className="text-xs font-bold text-slate-400 uppercase">Penerimaan Terverifikasi</span>
              <div className="text-2xl font-black text-emerald-600 mt-1">
                Rp {paidTotalAmount.toLocaleString('id-ID')}
              </div>
              <div className="text-[11px] text-emerald-600 font-bold mt-1">Rekonsiliasi 100% Klop</div>
            </div>
          </div>

          {/* Recent audit activity & Payment reconciliation summary */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-extrabold text-base text-slate-900">Transaksi Pembayaran Terkini</h3>
                <span className="text-xs font-mono text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded">
                  Settlement Gateway
                </span>
              </div>
              <div className="space-y-3">
                {transactions.slice(0, 3).map((trx) => (
                  <div key={trx.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex justify-between items-center text-xs">
                    <div>
                      <div className="font-bold text-slate-900">{trx.studentName}</div>
                      <div className="text-[11px] text-slate-500">{trx.invoiceNumber} • {trx.paymentMethod}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-extrabold text-emerald-600 font-mono">
                        +Rp {trx.amount.toLocaleString('id-ID')}
                      </div>
                      <div className="text-[10px] text-slate-400">{trx.verifiedAt}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="font-extrabold text-base text-slate-900">Aktivitas Audit Log Terakhir</h3>
                <button
                  onClick={() => setActiveTab('audit')}
                  className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                >
                  Lihat Semua
                </button>
              </div>
              <div className="space-y-3">
                {auditLogs.slice(0, 3).map((log) => (
                  <div key={log.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-slate-800">{log.action}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{log.timestamp}</span>
                    </div>
                    <div className="text-[11px] text-slate-600">{log.details}</div>
                    <div className="text-[10px] text-slate-400 flex justify-between pt-1">
                      <span>Oleh: {log.actorName}</span>
                      <span className="font-mono">IP: {log.ipAddress}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MANAJEMEN SISWA */}
      {activeTab === 'siswa' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Data Pokok Siswa</h3>
              <p className="text-xs text-slate-500 mt-0.5">Kelola identitas siswa, kelas, dan relasi wali murid.</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari nama atau NISN..."
                  value={searchStudent}
                  onChange={(e) => setSearchStudent(e.target.value)}
                  className="pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <select
                value={filterClass}
                onChange={(e) => setFilterClass(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-semibold outline-none"
              >
                <option value="ALL">Semua Kelas</option>
                {classes.map((cls) => (
                  <option key={cls.id} value={cls.id}>{cls.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-y border-slate-200">
                <tr>
                  <th className="py-3 px-4">Nama Siswa</th>
                  <th className="py-3 px-4">NISN / NIS</th>
                  <th className="py-3 px-4">Kelas</th>
                  <th className="py-3 px-4">Wali Murid (Relasi 1-ke-1)</th>
                  <th className="py-3 px-4">Email Siswa (Login)</th>
                  <th className="py-3 px-4">Kontak Telepon</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      Belum ada data siswa. Klik &quot;Tambah Siswa&quot; untuk mendaftarkan akun siswa &amp; wali baru.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((st) => (
                    <tr key={st.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-4 font-bold text-slate-900 flex items-center gap-2">
                        <img
                          src={st.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80'}
                          alt={st.name}
                          className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
                        />
                        <div>
                          <span>{st.name}</span>
                          <span className="block text-[10px] text-slate-400 font-normal">
                            {st.gender === 'L' ? 'Laki-laki' : 'Perempuan'}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-600 font-semibold">{st.nisn}</td>
                      <td className="py-3.5 px-4">
                        <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-700 font-bold text-[10px]">
                          {st.className}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800">{st.guardianName}</div>
                        <div className="flex items-center gap-1 mt-0.5">
                          <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                            1 Wali = 1 Siswa
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">{st.guardianEmail}</span>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-600 text-[11px]">{st.email || '-'}</td>
                      <td className="py-3.5 px-4 text-slate-500 font-mono">{st.phone}</td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => {
                            if (window.confirm(`Hapus data peserta didik ${st.name} beserta akun wali terkait?`)) {
                              deleteStudent(st.id);
                            }
                          }}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                          title="Hapus data siswa"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: MANAJEMEN GURU & ROMBEL KELAS (Requirement 1) */}
      {activeTab === 'guru' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                    Total: {teachers.length} Dewan Guru
                  </span>
                  <span className="text-xs text-slate-400 font-mono">
                    {classes.length} Rombongan Belajar
                  </span>
                </div>
                <h3 className="text-lg md:text-xl font-extrabold text-slate-900 mt-1">
                  Manajemen Guru &amp; Rombel Kelas
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Daftarkan tenaga pendidik baru, sesuaikan mata pelajaran, atur rombel wali kelas, serta edit atau hapus profil guru.
                </p>
              </div>

              <button
                onClick={() => setShowAddTeacherModal(true)}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer shadow-xs self-start sm:self-auto"
              >
                <UserPlus className="w-4 h-4" />
                <span>Tambah Guru</span>
              </button>
            </div>

            {/* Grid of Teachers */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {teachers.length === 0 ? (
                <div className="col-span-full py-12 text-center text-slate-400 bg-slate-50 rounded-2xl border border-slate-200">
                  <Users className="w-8 h-8 mx-auto text-slate-300 mb-2" />
                  <p className="font-bold text-slate-700">Belum ada data guru terdaftar.</p>
                  <p className="text-xs text-slate-500 mt-1">
                    Klik tombol &quot;Tambah Guru&quot; di atas untuk mendaftarkan akun dewan guru ke Firebase.
                  </p>
                </div>
              ) : (
                teachers.map((tch) => (
                  <div key={tch.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 flex flex-col justify-between">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <img
                            src={tch.avatarUrl || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80'}
                            alt={tch.name}
                            className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                          />
                          <div>
                            <h4 className="text-xs font-extrabold text-slate-900 leading-tight">{tch.name}</h4>
                            <div className="text-[10px] text-slate-400 font-mono mt-0.5">
                              NIP: {tch.nip || '-'}
                            </div>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-indigo-100 text-indigo-700 border border-indigo-200 shrink-0">
                          GURU
                        </span>
                      </div>

                      <div className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-200">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400 text-[11px]">Mata Pelajaran:</span>
                          <span className="font-bold text-slate-800 text-right">{tch.subjects.join(', ')}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400 text-[11px]">Wali Kelas:</span>
                          <span className={`font-bold ${tch.homeroomClassName ? 'text-blue-600' : 'text-slate-400 italic'}`}>
                            {tch.homeroomClassName || 'Bukan Wali Kelas'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400 text-[11px]">Email Login:</span>
                          <span className="font-mono text-slate-700 text-[11px] truncate max-w-[170px]">{tch.email}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400 text-[11px]">Telepon:</span>
                          <span className="text-slate-700 text-[11px] font-mono">{tch.phone || '-'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
                      <button
                        onClick={() => handleOpenEditTeacher(tch)}
                        className="px-2.5 py-1.5 bg-white hover:bg-slate-100 border border-slate-200 text-blue-700 rounded-lg text-xs font-bold flex items-center gap-1 transition cursor-pointer"
                        title="Edit data guru"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => setDeletingTeacher(tch)}
                        className="px-2.5 py-1.5 bg-white hover:bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-xs font-bold flex items-center gap-1 transition cursor-pointer"
                        title="Hapus data guru"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Section: Pengelolaan Rombongan Belajar (Rombel Kelas) */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-100">
              <div>
                <h4 className="text-base font-extrabold text-slate-900">
                  Pengelolaan Rombongan Belajar (Rombel Kelas)
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Daftar kelas aktif dan penetapan wali kelas yang bertugas mendampingi peserta didik.
                </p>
              </div>
              <span className="text-xs font-mono font-bold text-slate-500">
                Tahun Ajaran 2026/2027
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-y border-slate-200">
                  <tr>
                    <th className="py-3 px-4">Nama Rombel</th>
                    <th className="py-3 px-4">Tingkat</th>
                    <th className="py-3 px-4">Wali Kelas Bertugas</th>
                    <th className="py-3 px-4">Total Siswa Aktif</th>
                    <th className="py-3 px-4">Tindakan Penugasan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {classes.map((cls) => {
                    const currentHomeroom = teachers.find((t) => t.homeroomClassId === cls.id);
                    const classStudents = students.filter((s) => s.classId === cls.id);

                    return (
                      <tr key={cls.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-3.5 px-4 font-bold text-slate-900">{cls.name}</td>
                        <td className="py-3.5 px-4">
                          <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold text-[10px]">
                            Kelas {cls.grade}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          {currentHomeroom ? (
                            <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                              <UserCheck className="w-3.5 h-3.5 text-blue-600" />
                              <span>{currentHomeroom.name}</span>
                            </div>
                          ) : (
                            <span className="text-amber-600 italic font-semibold">
                              Belum ditentukan
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-slate-700 font-mono">
                          {classStudents.length} Siswa
                        </td>
                        <td className="py-3.5 px-4">
                          <select
                            value={currentHomeroom?.id || ''}
                            onChange={async (e) => {
                              const newTeacherId = e.target.value;
                              try {
                                if (currentHomeroom) {
                                  await updateTeacher(currentHomeroom.id, {
                                    homeroomClassId: undefined,
                                    homeroomClassName: undefined,
                                  });
                                }
                                if (newTeacherId) {
                                  await updateTeacher(newTeacherId, {
                                    homeroomClassId: cls.id,
                                    homeroomClassName: cls.name,
                                  });
                                }
                                showToast('success', 'Wali Kelas Diperbarui', `Penugasan wali kelas ${cls.name} berhasil.`);
                              } catch (err: any) {
                                showToast('error', 'Gagal Memperbarui Penugasan', err.message);
                              }
                            }}
                            className="p-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold outline-none focus:ring-1 focus:ring-blue-500"
                          >
                            <option value="">-- Pilih Guru Wali Kelas --</option>
                            {teachers.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.name}
                              </option>
                            ))}
                          </select>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB KHUSUS ADMIN: MANAJEMEN JADWAL PELAJARAN (Ketentuan 8) */}
      {activeTab === 'jadwal' && (
        <ScheduleManagement />
      )}

      {/* TAB KHUSUS ADMIN: PENDAFTARAN & PENGELOLAAN ROLE PENGGUNA (Ketentuan 6) */}
      {activeTab === 'pengguna' && (
        <UserRoleManagement
          onNavigateToStudentRegister={() => {
            setActiveTab('siswa');
            setShowAddStudentModal(true);
          }}
        />
      )}

      {/* TAB 4: SPP & MONITORING GATEWAY */}
      {activeTab === 'spp' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                Monitoring Tagihan & Rekonsiliasi SPP
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Status pembayaran diverifikasi melalui idempotent signature webhook (anti-manipulasi manual).
              </p>
            </div>
            <button
              onClick={() => setShowCreateInvoiceModal(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Terbitkan Tagihan Baru</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-y border-slate-200">
                <tr>
                  <th className="py-3 px-4">No. Tagihan</th>
                  <th className="py-3 px-4">Nama Siswa</th>
                  <th className="py-3 px-4">Kelas</th>
                  <th className="py-3 px-4">Bulan</th>
                  <th className="py-3 px-4">Nominal</th>
                  <th className="py-3 px-4">Jatuh Tempo</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Metode Bayar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-800">{inv.invoiceNumber}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">{inv.studentName}</td>
                    <td className="py-3.5 px-4 text-slate-600">{inv.className}</td>
                    <td className="py-3.5 px-4 text-slate-600">{inv.month}</td>
                    <td className="py-3.5 px-4 font-mono font-black text-slate-900">
                      Rp {inv.amount.toLocaleString('id-ID')}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-500">{inv.dueDate}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                          inv.status === 'PAID'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {inv.status === 'PAID' ? 'LUNAS SAH' : 'BELUM DIBAYAR'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500">
                      {inv.paymentMethod ? (
                        <span className="text-[11px] font-semibold text-emerald-700">
                          {inv.paymentMethod}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">Menunggu bayar</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: PENGUMUMAN */}
      {activeTab === 'pengumuman' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Pengumuman & Surat Edaran</h3>
              <p className="text-xs text-slate-500 mt-0.5">Kelola siaran pesan ke seluruh wali murid dan dewan guru.</p>
            </div>
            <button
              onClick={() => setShowAnnModal(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Buat Pengumuman</span>
            </button>
          </div>

          <div className="space-y-4">
            {announcements.map((ann) => (
              <div key={ann.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-700">
                      {ann.category}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                      Target: {ann.targetRole}
                    </span>
                  </div>
                  <span className="text-xs text-slate-400">{ann.publishedAt}</span>
                </div>
                <h4 className="text-base font-extrabold text-slate-900">{ann.title}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{ann.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB KHUSUS ADMIN: PEMBERSIHAN DATA LAMA (Ketentuan 5) */}
      {activeTab === 'pembersihan' && (
        <CleanDataManagement />
      )}

      {/* TAB 6: AUDIT LOG */}
      {activeTab === 'audit' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-5">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Audit Trail & Rekam Jejak Sistem</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Setiap perubahan nilai, presensi, penerbitan tagihan, dan settlement payment gateway tercatat tidak dapat dihapus.
              </p>
            </div>
            <div className="px-3 py-1 rounded-xl bg-slate-100 text-slate-700 text-xs font-mono font-bold">
              Total {auditLogs.length} Records
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-y border-slate-200">
                <tr>
                  <th className="py-3 px-4">Waktu (WIB)</th>
                  <th className="py-3 px-4">Aktor Pengguna</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Aksi</th>
                  <th className="py-3 px-4">Rincian Operasi</th>
                  <th className="py-3 px-4 font-mono">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono">
                {auditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4 text-slate-500 text-[11px]">{log.timestamp}</td>
                    <td className="py-3.5 px-4 font-sans font-bold text-slate-900">{log.actorName}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-bold text-[10px]">
                        {log.actorRole}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-blue-700">{log.action}</td>
                    <td className="py-3.5 px-4 font-sans text-slate-600 max-w-sm truncate">{log.details}</td>
                    <td className="py-3.5 px-4 text-slate-400 text-[11px]">{log.ipAddress}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal: Pendaftaran Terpadu Peserta Didik & Wali Murid (Ketentuan 6 & 7) */}
      {showAddStudentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[92vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    Pendaftaran Terpadu: Siswa &amp; Wali Murid (1-ke-1)
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Otomatis membuat 2 akun terpisah di Firebase Auth dan menghubungkannya 1-ke-1 di Cloud Firestore.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowAddStudentModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddStudentSubmit} className="space-y-5">
              {/* SECTION A: DATA PESERTA DIDIK */}
              <div className="p-4 rounded-2xl bg-slate-50/70 border border-slate-200 space-y-3">
                <div className="flex items-center justify-between pb-1 border-b border-slate-200/60">
                  <span className="text-xs font-extrabold text-blue-800 flex items-center gap-1.5">
                    <GraduationCap className="w-4 h-4 text-blue-600" />
                    <span>A. Identitas Peserta Didik</span>
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-700">
                    Role: SISWA
                  </span>
                </div>

                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1">Nama Lengkap Siswa *</label>
                  <input
                    type="text"
                    required
                    placeholder="misal: Muhammad Hafiz Al-Ghifari"
                    value={newStudentData.studentName}
                    onChange={(e) => setNewStudentData({ ...newStudentData, studentName: e.target.value })}
                    className="w-full p-2.5 bg-white border rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">NISN (10 Digit) *</label>
                    <input
                      type="text"
                      required
                      placeholder="0098123456"
                      value={newStudentData.studentNisn}
                      onChange={(e) => setNewStudentData({ ...newStudentData, studentNisn: e.target.value })}
                      className="w-full p-2.5 bg-white border rounded-xl text-xs font-mono outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">Rombel Kelas *</label>
                    <select
                      value={newStudentData.classId}
                      onChange={(e) => setNewStudentData({ ...newStudentData, classId: e.target.value })}
                      className="w-full p-2.5 bg-white border rounded-xl text-xs font-bold outline-none"
                    >
                      {classes.map((cls) => (
                        <option key={cls.id} value={cls.id}>{cls.name}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">Jenis Kelamin *</label>
                    <select
                      value={newStudentData.studentGender}
                      onChange={(e) => setNewStudentData({ ...newStudentData, studentGender: e.target.value as any })}
                      className="w-full p-2.5 bg-white border rounded-xl text-xs font-bold outline-none"
                    >
                      <option value="L">Laki-laki (L)</option>
                      <option value="P">Perempuan (P)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">Email Siswa (Gmail) *</label>
                    <input
                      type="email"
                      required
                      placeholder="hafiz.siswa@gmail.com"
                      value={newStudentData.studentEmail}
                      onChange={(e) => setNewStudentData({ ...newStudentData, studentEmail: e.target.value })}
                      className="w-full p-2.5 bg-white border rounded-xl text-xs font-mono outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">Password Siswa (min 6 char) *</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="••••••••"
                      value={newStudentData.studentPassword}
                      onChange={(e) => setNewStudentData({ ...newStudentData, studentPassword: e.target.value })}
                      className="w-full p-2.5 bg-white border rounded-xl text-xs font-mono outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <ImageUpload
                    label="Foto Resmi Siswa (Cloudinary dr3evkwcu - sistem siakad parenting):"
                    folder="siakad/students"
                    currentImageUrl={newStudentData.studentAvatarUrl}
                    onUploadSuccess={(url) => setNewStudentData({ ...newStudentData, studentAvatarUrl: url })}
                    onRemove={() => setNewStudentData({ ...newStudentData, studentAvatarUrl: '' })}
                  />
                </div>
              </div>

              {/* SECTION B: DATA WALI MURID */}
              <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-200/90 space-y-3">
                <div className="flex items-center justify-between pb-1 border-b border-emerald-200/70">
                  <span className="text-xs font-extrabold text-emerald-800 flex items-center gap-1.5">
                    <HeartHandshake className="w-4 h-4 text-emerald-600" />
                    <span>B. Identitas Wali Murid (Relasi Khusus 1-ke-1)</span>
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    Role: WALI
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">Nama Lengkap Wali *</label>
                    <input
                      type="text"
                      required
                      placeholder="misal: Ir. H. Rahmat Hidayat"
                      value={newStudentData.guardianName}
                      onChange={(e) => setNewStudentData({ ...newStudentData, guardianName: e.target.value })}
                      className="w-full p-2.5 bg-white border rounded-xl text-xs outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">Hubungan Keluarga *</label>
                    <select
                      value={newStudentData.guardianRelationship}
                      onChange={(e) => setNewStudentData({ ...newStudentData, guardianRelationship: e.target.value as any })}
                      className="w-full p-2.5 bg-white border rounded-xl text-xs font-bold outline-none"
                    >
                      <option value="Ayah">Ayah Kandung</option>
                      <option value="Ibu">Ibu Kandung</option>
                      <option value="Wali">Wali Resmi</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">
                      Email Wali Murid (Harus Berbeda dengan Siswa) *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="rahmat.wali@gmail.com"
                      value={newStudentData.guardianEmail}
                      onChange={(e) => setNewStudentData({ ...newStudentData, guardianEmail: e.target.value })}
                      className="w-full p-2.5 bg-white border rounded-xl text-xs font-mono outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">Password Wali (min 6 char) *</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="••••••••"
                      value={newStudentData.guardianPassword}
                      onChange={(e) => setNewStudentData({ ...newStudentData, guardianPassword: e.target.value })}
                      className="w-full p-2.5 bg-white border rounded-xl text-xs font-mono outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">Nomor WhatsApp / HP *</label>
                    <input
                      type="text"
                      placeholder="0812-3456-7890"
                      value={newStudentData.guardianPhone}
                      onChange={(e) => setNewStudentData({ ...newStudentData, guardianPhone: e.target.value })}
                      className="w-full p-2.5 bg-white border rounded-xl text-xs outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-1">Pekerjaan</label>
                    <input
                      type="text"
                      placeholder="misal: Pegawai Negeri / Wiraswasta"
                      value={newStudentData.guardianOccupation}
                      onChange={(e) => setNewStudentData({ ...newStudentData, guardianOccupation: e.target.value })}
                      className="w-full p-2.5 bg-white border rounded-xl text-xs outline-none"
                    />
                  </div>
                </div>

                <div>
                  <ImageUpload
                    label="Foto Profil Wali Murid (Cloudinary dr3evkwcu):"
                    folder="siakad/guardians"
                    currentImageUrl={newStudentData.guardianAvatarUrl}
                    onUploadSuccess={(url) => setNewStudentData({ ...newStudentData, guardianAvatarUrl: url })}
                    onRemove={() => setNewStudentData({ ...newStudentData, guardianAvatarUrl: '' })}
                  />
                </div>
              </div>

              {/* Security Rule Notice */}
              <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-[11px] flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0" />
                <span>
                  <strong>Aturan Relasi Terproteksi:</strong> Satu akun wali murid hanya dapat memantau satu akun peserta didik. Hak akses dibatasi melalui Firestore Security Rules.
                </span>
              </div>

              {studentFormError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-bold">
                  {studentFormError}
                </div>
              )}

              {/* Buttons */}
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddStudentModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingStudent}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer flex items-center gap-2 disabled:opacity-50"
                >
                  {isSubmittingStudent && <Sparkles className="w-3.5 h-3.5 animate-spin" />}
                  <span>Daftarkan Siswa &amp; Wali ke Firebase</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Terbitkan Tagihan SPP */}
      {showCreateInvoiceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-base font-extrabold text-slate-900">Terbitkan Tagihan SPP Baru</h3>
            <form onSubmit={handleCreateInvoiceSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Pilih Siswa</label>
                <select
                  value={newInvData.studentId}
                  onChange={(e) => setNewInvData({ ...newInvData, studentId: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs outline-none"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name} ({s.className}) - Wali: {s.guardianName}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Judul Tagihan</label>
                <input
                  type="text"
                  required
                  value={newInvData.title}
                  onChange={(e) => setNewInvData({ ...newInvData, title: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Nominal (Rp)</label>
                  <input
                    type="number"
                    required
                    value={newInvData.amount}
                    onChange={(e) => setNewInvData({ ...newInvData, amount: Number(e.target.value) })}
                    className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-mono outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Jatuh Tempo</label>
                  <input
                    type="date"
                    required
                    value={newInvData.dueDate}
                    onChange={(e) => setNewInvData({ ...newInvData, dueDate: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs outline-none"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateInvoiceModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs"
                >
                  Terbitkan Tagihan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Buat Pengumuman */}
      {showAnnModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-base font-extrabold text-slate-900">Buat Siaran Pengumuman Baru</h3>
            <form onSubmit={handleCreateAnnouncementSubmit} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Judul Pengumuman</label>
                <input
                  type="text"
                  required
                  placeholder="misal: Libur Khusus Hari Guru Nasional"
                  value={newAnnData.title}
                  onChange={(e) => setNewAnnData({ ...newAnnData, title: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Kategori</label>
                  <select
                    value={newAnnData.category}
                    onChange={(e) => setNewAnnData({ ...newAnnData, category: e.target.value as any })}
                    className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs outline-none"
                  >
                    <option value="Akademik">Akademik</option>
                    <option value="Administrasi">Administrasi</option>
                    <option value="Kegiatan">Kegiatan</option>
                    <option value="Darurat">Darurat</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Sasaran Pengguna</label>
                  <select
                    value={newAnnData.targetRole}
                    onChange={(e) => setNewAnnData({ ...newAnnData, targetRole: e.target.value as any })}
                    className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs outline-none"
                  >
                    <option value="SEMUA">Semua Pengguna</option>
                    <option value="WALI">Wali Murid</option>
                    <option value="GURU">Dewan Guru</option>
                    <option value="SISWA">Siswa</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Isi Lengkap Pesan</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Tuliskan detail surat edaran atau informasi kegiatan..."
                  value={newAnnData.content}
                  onChange={(e) => setNewAnnData({ ...newAnnData, content: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAnnModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs"
                >
                  Siarkan Pengumuman
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 1: FORMULIR DATA GURU / TAMBAH GURU (Requirement 1) */}
      {showAddTeacherModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    Formulir Registrasi Dewan Guru Baru
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Mendaftarkan akun pendidik ke Firebase Authentication &amp; Cloud Firestore.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowAddTeacherModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddTeacherSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Nama Lengkap &amp; Gelar Akademik *
                </label>
                <input
                  type="text"
                  required
                  placeholder="misal: Drs. H. Ahmad Fauzi, M.Pd."
                  value={newTeacherData.name}
                  onChange={(e) => setNewTeacherData({ ...newTeacherData, name: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    NIP (Nomor Induk Pegawai)
                  </label>
                  <input
                    type="text"
                    placeholder="19820315 200501 1 004"
                    value={newTeacherData.nip}
                    onChange={(e) => setNewTeacherData({ ...newTeacherData, nip: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-mono outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Jenis Kelamin *
                  </label>
                  <select
                    value={newTeacherData.gender}
                    onChange={(e) => setNewTeacherData({ ...newTeacherData, gender: e.target.value as any })}
                    className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold outline-none"
                  >
                    <option value="L">Laki-laki (L)</option>
                    <option value="P">Perempuan (P)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Email Akun Guru (Digunakan untuk Login Firebase) *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="email"
                    required
                    placeholder="nama.guru@gmail.com"
                    value={newTeacherData.email}
                    onChange={(e) => setNewTeacherData({ ...newTeacherData, email: e.target.value })}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border rounded-xl text-xs font-mono outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Password Akun (Minimal 6 Karakter) *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="password"
                    required
                    minLength={6}
                    placeholder="••••••••"
                    value={newTeacherData.password}
                    onChange={(e) => setNewTeacherData({ ...newTeacherData, password: e.target.value })}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border rounded-xl text-xs font-mono outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Nomor WhatsApp / HP
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                    <input
                      type="text"
                      placeholder="0812-xxxx-xxxx"
                      value={newTeacherData.phone}
                      onChange={(e) => setNewTeacherData({ ...newTeacherData, phone: e.target.value })}
                      className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border rounded-xl text-xs outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Mata Pelajaran yang Diampu *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Matematika, IPA"
                    value={newTeacherData.subjects}
                    onChange={(e) => setNewTeacherData({ ...newTeacherData, subjects: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Penempatan Rombel Wali Kelas
                </label>
                <select
                  value={newTeacherData.homeroomClassId}
                  onChange={(e) => setNewTeacherData({ ...newTeacherData, homeroomClassId: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold outline-none"
                >
                  <option value="">-- Bukan Wali Kelas --</option>
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      Wali Kelas {cls.name} (Tingkat {cls.grade})
                    </option>
                  ))}
                </select>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  Guru yang ditugaskan sebagai wali kelas akan memiliki wewenang mengelola presensi dan rapor kelas tersebut.
                </span>
              </div>

              {teacherFormError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{teacherFormError}</span>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddTeacherModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingTeacher}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  {isSubmittingTeacher && <Sparkles className="w-3.5 h-3.5 animate-spin" />}
                  <span>Simpan Data Guru</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT DATA GURU */}
      {editingTeacher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center">
                  <Edit className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    Edit Data Dewan Guru
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Email: <span className="font-mono">{editingTeacher.email}</span>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEditingTeacher(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleEditTeacherSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Nama Lengkap Guru *
                </label>
                <input
                  type="text"
                  required
                  value={editTeacherData.name}
                  onChange={(e) => setEditTeacherData({ ...editTeacherData, name: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    NIP
                  </label>
                  <input
                    type="text"
                    value={editTeacherData.nip}
                    onChange={(e) => setEditTeacherData({ ...editTeacherData, nip: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-mono outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Nomor WhatsApp / HP
                  </label>
                  <input
                    type="text"
                    value={editTeacherData.phone}
                    onChange={(e) => setEditTeacherData({ ...editTeacherData, phone: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Mata Pelajaran yang Diampu (Pisahkan koma)
                </label>
                <input
                  type="text"
                  value={editTeacherData.subjects}
                  onChange={(e) => setEditTeacherData({ ...editTeacherData, subjects: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Penugasan Wali Kelas
                </label>
                <select
                  value={editTeacherData.homeroomClassId}
                  onChange={(e) => setEditTeacherData({ ...editTeacherData, homeroomClassId: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold outline-none"
                >
                  <option value="">Bukan Wali Kelas</option>
                  {classes.map((cls) => (
                    <option key={cls.id} value={cls.id}>
                      Wali Kelas {cls.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingTeacher(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingEditTeacher}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  {isSubmittingEditTeacher && <Sparkles className="w-3.5 h-3.5 animate-spin" />}
                  <span>Simpan Perubahan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: KONFIRMASI HAPUS GURU */}
      {deletingTeacher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Hapus Data Dewan Guru
                </h3>
                <p className="text-xs text-slate-500">Konfirmasi tindakan penghapusan akun.</p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500 font-bold">Nama Guru:</span>
                <span className="font-extrabold text-slate-900">{deletingTeacher.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-bold">NIP:</span>
                <span className="font-mono text-slate-700">{deletingTeacher.nip || '-'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-bold">Email Login:</span>
                <span className="font-mono text-slate-700">{deletingTeacher.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-bold">Mapel:</span>
                <span className="font-semibold text-slate-800">{deletingTeacher.subjects.join(', ')}</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-[11px] leading-relaxed">
              <strong>Perhatian:</strong> Akun guru akan dihapus dari Cloud Firestore dan daftar pengguna sistem. Akses login guru akan dicabut.
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingTeacher(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={isDeletingTeacher}
                onClick={handleConfirmDeleteTeacher}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                {isDeletingTeacher && <Sparkles className="w-3.5 h-3.5 animate-spin" />}
                <span>Ya, Hapus Data Guru</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
