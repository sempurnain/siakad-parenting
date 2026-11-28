import React, { useState } from 'react';
import { useSiakad } from '../../context/SiakadContext';
import { UserRole } from '../../types/siakad';
import { ImageUpload } from '../common/ImageUpload';
import {
  GraduationCap,
  ShieldCheck,
  CalendarCheck2,
  TrendingUp,
  CreditCard,
  Calendar,
  Bell,
  BookOpenCheck,
  Image as ImageIcon,
  Users,
  Sparkles,
  RotateCcw,
  Code2,
  ArrowLeft,
  Menu,
  X,
  ChevronDown,
  Camera,
  CheckCircle2,
  UserPlus,
  Trash2,
  KeyRound,
  LogOut,
} from 'lucide-react';

interface PortalSidebarLayoutProps {
  onGoBack?: () => void;
  onBackToLanding: () => void;
  onOpenAuthPortal?: () => void;
  onOpenPhpDocs: () => void;
  onOpenNotifications: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  children: React.ReactNode;
}

export const PortalSidebarLayout: React.FC<PortalSidebarLayoutProps> = ({
  onGoBack,
  onBackToLanding,
  onOpenAuthPortal,
  onOpenPhpDocs,
  onOpenNotifications,
  activeTab,
  setActiveTab,
  children,
}) => {
  const {
    role,
    currentUser,
    logoutUser,
    notifications,
    invoices,
    selectedChild,
    students,
    updateStudentAvatar,
    updateTeacherAvatar,
    teachers,
  } = useSiakad();

  const handleLogout = async () => {
    await logoutUser();
    onBackToLanding();
  };

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [showPhotoModal, setShowPhotoModal] = useState(false);

  // Active verified role from authenticated session
  const effectiveRole: UserRole = currentUser?.role || role;

  // Unread notifications count
  const unreadCount = notifications.filter(
    (n) => !n.read && (n.targetRole === 'SEMUA' || n.targetRole === effectiveRole)
  ).length;

  // Unpaid invoices for Wali role
  const childInvoices = invoices.filter((inv) => inv.studentId === selectedChild?.id);
  const unpaidCount = childInvoices.filter((i) => i.status === 'UNPAID').length;

  // Role metadata and profiles
  const roleProfiles: Record<UserRole, { name: string; title: string; avatar: string; color: string; badge: string }> = {
    ADMIN: {
      name: (currentUser?.role === 'ADMIN' && currentUser?.name) ? currentUser.name : 'Kamil Sempurna (Administrator)',
      title: 'Administrator Utama & Pengelola Sistem Sekolah',
      avatar: currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      color: 'bg-rose-50 text-rose-700 border-rose-200',
      badge: 'Admin TU',
    },
    GURU: {
      name: (currentUser?.role === 'GURU' && currentUser?.name) ? currentUser.name : (teachers[0]?.name || 'Drs. H. Ahmad Fauzi, M.Pd.'),
      title: 'Dewan Guru Pengampu Mata Pelajaran',
      avatar: currentUser?.avatarUrl || teachers[0]?.avatarUrl || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
      color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      badge: 'Dewan Guru',
    },
    WALI: {
      name: (currentUser?.role === 'WALI' && currentUser?.name) ? currentUser.name : 'Wali Murid Terdaftar',
      title: `Wali dari: ${selectedChild?.name || 'Peserta Didik Terhubung'}`,
      avatar: currentUser?.avatarUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      badge: 'Wali Murid',
    },
    SISWA: {
      name: (currentUser?.role === 'SISWA' && currentUser?.name) ? currentUser.name : (students[0]?.name || 'Peserta Didik Terdaftar'),
      title: `Siswa Aktif (${students[0]?.className || 'Kelas VII-A'})`,
      avatar: currentUser?.avatarUrl || students[0]?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      color: 'bg-blue-50 text-blue-700 border-blue-200',
      badge: 'Pelajar',
    },
  };

  const currentProfile = roleProfiles[effectiveRole] || roleProfiles['WALI'];

  // Menu items for each role
  const menuConfig: Record<UserRole, Array<{ id: string; label: string; icon: React.FC<any>; badge?: number }>> = {
    ADMIN: [
      { id: 'statistik', label: 'Statistik & Ringkasan', icon: Sparkles },
      { id: 'siswa', label: 'Manajemen Siswa & Wali', icon: GraduationCap },
      { id: 'guru', label: 'Guru & Rombel Kelas', icon: Users },
      { id: 'jadwal', label: 'Manajemen Jadwal', icon: Calendar },
      { id: 'pengguna', label: 'Pendaftaran & Role Akun', icon: UserPlus },
      { id: 'spp', label: 'Monitoring SPP & Gateway', icon: CreditCard },
      { id: 'pengumuman', label: 'Pengumuman Sekolah', icon: Bell },
      { id: 'pembersihan', label: 'Pembersihan Data Lama', icon: Trash2 },
      { id: 'audit', label: 'Audit Log & Keamanan', icon: ShieldCheck },
    ],
    GURU: [
      { id: 'presensi', label: 'Presensi Harian Kelas', icon: CalendarCheck2 },
      { id: 'nilai', label: 'Input & Kelola Nilai', icon: TrendingUp },
      { id: 'tugas', label: 'Tugas & Bahan Ajar', icon: BookOpenCheck },
      { id: 'jadwal', label: 'Jadwal Mengajar', icon: Calendar },
      { id: 'galeri', label: 'Dokumentasi Cloudinary', icon: ImageIcon },
    ],
    WALI: [
      { id: 'ringkasan', label: 'Ringkasan Dasbor', icon: Sparkles },
      { id: 'presensi', label: 'Presensi Kehadiran', icon: CalendarCheck2 },
      { id: 'nilai', label: 'E-Rapor & Nilai', icon: TrendingUp },
      { id: 'spp', label: 'Tagihan SPP Online', icon: CreditCard, badge: unpaidCount },
      { id: 'jadwal', label: 'Jadwal Pelajaran', icon: Calendar },
      { id: 'pengumuman', label: 'Pengumuman Sekolah', icon: Bell },
    ],
    SISWA: [
      { id: 'jadwal', label: 'Jadwal Pelajaran', icon: Calendar },
      { id: 'tugas', label: 'Tugas Sekolah', icon: BookOpenCheck },
      { id: 'nilai', label: 'Nilai & E-Rapor', icon: TrendingUp },
      { id: 'presensi', label: 'Riwayat Kehadiran', icon: CalendarCheck2 },
      { id: 'pengumuman', label: 'Pengumuman Sekolah', icon: Bell },
    ],
  };

  const currentMenus = menuConfig[effectiveRole] || [];

  const handleSelectTab = (tabId: string) => {
    setActiveTab(tabId);
    setMobileSidebarOpen(false);
  };

  const handleAvatarUploadSuccess = (url: string) => {
    if (role === 'SISWA' && students[0]) {
      updateStudentAvatar(students[0].id, url);
    } else if (role === 'GURU' && teachers[0]) {
      updateTeacherAvatar(teachers[0].id, url);
    } else if (role === 'WALI' && selectedChild) {
      updateStudentAvatar(selectedChild.id, url);
    }
    setShowPhotoModal(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex">
      {/* 1. VERTICAL SIDEBAR (Desktop Fixed, Mobile Drawer) */}
      {/* Mobile backdrop */}
      {mobileSidebarOpen && (
        <div
          onClick={() => setMobileSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-xs lg:hidden animate-in fade-in"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-72 bg-white border-r border-slate-200/90 shadow-xs flex flex-col justify-between transition-transform duration-300 lg:translate-x-0 ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Top: School Branding & Active Role */}
        <div className="p-5 border-b border-slate-100 space-y-4">
          <div className="flex items-center justify-between">
            <button
              onClick={onBackToLanding}
              className="flex items-center gap-2.5 text-left group cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-linear-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-1 font-extrabold text-base text-slate-900 tracking-tight">
                  <span>SIAKAD</span>
                  <span className="text-blue-600">Parenting</span>
                </div>
                <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                  Dashboard Portal
                </div>
              </div>
            </button>

            <button
              onClick={() => setMobileSidebarOpen(false)}
              className="p-1.5 text-slate-400 hover:text-slate-700 lg:hidden rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User Profile Snippet in Sidebar */}
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center gap-3 relative group">
            <div className="relative">
              <img
                src={currentProfile.avatar}
                alt={currentProfile.name}
                className="w-11 h-11 rounded-xl object-cover ring-2 ring-white border border-slate-200"
              />
              <button
                onClick={() => setShowPhotoModal(true)}
                title="Ganti Foto Profil Cloudinary"
                className="absolute -bottom-1 -right-1 w-5 h-5 bg-blue-600 hover:bg-blue-700 text-white rounded-full flex items-center justify-center shadow-xs cursor-pointer transition"
              >
                <Camera className="w-2.5 h-2.5" />
              </button>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded border ${currentProfile.color}`}>
                  {currentProfile.badge}
                </span>
              </div>
              <h4 className="text-xs font-bold text-slate-900 truncate mt-0.5">
                {currentProfile.name}
              </h4>
              <p className="text-[10px] text-slate-500 truncate">{currentProfile.title}</p>
            </div>
          </div>

          {/* Verified Role Information (Strictly non-switchable) */}
          <div className="p-2.5 rounded-2xl bg-slate-50 border border-slate-200/90 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <div>
                <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Peran Terverifikasi</div>
                <div className="text-xs font-extrabold text-slate-800">{currentProfile.badge}</div>
              </div>
            </div>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
              Resmi
            </span>
          </div>
        </div>

        {/* Middle: Vertical Navigation Menu List */}
        <div className="flex-1 px-3 py-4 overflow-y-auto space-y-1">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Menu Utama
          </div>

          {currentMenus.map((menu) => {
            const Icon = menu.icon;
            const isActive = activeTab === menu.id;

            return (
              <button
                key={menu.id}
                onClick={() => handleSelectTab(menu.id)}
                className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-xs font-extrabold translate-x-1'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon
                    className={`w-4 h-4 ${
                      isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-700'
                    }`}
                  />
                  <span>{menu.label}</span>
                </div>

                {menu.badge !== undefined && menu.badge > 0 && (
                  <span
                    className={`text-[10px] font-black px-1.5 py-0.5 rounded-full ${
                      isActive ? 'bg-white text-blue-700' : 'bg-rose-500 text-white animate-pulse'
                    }`}
                  >
                    {menu.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Bottom: Utilities & Cloudinary / Firebase Status */}
        <div className="p-4 border-t border-slate-100 space-y-2 bg-slate-50/50">
          <div className="text-[10px] text-slate-500 space-y-1 font-mono">
            <div className="flex items-center gap-1.5 text-emerald-700 font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
              <span>Cloudinary (dr3evkwcu)</span>
            </div>
            <div className="flex items-center gap-1.5 text-blue-700 font-bold">
              <span className="w-2 h-2 rounded-full bg-blue-500"></span>
              <span>Firestore: sistem-siakad-parenting</span>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-200/70 flex flex-col gap-1.5">
            <button
              onClick={onOpenPhpDocs}
              className="w-full flex items-center gap-2 p-2 rounded-xl text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition cursor-pointer"
            >
              <Code2 className="w-4 h-4 text-indigo-600" />
              <span>Source PHP & Sheets</span>
            </button>

            <button
              onClick={onGoBack || onBackToLanding}
              className="w-full flex items-center gap-2 p-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
              title="Kembali ke halaman sebelumnya"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali</span>
            </button>

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-2 p-2 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 transition cursor-pointer"
              title="Akhiri sesi dan keluar dari portal"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-600" />
              <span>Keluar dari Akun</span>
            </button>
          </div>
        </div>
      </aside>

      {/* 2. MAIN CONTENT AREA (Pushed by sidebar on desktop) */}
      <div className="flex-1 lg:pl-72 flex flex-col min-w-0 min-h-screen">
        {/* Top Sticky Header */}
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between shadow-2xs">
          <div className="flex items-center gap-2.5">
            {/* Mobile hamburger toggle */}
            <button
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-xl cursor-pointer"
              title="Buka Menu Sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>

            {/* Back button (Kembali ke halaman sebelumnya) */}
            <button
              onClick={onGoBack || onBackToLanding}
              className="px-2.5 py-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-xl border border-slate-200 transition cursor-pointer flex items-center gap-1.5 text-xs font-bold shadow-2xs"
              title="Kembali ke halaman sebelumnya"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali</span>
            </button>

            {/* Breadcrumb */}
            <div className="hidden sm:flex text-xs font-semibold text-slate-500 items-center gap-1.5">
              <span className="text-slate-400">Portal</span>
              <span>/</span>
              <span className="font-bold text-slate-800">{currentProfile.badge}</span>
              <span>/</span>
              <span className="font-extrabold text-blue-600 uppercase tracking-tight">
                {currentMenus.find((m) => m.id === activeTab)?.label || activeTab}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Strictly 1-to-1 Verified Child for Wali Murid */}
            {role === 'WALI' && selectedChild && (
              <div className="hidden sm:flex items-center gap-2 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                <span className="text-xs font-bold text-emerald-800">
                  Anak: {selectedChild.name} ({selectedChild.className})
                </span>
                <span className="text-[10px] font-semibold text-emerald-700 bg-white px-1.5 py-0.5 rounded border border-emerald-200">
                  1 Wali = 1 Siswa (Terverifikasi)
                </span>
              </div>
            )}

            {/* Logout button */}
            <button
              onClick={handleLogout}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold transition border border-rose-200 cursor-pointer shadow-2xs"
              title="Keluar dari akun (Logout)"
            >
              <LogOut className="w-3.5 h-3.5 text-rose-600" />
              <span>Keluar</span>
            </button>

            {/* Notification Bell */}
            <button
              onClick={onOpenNotifications}
              className="relative p-2 rounded-full text-slate-600 hover:text-blue-600 hover:bg-slate-100 transition cursor-pointer"
              title="Notifikasi"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* User Avatar Mini */}
            <img
              src={currentProfile.avatar}
              alt="Avatar"
              className="w-8 h-8 rounded-full object-cover ring-2 ring-blue-100 border border-slate-200 cursor-pointer"
              onClick={() => setShowPhotoModal(true)}
              title="Klik untuk ganti foto profil Cloudinary"
            />
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Cloudinary Photo Upload Modal */}
      {showPhotoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-extrabold text-slate-900">
                Unggah Foto Profil (Cloudinary)
              </h3>
              <button
                onClick={() => setShowPhotoModal(false)}
                className="p-1 rounded-full text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Foto akan diunggah langsung ke akun Cloudinary Anda (Cloud Name: <strong className="text-slate-700">dr3evkwcu</strong>, Preset: <strong className="text-slate-700">sistem siakad parenting</strong>) dan tautan tersimpan aman di database.
            </p>

            <ImageUpload
              currentImageUrl={currentProfile.avatar}
              onUploadSuccess={handleAvatarUploadSuccess}
              folder="siakad/profiles"
              label="Pilih File Foto dari Perangkat Anda:"
              shape="circle"
            />

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowPhotoModal(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
