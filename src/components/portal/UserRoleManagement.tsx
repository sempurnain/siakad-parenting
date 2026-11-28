import React, { useState } from 'react';
import { useSiakad } from '../../context/SiakadContext';
import { UserRole, Teacher, Student, Guardian } from '../../types/siakad';
import { validateEmailFormat } from '../../services/firebaseService';
import {
  ShieldCheck,
  UserPlus,
  Mail,
  KeyRound,
  CheckCircle2,
  AlertTriangle,
  Lock,
  User as UserIcon,
  GraduationCap,
  Users,
  Search,
  Filter,
  Sparkles,
  Edit,
  Trash2,
  X,
  Phone,
  BookOpen,
  UserCheck,
} from 'lucide-react';

interface AggregateUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
  details: string;
  status: string;
  nip?: string;
  nisn?: string;
  subjects?: string[];
  homeroomClassName?: string;
  studentName?: string;
  relationship?: string;
  classId?: string;
}

export const UserRoleManagement: React.FC<{ onNavigateToStudentRegister?: () => void }> = ({
  onNavigateToStudentRegister,
}) => {
  const {
    students,
    teachers,
    guardians,
    classes,
    firestoreUsers,
    currentUser,
    registerSingleUser,
    updateUserAccount,
    deleteUserAccount,
    updateTeacher,
    updateStudent,
    updateGuardian,
    resetPasswordEmail,
    showToast,
  } = useSiakad();

  const [activeTab, setActiveTab] = useState<'daftar' | 'matrix'>('daftar');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterRole, setFilterRole] = useState<string>('ALL');

  // Register User Modal
  const [isRegisterModalOpen, setIsRegisterModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'GURU' as UserRole,
    phone: '',
    nip: '',
    subjects: 'Matematika',
    homeroomClassId: 'CLS-7A',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Edit User Modal
  const [editingUser, setEditingUser] = useState<AggregateUser | null>(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    phone: '',
    nip: '',
    subjects: '',
    homeroomClassId: '',
    relationship: '',
  });
  const [isEditSubmitting, setIsEditSubmitting] = useState(false);

  // Delete User Confirmation Modal
  const [deletingUser, setDeletingUser] = useState<AggregateUser | null>(null);
  const [isDeleteSubmitting, setIsDeleteSubmitting] = useState(false);

  // Password reset modal
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [resetEmail, setResetEmail] = useState('');
  const [isResetting, setIsResetting] = useState(false);

  // Aggregate users from firestoreUsers, teachers, students, guardians, and system admins
  const aggregatedMap = new Map<string, AggregateUser>();

  // 1. Add Default Administrators
  const defaultAdmins: AggregateUser[] = [
    {
      id: 'USR-ADMIN-02',
      name: 'Kamil Sempurna',
      email: 'kmilsempurna@gmail.com',
      role: 'ADMIN',
      phone: '082332920552',
      details: 'Administrator & Pengelola Sistem Sekolah (Jl. Gajayana No. 50, Malang)',
      status: 'Aktif Terverifikasi',
    },
    {
      id: 'USR-ADMIN-01',
      name: 'Bpk. H. Supriyadi, M.M.',
      email: 'admin.siakad@gmail.com',
      role: 'ADMIN',
      phone: '082332920552',
      details: 'Kepala Tata Usaha & Administrator Utama',
      status: 'Aktif Terverifikasi',
    },
  ];
  defaultAdmins.forEach((adm) => aggregatedMap.set(adm.email.toLowerCase(), adm));

  // 2. Add from firestoreUsers
  firestoreUsers.forEach((u) => {
    if (u.email) {
      const emailKey = u.email.toLowerCase();
      let details = `${u.role} SIAKAD Parenting`;
      if (u.role === 'ADMIN') details = 'Administrator & Pengelola Sistem';
      if (u.role === 'GURU') details = 'Dewan Guru Pengampu Mata Pelajaran';
      if (u.role === 'WALI') details = 'Wali Murid Terdaftar';
      if (u.role === 'SISWA') details = 'Peserta Didik Terdaftar';

      aggregatedMap.set(emailKey, {
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        phone: u.phone || '-',
        details,
        status: 'Aktif Terverifikasi',
      });
    }
  });

  // 3. Merge Teachers
  teachers.forEach((t) => {
    if (t.email) {
      const emailKey = t.email.toLowerCase();
      aggregatedMap.set(emailKey, {
        id: t.id,
        name: t.name,
        email: t.email,
        role: 'GURU',
        phone: t.phone || '-',
        details: `NIP: ${t.nip || '-'} • Mapel: ${t.subjects?.join(', ') || '-'} • Wali Kelas: ${t.homeroomClassName || '-'}`,
        status: 'Aktif Terverifikasi',
        nip: t.nip,
        subjects: t.subjects,
        homeroomClassName: t.homeroomClassName,
      });
    }
  });

  // 4. Merge Students
  students.forEach((s) => {
    const studentEmail = s.email || `${s.nisn}@siswa.siakad.sch.id`;
    const emailKey = studentEmail.toLowerCase();
    aggregatedMap.set(emailKey, {
      id: s.id,
      name: s.name,
      email: studentEmail,
      role: 'SISWA',
      phone: s.phone || '-',
      details: `NISN: ${s.nisn} • ${s.className} • Wali: ${s.guardianName || 'Belum Terhubung'}`,
      status: 'Aktif Terverifikasi',
      nisn: s.nisn,
      classId: s.classId,
    });
  });

  // 5. Merge Guardians
  guardians.forEach((g) => {
    if (g.email) {
      const emailKey = g.email.toLowerCase();
      aggregatedMap.set(emailKey, {
        id: g.id,
        name: g.name,
        email: g.email,
        role: 'WALI',
        phone: g.phone || '-',
        details: `Wali dari: ${g.studentName || 'Peserta Didik'} (${g.relationship}) • Pekerjaan: ${g.occupation || '-'}`,
        status: 'Aktif Terverifikasi',
        studentName: g.studentName,
        relationship: g.relationship,
      });
    }
  });

  const allUsers = Array.from(aggregatedMap.values());

  // Counters
  const countAdmin = allUsers.filter((u) => u.role === 'ADMIN').length;
  const countGuru = allUsers.filter((u) => u.role === 'GURU').length;
  const countWali = allUsers.filter((u) => u.role === 'WALI').length;
  const countSiswa = allUsers.filter((u) => u.role === 'SISWA').length;

  const filteredUsers = allUsers.filter((u) => {
    const matchRole = filterRole === 'ALL' || u.role === filterRole;
    const matchQuery =
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.phone.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.details.toLowerCase().includes(searchQuery.toLowerCase());
    return matchRole && matchQuery;
  });

  // Registration handler
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!validateEmailFormat(formData.email)) {
      setErrorMessage('Format email harus valid (disarankan menggunakan alamat @gmail.com).');
      return;
    }

    if (formData.password.length < 6) {
      setErrorMessage('Password minimal 6 karakter sesuai standar keamanan Firebase Authentication.');
      return;
    }

    setIsSubmitting(true);
    try {
      if ((formData.role === 'SISWA' || formData.role === 'WALI') && onNavigateToStudentRegister) {
        setIsRegisterModalOpen(false);
        onNavigateToStudentRegister();
        showToast(
          'info',
          'Pendaftaran Siswa & Wali Murid',
          'Silakan gunakan formulir pendaftaran berpasangan 1-ke-1 untuk menjamin relasi akun tersinkronisasi di Firestore.'
        );
        return;
      }

      await registerSingleUser({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role,
        phone: formData.phone || '0812-0000-0000',
        nip: formData.nip,
        subjects: formData.subjects ? formData.subjects.split(',').map((s) => s.trim()) : ['Matematika'],
        homeroomClassId: formData.homeroomClassId,
      });

      setIsRegisterModalOpen(false);
      setFormData({
        name: '',
        email: '',
        password: '',
        role: 'GURU',
        phone: '',
        nip: '',
        subjects: 'Matematika',
        homeroomClassId: 'CLS-7A',
      });
    } catch (err: any) {
      setErrorMessage(err.message || 'Gagal mendaftarkan akun ke Firebase.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Open Edit Modal
  const handleOpenEdit = (user: AggregateUser) => {
    setEditingUser(user);
    setEditFormData({
      name: user.name,
      phone: user.phone === '-' ? '' : user.phone,
      nip: user.nip || '',
      subjects: user.subjects ? user.subjects.join(', ') : '',
      homeroomClassId: '',
      relationship: user.relationship || 'Wali',
    });
  };

  // Submit Edit Modal
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    setIsEditSubmitting(true);
    try {
      // 1. Update general user profile
      await updateUserAccount(editingUser.id, {
        name: editFormData.name,
        phone: editFormData.phone,
      });

      // 2. Role specific updates
      if (editingUser.role === 'GURU') {
        const teacherMatch = teachers.find(
          (t) => t.id === editingUser.id || t.email.toLowerCase() === editingUser.email.toLowerCase()
        );
        if (teacherMatch) {
          const subjectsArray = editFormData.subjects
            ? editFormData.subjects.split(',').map((s) => s.trim()).filter(Boolean)
            : teacherMatch.subjects;

          const targetClass = classes.find((c) => c.id === editFormData.homeroomClassId);

          await updateTeacher(teacherMatch.id, {
            name: editFormData.name,
            phone: editFormData.phone,
            nip: editFormData.nip || teacherMatch.nip,
            subjects: subjectsArray,
            homeroomClassId: editFormData.homeroomClassId || teacherMatch.homeroomClassId,
            homeroomClassName: targetClass ? targetClass.name : teacherMatch.homeroomClassName,
          });
        }
      } else if (editingUser.role === 'SISWA') {
        const studentMatch = students.find(
          (s) => s.id === editingUser.id || (s.email && s.email.toLowerCase() === editingUser.email.toLowerCase())
        );
        if (studentMatch) {
          await updateStudent(studentMatch.id, {
            name: editFormData.name,
            phone: editFormData.phone,
          });
        }
      } else if (editingUser.role === 'WALI') {
        const guardianMatch = guardians.find(
          (g) => g.id === editingUser.id || g.email.toLowerCase() === editingUser.email.toLowerCase()
        );
        if (guardianMatch) {
          await updateGuardian(guardianMatch.id, {
            name: editFormData.name,
            phone: editFormData.phone,
            relationship: editFormData.relationship as any,
          });
        }
      }

      setEditingUser(null);
      showToast('success', 'Perubahan Disimpan', `Profil akun ${editFormData.name} berhasil diperbarui di Firestore.`);
    } catch (err: any) {
      showToast('error', 'Gagal Memperbarui Akun', err.message || 'Terjadi kesalahan sistem.');
    } finally {
      setIsEditSubmitting(false);
    }
  };

  // Submit Delete
  const handleConfirmDelete = async () => {
    if (!deletingUser) return;
    setIsDeleteSubmitting(true);
    try {
      await deleteUserAccount(deletingUser.id, deletingUser.role, deletingUser.email);
      setDeletingUser(null);
    } catch (err: any) {
      showToast('error', 'Gagal Menghapus Akun', err.message || 'Terjadi kesalahan sistem.');
    } finally {
      setIsDeleteSubmitting(false);
    }
  };

  // Password reset email handler
  const handleSendResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateEmailFormat(resetEmail)) {
      showToast('error', 'Format Email Salah', 'Masukkan alamat Gmail yang valid.');
      return;
    }

    setIsResetting(true);
    try {
      await resetPasswordEmail(resetEmail);
      setIsResetModalOpen(false);
      setResetEmail('');
    } catch (err: any) {
      showToast('error', 'Gagal Kirim Reset Password', err.message);
    } finally {
      setIsResetting(false);
    }
  };

  const roleColors: Record<UserRole, { bg: string; text: string; border: string }> = {
    ADMIN: { bg: 'bg-rose-50', text: 'text-rose-700', border: 'border-rose-200' },
    GURU: { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200' },
    WALI: { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' },
    SISWA: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
              Firebase Auth &amp; Cloud Firestore
            </span>
            <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Role-Based Access Control (RBAC)
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 mt-1">
            Manajemen Seluruh Akun &amp; Role Pengguna
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Daftar lengkap seluruh pengguna sistem (Administrator, Dewan Guru, Wali Murid, Peserta Didik). Dilengkapi fitur filter role, pencarian nama/email, edit profil, serta penghapusan akun aman.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsResetModalOpen(true)}
            className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
          >
            <KeyRound className="w-4 h-4 text-slate-500" />
            <span>Reset Password</span>
          </button>

          <button
            onClick={() => setIsRegisterModalOpen(true)}
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer shadow-xs whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4" />
            <span>Tambah Akun Baru</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('daftar')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            activeTab === 'daftar'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Daftar Seluruh Pengguna ({allUsers.length})
        </button>
        <button
          onClick={() => setActiveTab('matrix')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            activeTab === 'matrix'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Matriks Hak Akses (RBAC)
        </button>
      </div>

      {activeTab === 'daftar' ? (
        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-2xs space-y-4">
          {/* Role Filter Pills */}
          <div className="flex flex-wrap items-center gap-2 pb-1">
            <button
              onClick={() => setFilterRole('ALL')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                filterRole === 'ALL'
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              Semua Akun ({allUsers.length})
            </button>
            <button
              onClick={() => setFilterRole('ADMIN')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                filterRole === 'ADMIN'
                  ? 'bg-rose-600 text-white shadow-xs'
                  : 'bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100'
              }`}
            >
              Administrator ({countAdmin})
            </button>
            <button
              onClick={() => setFilterRole('GURU')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                filterRole === 'GURU'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100'
              }`}
            >
              Dewan Guru ({countGuru})
            </button>
            <button
              onClick={() => setFilterRole('WALI')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                filterRole === 'WALI'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              Wali Murid ({countWali})
            </button>
            <button
              onClick={() => setFilterRole('SISWA')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                filterRole === 'SISWA'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100'
              }`}
            >
              Peserta Didik ({countSiswa})
            </button>
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Cari berdasarkan nama lengkap, alamat email, nomor telepon, atau relasi siswa..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-y border-slate-200">
                <tr>
                  <th className="py-3 px-4">Nama Lengkap</th>
                  <th className="py-3 px-4">Role Akses</th>
                  <th className="py-3 px-4">Email Login</th>
                  <th className="py-3 px-4">Nomor HP</th>
                  <th className="py-3 px-4">Rincian &amp; Relasi Siswa</th>
                  <th className="py-3 px-4">Status Akun</th>
                  <th className="py-3 px-4 text-center">Aksi Admin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-8 text-center text-slate-400">
                      Tidak ada pengguna yang cocok dengan kriteria pencarian atau filter role.
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((u) => {
                    const c = roleColors[u.role] || roleColors['WALI'];
                    const isSelf = Boolean(currentUser?.email && currentUser.email.toLowerCase() === u.email.toLowerCase());

                    return (
                      <tr key={u.id} className="hover:bg-slate-50/80 transition">
                        <td className="py-3.5 px-4">
                          <div className="font-bold text-slate-900">{u.name}</div>
                          {isSelf && (
                            <span className="text-[10px] text-blue-600 font-extrabold bg-blue-50 px-1.5 py-0.5 rounded">
                              Akun Anda (Aktif)
                            </span>
                          )}
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${c.bg} ${c.text} ${c.border}`}
                          >
                            {u.role}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-slate-700">{u.email}</td>
                        <td className="py-3.5 px-4 text-slate-500">{u.phone}</td>
                        <td className="py-3.5 px-4 text-slate-600 max-w-xs">{u.details}</td>
                        <td className="py-3.5 px-4">
                          <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                            {u.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => handleOpenEdit(u)}
                              className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition cursor-pointer"
                              title="Edit Profil Pengguna"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                setResetEmail(u.email);
                                setIsResetModalOpen(true);
                              }}
                              className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg transition cursor-pointer"
                              title="Kirim Reset Kata Sandi"
                            >
                              <KeyRound className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => setDeletingUser(u)}
                              disabled={isSelf}
                              className={`p-1.5 rounded-lg transition ${
                                isSelf
                                  ? 'text-slate-300 cursor-not-allowed'
                                  : 'text-rose-600 hover:bg-rose-50 cursor-pointer'
                              }`}
                              title={isSelf ? 'Tidak dapat menghapus akun sendiri' : 'Hapus Akun Pengguna'}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* RBAC MATRIX TAB */
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-4">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              Matriks Penugasan Hak Akses (Security Rules &amp; RBAC)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Seluruh batasan hak akses diterapkan pada validasi backend dan Firestore Security Rules.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border border-slate-200 rounded-2xl overflow-hidden">
              <thead className="bg-slate-100 text-slate-700 font-bold text-[11px]">
                <tr>
                  <th className="py-3 px-4">Fitur / Modul SIAKAD</th>
                  <th className="py-3 px-4 text-center text-rose-700">Admin</th>
                  <th className="py-3 px-4 text-center text-indigo-700">Guru</th>
                  <th className="py-3 px-4 text-center text-emerald-700">Wali Murid</th>
                  <th className="py-3 px-4 text-center text-blue-700">Peserta Didik</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {[
                  {
                    module: 'Pendaftaran Siswa & Wali Murid (1-ke-1)',
                    admin: 'Penuh (CRUD)',
                    guru: 'Hanya Baca',
                    wali: 'Hanya Baca Data Anak',
                    siswa: 'Hanya Baca Profil',
                  },
                  {
                    module: 'Manajemen Guru & Rombel Kelas',
                    admin: 'Penuh (Tambah/Edit/Hapus/Rombel)',
                    guru: 'Hanya Profil Sendiri',
                    wali: 'Tidak Berwenang',
                    siswa: 'Tidak Berwenang',
                  },
                  {
                    module: 'Manajemen Jadwal Pelajaran (Khusus Admin)',
                    admin: 'Penuh (Tambah/Ubah/Hapus/Cek Benturan)',
                    guru: 'Hanya Jadwal Mengajar',
                    wali: 'Hanya Jadwal Kelas Anak',
                    siswa: 'Hanya Jadwal Kelas',
                  },
                  {
                    module: 'Pengelolaan Seluruh Akun & Role Firebase',
                    admin: 'Penuh (Daftar/Edit/Hapus/Reset)',
                    guru: 'Tidak Berwenang',
                    wali: 'Tidak Berwenang',
                    siswa: 'Tidak Berwenang',
                  },
                  {
                    module: 'Presensi Harian & Kehadiran',
                    admin: 'Monitoring Global',
                    guru: 'Input & Update Presensi',
                    wali: 'Pantau Kehadiran Anak (Real-Time)',
                    siswa: 'Riwayat Kehadiran Diri',
                  },
                  {
                    module: 'Input Nilai & E-Rapor',
                    admin: 'Monitoring Global',
                    guru: 'Input & Kalkulasi Bobot',
                    wali: 'Lihat Nilai Anak',
                    siswa: 'Lihat Nilai Sendiri',
                  },
                  {
                    module: 'Penerbitan Tagihan & Gateway SPP',
                    admin: 'Penerbitan & Rekonsiliasi',
                    guru: 'Tidak Berwenang',
                    wali: 'Bayar via QRIS / VA Gateway',
                    siswa: 'Lihat Status SPP',
                  },
                  {
                    module: 'Pembersihan Data Lama & Keamanan',
                    admin: 'Penuh (Reset & Audit Trail)',
                    guru: 'Tidak Berwenang',
                    wali: 'Tidak Berwenang',
                    siswa: 'Tidak Berwenang',
                  },
                ].map((row, idx) => (
                  <tr key={idx} className={idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}>
                    <td className="py-3 px-4 font-bold text-slate-800">{row.module}</td>
                    <td className="py-3 px-4 text-center font-bold text-rose-700 bg-rose-50/30">
                      {row.admin}
                    </td>
                    <td className="py-3 px-4 text-center text-slate-700">{row.guru}</td>
                    <td className="py-3 px-4 text-center text-slate-700">{row.wali}</td>
                    <td className="py-3 px-4 text-center text-slate-700">{row.siswa}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL: DAFTARKAN AKUN BARU */}
      {isRegisterModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                  <UserPlus className="w-4 h-4" />
                </div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Daftarkan Akun Pengguna Baru
                </h3>
              </div>
              <button
                onClick={() => setIsRegisterModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              {/* Role Selection */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Pilih Role Pengguna *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { role: 'ADMIN', label: 'Admin (Tata Usaha)', desc: 'Akses penuh administrasi' },
                    { role: 'GURU', label: 'Dewan Guru', desc: 'Presensi, nilai, tugas' },
                    { role: 'WALI', label: 'Wali Murid', desc: 'Pantau 1 siswa terhubung' },
                    { role: 'SISWA', label: 'Peserta Didik', desc: 'Jadwal & hasil belajar' },
                  ].map((r) => (
                    <button
                      key={r.role}
                      type="button"
                      onClick={() => setFormData({ ...formData, role: r.role as UserRole })}
                      className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                        formData.role === r.role
                          ? 'border-blue-600 bg-blue-50/60 text-blue-900 shadow-2xs ring-1 ring-blue-600'
                          : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <div className="text-xs font-bold">{r.label}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">{r.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Informative notice for Siswa/Wali */}
              {(formData.role === 'SISWA' || formData.role === 'WALI') && (
                <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>
                    <strong>Saran Sistem:</strong> Pendaftaran Peserta Didik dan Wali Murid disarankan melalui menu <strong>Manajemen Siswa &amp; Wali</strong> agar relasi 1-ke-1 otomatis terhubung di Cloud Firestore.
                  </span>
                </div>
              )}

              {/* Nama Lengkap */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Nama Lengkap &amp; Gelar *</label>
                <input
                  type="text"
                  required
                  placeholder="misal: Siti Nurhaliza, S.Pd. atau Kamil Sempurna"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {/* Email (Gmail format) */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Email Akun (Digunakan untuk Login Firebase) *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="email"
                    required
                    placeholder="nama.pengguna@gmail.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border rounded-xl text-xs font-mono outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Password */}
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
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border rounded-xl text-xs font-mono outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* No Handphone */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Nomor WhatsApp / HP</label>
                <input
                  type="text"
                  placeholder="0812-xxxx-xxxx"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs outline-none"
                />
              </div>

              {/* Role specific: Guru */}
              {formData.role === 'GURU' && (
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                  <div className="text-xs font-bold text-slate-700">Rincian Data Dewan Guru:</div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">NIP (Opsional)</label>
                      <input
                        type="text"
                        placeholder="19850101 201001 1 001"
                        value={formData.nip}
                        onChange={(e) => setFormData({ ...formData, nip: e.target.value })}
                        className="w-full p-2 bg-white border rounded-xl text-xs font-mono outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">Mata Pelajaran</label>
                      <input
                        type="text"
                        placeholder="misal: Matematika, IPA"
                        value={formData.subjects}
                        onChange={(e) => setFormData({ ...formData, subjects: e.target.value })}
                        className="w-full p-2 bg-white border rounded-xl text-xs outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">Wali Kelas / Rombel</label>
                    <select
                      value={formData.homeroomClassId}
                      onChange={(e) => setFormData({ ...formData, homeroomClassId: e.target.value })}
                      className="w-full p-2 bg-white border rounded-xl text-xs font-bold outline-none"
                    >
                      <option value="">Bukan Wali Kelas</option>
                      {classes.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {errorMessage && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-bold">
                  {errorMessage}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsRegisterModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  {isSubmitting && <Sparkles className="w-3.5 h-3.5 animate-spin" />}
                  <span>Simpan Akun Baru</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: EDIT AKUN PENGGUNA (Requirement 3) */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                  <Edit className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    Edit Data Profil Pengguna
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    Role: <span className="font-bold text-blue-600">{editingUser.role}</span> • Email: <span className="font-mono">{editingUser.email}</span>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setEditingUser(null)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Nama Lengkap *</label>
                <input
                  type="text"
                  required
                  value={editFormData.name}
                  onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Nomor WhatsApp / HP</label>
                <input
                  type="text"
                  value={editFormData.phone}
                  onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs outline-none"
                />
              </div>

              {/* If GURU */}
              {editingUser.role === 'GURU' && (
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                  <div className="text-xs font-bold text-slate-700">Rincian Data Guru:</div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">NIP</label>
                      <input
                        type="text"
                        value={editFormData.nip}
                        onChange={(e) => setEditFormData({ ...editFormData, nip: e.target.value })}
                        className="w-full p-2 bg-white border rounded-xl text-xs font-mono outline-none"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-600 block mb-1">Mata Pelajaran (Koma)</label>
                      <input
                        type="text"
                        value={editFormData.subjects}
                        onChange={(e) => setEditFormData({ ...editFormData, subjects: e.target.value })}
                        className="w-full p-2 bg-white border rounded-xl text-xs outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-[11px] font-bold text-slate-600 block mb-1">Penugasan Wali Kelas</label>
                    <select
                      value={editFormData.homeroomClassId}
                      onChange={(e) => setEditFormData({ ...editFormData, homeroomClassId: e.target.value })}
                      className="w-full p-2 bg-white border rounded-xl text-xs font-bold outline-none"
                    >
                      <option value="">Pertahankan Penugasan Saat Ini</option>
                      {classes.map((cls) => (
                        <option key={cls.id} value={cls.id}>{cls.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* If WALI */}
              {editingUser.role === 'WALI' && (
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <label className="text-[11px] font-bold text-slate-600 block">Hubungan Keluarga</label>
                  <select
                    value={editFormData.relationship}
                    onChange={(e) => setEditFormData({ ...editFormData, relationship: e.target.value })}
                    className="w-full p-2 bg-white border rounded-xl text-xs font-bold outline-none"
                  >
                    <option value="Ayah">Ayah Kandung</option>
                    <option value="Ibu">Ibu Kandung</option>
                    <option value="Wali">Wali / Keluarga</option>
                  </select>
                  {editingUser.studentName && (
                    <div className="text-[11px] text-emerald-700 bg-emerald-50 p-2 rounded-lg font-semibold">
                      Terhubung dengan Siswa: <strong>{editingUser.studentName}</strong>
                    </div>
                  )}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isEditSubmitting}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  {isEditSubmitting && <Sparkles className="w-3.5 h-3.5 animate-spin" />}
                  <span>Simpan Perubahan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: KONFIRMASI HAPUS AKUN (Requirement 3) */}
      {deletingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Konfirmasi Penghapusan Akun
                </h3>
                <p className="text-xs text-slate-500">Tindakan ini memerlukan otoritas Administrator.</p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500 font-bold">Nama Akun:</span>
                <span className="font-extrabold text-slate-900">{deletingUser.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-bold">Role:</span>
                <span className="font-bold text-rose-700">{deletingUser.role}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500 font-bold">Email Login:</span>
                <span className="font-mono text-slate-700">{deletingUser.email}</span>
              </div>
              <div className="pt-2 border-t border-slate-200 text-slate-600 leading-relaxed text-[11px]">
                {deletingUser.details}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-[11px] leading-relaxed">
              <strong>Peringatan Keamanan:</strong> Menghapus akun akan mencabut akses login pengguna dari sistem dan menghapus dokumen profil dari Cloud Firestore. Data riwayat SPP dan arsip yang perlu dipertahankan tidak akan dirusak.
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingUser(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
              >
                Batalkan
              </button>
              <button
                type="button"
                disabled={isDeleteSubmitting}
                onClick={handleConfirmDelete}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                {isDeleteSubmitting && <Sparkles className="w-3.5 h-3.5 animate-spin" />}
                <span>Ya, Hapus Akun Ini</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Password Reset Modal */}
      {isResetModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center">
                  <KeyRound className="w-4 h-4" />
                </div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Pemulihan Kata Sandi (Firebase)
                </h3>
              </div>
              <button
                onClick={() => setIsResetModalOpen(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Masukkan alamat email akun pengguna. Tautan pemulihan password resmi akan dikirimkan langsung oleh sistem Firebase Authentication.
            </p>

            <form onSubmit={handleSendResetPassword} className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Email Akun Terdaftar *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="email"
                    required
                    placeholder="email.pengguna@gmail.com"
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border rounded-xl text-xs font-mono outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsResetModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isResetting}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  {isResetting && <Sparkles className="w-3.5 h-3.5 animate-spin" />}
                  <span>Kirim Tautan Reset</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
