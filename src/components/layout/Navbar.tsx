import React, { useState } from 'react';
import { useSiakad } from '../../context/SiakadContext';
import { useNavigation } from '../../context/NavigationContext';
import { UserRole } from '../../types/siakad';
import {
  GraduationCap,
  ShieldCheck,
  Bell,
  Menu,
  X,
  ChevronDown,
  Code2,
  CheckCircle2,
  LogOut,
} from 'lucide-react';

interface NavbarProps {
  onOpenNotifications?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenNotifications }) => {
  const { role, notifications, currentUser, logoutUser } = useSiakad();
  const { activeView, navigateTo } = useNavigation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  const unreadCount = notifications.filter(
    (n) => !n.read && (n.targetRole === 'SEMUA' || n.targetRole === role)
  ).length;

  const roleLabels: Record<
    UserRole,
    { label: string; desc: string; badge: string; color: string; badgeStyle: string }
  > = {
    ADMIN: {
      label: 'Admin',
      desc: 'Tata Usaha & Kepala Sekolah',
      badge: 'Admin TU',
      color: 'bg-rose-50 text-rose-700 border-rose-200',
      badgeStyle: 'bg-rose-50 text-rose-700 border-rose-200',
    },
    GURU: {
      label: 'Guru',
      desc: 'Presensi, Input Nilai & Rapor',
      badge: 'Dewan Guru',
      color: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      badgeStyle: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    },
    WALI: {
      label: 'Wali',
      desc: 'Pantau Anak, Nilai & Bayar SPP',
      badge: 'Wali Murid',
      color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      badgeStyle: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    SISWA: {
      label: 'Siswa',
      desc: 'Jadwal, Tugas & Rekap Belajar',
      badge: 'Peserta Didik',
      color: 'bg-blue-50 text-blue-700 border-blue-200',
      badgeStyle: 'bg-blue-50 text-blue-700 border-blue-200',
    },
  };



  return (
    <nav className="fixed top-0 w-full z-50 transition-all duration-300 border-b bg-white/95 backdrop-blur-md border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-18">
          {/* 1. Left: Brand Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                navigateTo('landing');
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-2.5 text-left group transition cursor-pointer"
            >
              <div className="w-10 h-10 rounded-xl bg-linear-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-xl text-slate-900 tracking-tight">SIAKAD</span>
                  <span className="font-extrabold text-xl text-blue-600 tracking-tight">Parenting</span>
                </div>
                <div className="text-[10px] font-semibold text-slate-500 tracking-wider uppercase flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-600" />
                  Sistem Terpadu Sekolah
                </div>
              </div>
            </button>
          </div>

          {/* 2. Center: 6 Main Navigation Buttons (Beranda, Tentang, Fitur, Portal, Source Web, Role) */}
          <div className="hidden lg:flex items-center gap-1.5 bg-slate-100/80 p-1.5 rounded-full border border-slate-200/90 shadow-2xs">
            {/* 1. Beranda */}
            <button
              onClick={() => navigateTo('landing')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 cursor-pointer ${
                activeView === 'landing'
                  ? 'bg-white text-blue-600 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-blue-600 hover:bg-white/60'
              }`}
            >
              Beranda
            </button>

            {/* 2. Tentang */}
            <button
              onClick={() => navigateTo('landing', undefined, 'about')}
              className="px-4 py-1.5 rounded-full text-xs font-semibold text-slate-600 hover:text-blue-600 hover:bg-white/60 transition cursor-pointer"
            >
              Tentang
            </button>

            {/* 3. Fitur */}
            <button
              onClick={() => navigateTo('landing', undefined, 'services')}
              className="px-4 py-1.5 rounded-full text-xs font-semibold text-slate-600 hover:text-blue-600 hover:bg-white/60 transition cursor-pointer"
            >
              Fitur
            </button>

            {/* 4. Portal */}
            <button
              onClick={() => navigateTo('auth')}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
                activeView === 'portal' || activeView === 'auth'
                  ? 'bg-blue-600 text-white shadow-xs font-bold'
                  : 'text-slate-700 hover:text-blue-600 hover:bg-white/60'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Portal</span>
            </button>

            {/* 5. Source Web */}
            <button
              onClick={() => navigateTo('php-docs')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
                activeView === 'php-docs'
                  ? 'bg-white text-indigo-700 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-indigo-600 hover:bg-white/60'
              }`}
            >
              <Code2 className="w-3.5 h-3.5 text-indigo-500" />
              <span>Source Web</span>
            </button>

            {/* 6. Role (Informasi Hak Akses Resmi Akun) */}
            <div className="relative">
              <button
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-bold transition hover:shadow-xs cursor-pointer ${
                  currentUser ? roleLabels[currentUser.role || role].badgeStyle : 'bg-white text-slate-700 border-slate-200'
                }`}
                title="Informasi Hak Akses Role"
              >
                <span>Role: {currentUser ? roleLabels[currentUser.role || role].label : 'Terproteksi'}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-70" />
              </button>

              {roleDropdownOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-xl border border-slate-200 p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-2 py-1.5 border-b border-slate-100 mb-2">
                    <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                      Hak Akses Pengguna
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Role terikat permanen dengan akun resmi terdaftar
                    </div>
                  </div>

                  {currentUser ? (
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5 mb-2">
                      <div className="font-extrabold text-slate-900">{currentUser.name}</div>
                      <div className="text-[11px] text-slate-500 font-mono truncate">{currentUser.email}</div>
                      <div className="flex items-center gap-1.5 pt-1">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                          {roleLabels[currentUser.role].badge}
                        </span>
                        <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-0.5">
                          <CheckCircle2 className="w-3 h-3" /> Terverifikasi
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs space-y-2 mb-2">
                      <p className="text-[11px] leading-relaxed">
                        Anda belum masuk ke akun. Silakan login di Portal SIAKAD untuk memverifikasi hak akses.
                      </p>
                      <button
                        onClick={() => {
                          setRoleDropdownOpen(false);
                          navigateTo('auth');
                        }}
                        className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition text-center cursor-pointer"
                      >
                        Buka Portal SIAKAD
                      </button>
                    </div>
                  )}

                  {currentUser && (
                    <button
                      onClick={() => {
                        setRoleDropdownOpen(false);
                        logoutUser();
                      }}
                      className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 transition cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Keluar (Logout)</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* 3. Right: Isolated Notification Bell */}
          <div className="hidden lg:flex items-center gap-2">
            {onOpenNotifications && (
              <button
                onClick={onOpenNotifications}
                className="relative p-2.5 rounded-full text-slate-600 hover:text-blue-600 hover:bg-slate-100 transition cursor-pointer border border-transparent hover:border-slate-200 shadow-2xs"
                title="Notifikasi Masuk"
                aria-label="Buka Notifikasi"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center animate-pulse">
                    {unreadCount}
                  </span>
                )}
              </button>
            )}
          </div>

          {/* Mobile Right Section: Notification Bell + Hamburger Menu */}
          <div className="flex lg:hidden items-center gap-2">
            {onOpenNotifications && (
              <button
                onClick={onOpenNotifications}
                className="relative p-2 text-slate-700 hover:bg-slate-100 rounded-xl cursor-pointer"
                title="Notifikasi"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-3.5 h-3.5 bg-rose-500 rounded-full text-[9px] text-white flex items-center justify-center font-bold">
                    {unreadCount}
                  </span>
                )}
              </button>
            )}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-slate-700 hover:bg-slate-100 rounded-xl cursor-pointer"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer with the exact 6 items in order */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-b border-slate-200 p-5 shadow-xl animate-in slide-in-from-top-4 duration-200 space-y-2">
          {/* 1. Beranda */}
          <button
            onClick={() => {
              navigateTo('landing');
              setMobileMenuOpen(false);
            }}
            className={`w-full text-left py-2.5 px-3 rounded-xl font-bold text-sm ${
              activeView === 'landing' ? 'bg-blue-50 text-blue-600' : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            Beranda
          </button>

          {/* 2. Tentang */}
          <button
            onClick={() => {
              navigateTo('landing', undefined, 'about');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left py-2.5 px-3 rounded-xl font-bold text-sm text-slate-700 hover:bg-slate-50"
          >
            Tentang
          </button>

          {/* 3. Fitur */}
          <button
            onClick={() => {
              navigateTo('landing', undefined, 'services');
              setMobileMenuOpen(false);
            }}
            className="w-full text-left py-2.5 px-3 rounded-xl font-bold text-sm text-slate-700 hover:bg-slate-50"
          >
            Fitur
          </button>

          {/* 4. Portal */}
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              navigateTo('auth');
            }}
            className={`w-full text-left py-2.5 px-3 rounded-xl font-bold text-sm flex items-center justify-between ${
              activeView === 'portal' || activeView === 'auth' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span>Portal</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          </button>

          {/* 5. Source Web */}
          <button
            onClick={() => {
              navigateTo('php-docs');
              setMobileMenuOpen(false);
            }}
            className={`w-full text-left py-2.5 px-3 rounded-xl font-bold text-sm flex items-center gap-2 ${
              activeView === 'php-docs' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Code2 className="w-4 h-4 text-indigo-600" />
            <span>Source Web</span>
          </button>

          {/* 6. Role */}
          <div className="pt-3 border-t border-slate-100">
            <div className="text-[11px] font-bold uppercase text-slate-400 mb-2">Role Hak Akses</div>
            {currentUser ? (
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                <div className="font-bold text-slate-800">{currentUser.name}</div>
                <div className="text-[11px] text-slate-500 font-mono truncate">{currentUser.email}</div>
                <div className="text-[11px] font-extrabold text-blue-700 mt-1 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Role: {roleLabels[currentUser.role].badge}</span>
                </div>
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logoutUser();
                  }}
                  className="mt-2 text-xs font-bold text-rose-600 hover:underline flex items-center gap-1.5 pt-1 border-t border-slate-200"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Keluar dari Akun</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigateTo('auth');
                }}
                className="w-full p-3 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-left text-xs transition flex items-center justify-between"
              >
                <div>
                  <div className="font-bold text-slate-800">Role Terproteksi</div>
                  <div className="text-[10px] text-slate-500">Masuk untuk melihat hak akses</div>
                </div>
                <span className="text-xs font-bold text-blue-600">Buka Portal &rarr;</span>
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};
