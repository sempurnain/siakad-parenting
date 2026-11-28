import React, { useState, useEffect } from 'react';
import { useSiakad } from '../../context/SiakadContext';
import { auth } from '../../config/firebase';
import { RecaptchaVerifier } from 'firebase/auth';
import { UserRole, User } from '../../types/siakad';
import {
  ShieldCheck,
  GraduationCap,
  Users,
  BookOpen,
  ArrowRight,
  Mail,
  Lock,
  Phone,
  CheckCircle2,
  AlertTriangle,
  ArrowLeft,
  KeyRound,
  Eye,
  EyeOff,
  UserCheck,
  Building2,
  HeartHandshake,
  Info,
  LogOut,
} from 'lucide-react';

interface AuthPortalPageProps {
  onGoBack?: () => void;
  onBackToLanding?: () => void;
  onEnterDashboard: (user?: User) => void;
}

export const AuthPortalPage: React.FC<AuthPortalPageProps> = ({
  onGoBack,
  onBackToLanding,
  onEnterDashboard,
}) => {
  const {
    role,
    currentUser,
    loginUser,
    loginWithGoogle,
    loginWithPhoneOtp,
    verifyPhoneOtpCode,
    resetPasswordEmail,
    logoutUser,
    showToast,
  } = useSiakad();

  const [loginMethod, setLoginMethod] = useState<'EMAIL' | 'GOOGLE' | 'PHONE'>('EMAIL');

  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Phone OTP states
  const [phone, setPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<any>(null);
  const [recaptchaVerifier, setRecaptchaVerifier] = useState<RecaptchaVerifier | null>(null);

  // Forgot password modal
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [isSendingForgot, setIsSendingForgot] = useState(false);

  // Clean up recaptcha on unmount
  useEffect(() => {
    return () => {
      if (recaptchaVerifier) {
        try {
          recaptchaVerifier.clear();
        } catch (e) {
          // ignore
        }
      }
    };
  }, [recaptchaVerifier]);

  // Initialize RecaptchaVerifier for Phone OTP
  const initRecaptcha = () => {
    if (recaptchaVerifier) return recaptchaVerifier;
    try {
      const verifier = new RecaptchaVerifier(auth, 'portal-recaptcha-container', {
        size: 'invisible',
        callback: () => {
          // reCAPTCHA solved
        },
      });
      setRecaptchaVerifier(verifier);
      return verifier;
    } catch (err: any) {
      console.warn('Recaptcha init warning:', err);
      return null;
    }
  };

  // 1. Email & Password Login
  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const normEmail = email.trim().toLowerCase();
    if (!normEmail) {
      setErrorMessage('Silakan masukkan alamat email akun Anda.');
      return;
    }
    if (!password) {
      setErrorMessage('Silakan masukkan password akun Anda.');
      return;
    }

    setIsSubmitting(true);
    try {
      const u = await loginUser(normEmail, password);
      onEnterDashboard(u);
    } catch (err: any) {
      setErrorMessage(err.message || 'Gagal masuk akun. Periksa kembali email dan password Anda.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // 2. Google Login
  const handleGoogleLogin = async () => {
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      const u = await loginWithGoogle();
      onEnterDashboard(u);
    } catch (err: any) {
      setErrorMessage(err.message || 'Gagal login menggunakan akun Google.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // 3a. Phone OTP Request
  const handleSendPhoneOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanPhone = phone.trim().replace(/[-\s]/g, '');
    if (!cleanPhone || cleanPhone.length < 9) {
      setErrorMessage('Masukkan nomor telepon yang valid (contoh: 08123456789).');
      return;
    }

    const formattedPhone = cleanPhone.startsWith('+')
      ? cleanPhone
      : cleanPhone.startsWith('0')
      ? `+62${cleanPhone.slice(1)}`
      : `+62${cleanPhone}`;

    setIsSubmitting(true);
    try {
      const verifier = initRecaptcha();
      if (!verifier) {
        throw new Error('Inisialisasi verifikasi reCAPTCHA gagal. Silakan muat ulang halaman.');
      }
      const confirmation = await loginWithPhoneOtp(formattedPhone, verifier);
      setConfirmationResult(confirmation);
      setOtpSent(true);
      showToast('info', 'Kode OTP Terkirim', `Kode SMS verifikasi telah dikirim ke ${formattedPhone}`);
    } catch (err: any) {
      setErrorMessage(err.message || 'Gagal mengirim kode verifikasi OTP. Pastikan Phone Auth aktif di Firebase.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // 3b. Phone OTP Verify
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!otpCode || otpCode.length < 6) {
      setErrorMessage('Masukkan 6 digit kode OTP yang diterima melalui SMS.');
      return;
    }

    setIsSubmitting(true);
    try {
      const u = await verifyPhoneOtpCode(confirmationResult, otpCode.trim());
      onEnterDashboard(u);
    } catch (err: any) {
      setErrorMessage(err.message || 'Kode OTP salah atau telah kedaluwarsa.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // 4. Send Forgot Password Email
  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const norm = forgotEmail.trim().toLowerCase();
    if (!norm) return;

    setIsSendingForgot(true);
    try {
      await resetPasswordEmail(norm);
      setShowForgotModal(false);
      setForgotEmail('');
    } catch (err: any) {
      showToast('error', 'Gagal Reset Password', err.message);
    } finally {
      setIsSendingForgot(false);
    }
  };

  // Handle Logout if already logged in
  const handleLogout = async () => {
    await logoutUser();
  };

  // Four Official Roles Definition (Informational only, no demo buttons)
  const roleDefinitions = [
    {
      role: 'ADMIN' as UserRole,
      title: 'Administrator & TU',
      subtitle: 'Tata Usaha, Kepala Sekolah & Pengelola Sistem',
      badge: 'Admin TU',
      badgeColor: 'bg-rose-100 text-rose-700 border-rose-200',
      icon: Building2,
      iconColor: 'bg-rose-500 text-white',
      features: [
        'Kelola data induk peserta didik, wali murid & dewan guru',
        'Penjadwalan mata pelajaran bebas konflik',
        'Rekonsiliasi tagihan & penerbitan SPP online sekolah',
        'Audit log aktivitas & konfigurasi keamanan sistem',
      ],
    },
    {
      role: 'GURU' as UserRole,
      title: 'Dewan Guru & Pendidik',
      subtitle: 'Guru Pengampu Mata Pelajaran & Wali Kelas',
      badge: 'Dewan Guru',
      badgeColor: 'bg-indigo-100 text-indigo-700 border-indigo-200',
      icon: BookOpen,
      iconColor: 'bg-indigo-600 text-white',
      features: [
        'Input & pencatatan presensi harian kelas real-time',
        'Pengelolaan nilai tugas, ujian, KKM, dan e-rapor',
        'Akses jadwal mengajar harian & mingguan',
        'Pemberian tugas serta siaran pengumuman kelas',
      ],
    },
    {
      role: 'WALI' as UserRole,
      title: 'Wali Murid (Orang Tua)',
      subtitle: 'Pemantauan Terpadu 1-ke-1 Anak Didik',
      badge: 'Orang Tua Siswa',
      badgeColor: 'bg-emerald-100 text-emerald-700 border-emerald-200',
      icon: HeartHandshake,
      iconColor: 'bg-emerald-600 text-white',
      features: [
        'Pantau presensi masuk & pulang ananda secara real-time',
        'Lihat riwayat capaian akademik, nilai, dan e-rapor',
        'Pembayaran SPP online otomatis via VA & QRIS',
        'Terima pengumuman & notifikasi resmi sekolah',
      ],
    },
    {
      role: 'SISWA' as UserRole,
      title: 'Peserta Didik (Siswa)',
      subtitle: 'Akses Mandiri Akademik & Jadwal Pelajar',
      badge: 'Siswa Aktif',
      badgeColor: 'bg-blue-100 text-blue-700 border-blue-200',
      icon: GraduationCap,
      iconColor: 'bg-blue-600 text-white',
      features: [
        'Lihat jadwal pelajaran mingguan & ruang kelas',
        'Akses daftar tugas dan materi pembelajaran',
        'Cek rekapitulasi nilai tugas & capaian hasil belajar',
        'Pantau status tagihan SPP sekolah mandiri',
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8 animate-in fade-in duration-300">
      {/* Invisible reCAPTCHA container for phone auth */}
      <div id="portal-recaptcha-container"></div>

      <div className="max-w-6xl mx-auto space-y-10">
        {/* TOP BAR / NAVIGATION */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200">
          <div className="flex items-center gap-3">
            <button
              onClick={onGoBack || onBackToLanding}
              className="px-3 py-1.5 text-slate-600 hover:text-slate-900 hover:bg-white rounded-xl border border-slate-200 transition shadow-2xs flex items-center gap-2 text-xs font-bold cursor-pointer"
              title="Kembali ke halaman sebelumnya"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali</span>
            </button>
            <div className="h-5 w-[1px] bg-slate-300 hidden sm:block"></div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
              <span className="text-xs font-bold text-slate-700">
                Sistem SIAKAD Online • Terverifikasi Firebase
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {currentUser ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">Masuk sebagai:</span>
                <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-blue-50 text-blue-700 border border-blue-200 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-600"></span>
                  <span>{currentUser.name} ({currentUser.role})</span>
                </span>
                <button
                  onClick={handleLogout}
                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                  title="Keluar dari akun"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <ShieldCheck className="w-4 h-4 text-slate-400" />
                <span>Autentikasi Terisolasi RBAC</span>
              </div>
            )}
          </div>
        </div>

        {/* 1. BAGIAN ATAS: FORMULIR LOGIN UTAMA (Judul: "Portal SIAKAD") */}
        <section className="space-y-6">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
              Portal SIAKAD
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed font-normal">
              Sistem Informasi Akademik &amp; Pemantauan Perkembangan Siswa Terpadu.
              Silakan masuk menggunakan akun resmi yang telah didaftarkan oleh Administrator Sekolah.
            </p>
          </div>

          {/* AUTHENTICATION FORM CARD */}
          <div className="max-w-xl mx-auto bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xl relative overflow-hidden">
            <div className="flex items-center gap-3 pb-5 border-b border-slate-100">
              <div className="w-12 h-12 rounded-2xl bg-linear-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
                <UserCheck className="w-6 h-6" />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Masuk Portal SIAKAD
                </h2>
                <p className="text-xs text-slate-500 font-medium">
                  Autentikasi akun sekolah terdaftar (Administrator, Guru, Wali, Siswa)
                </p>
              </div>
            </div>

            {/* Error Banner */}
            {errorMessage && (
              <div className="mt-4 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2.5 animate-in fade-in">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                <div className="leading-relaxed font-semibold">{errorMessage}</div>
              </div>
            )}

            {/* Login Method Tabs */}
            <div className="mt-5 grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-2xl text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setLoginMethod('EMAIL');
                  setErrorMessage(null);
                }}
                className={`py-2 rounded-xl transition cursor-pointer text-center ${
                  loginMethod === 'EMAIL'
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Email &amp; Sandi
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginMethod('GOOGLE');
                  setErrorMessage(null);
                }}
                className={`py-2 rounded-xl transition cursor-pointer text-center ${
                  loginMethod === 'GOOGLE'
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Google Auth
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginMethod('PHONE');
                  setErrorMessage(null);
                }}
                className={`py-2 rounded-xl transition cursor-pointer text-center ${
                  loginMethod === 'PHONE'
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                OTP Telepon
              </button>
            </div>

            {/* METHOD 1: EMAIL & PASSWORD */}
            {loginMethod === 'EMAIL' && (
              <form onSubmit={handleEmailLogin} className="mt-5 space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Alamat Email Terdaftar *
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      placeholder="Masukkan alamat email akun"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <label className="text-xs font-bold text-slate-700">Password Akun *</label>
                    <button
                      type="button"
                      onClick={() => setShowForgotModal(true)}
                      className="text-[11px] font-bold text-blue-600 hover:underline cursor-pointer"
                    >
                      Lupa Password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="Masukkan password akun"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition cursor-pointer flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 disabled:opacity-50 mt-2"
                >
                  {isSubmitting ? (
                    <span>Memverifikasi Akun di Firebase...</span>
                  ) : (
                    <>
                      <span>Masuk ke Portal SIAKAD</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>
            )}

            {/* METHOD 2: GOOGLE LOGIN */}
            {loginMethod === 'GOOGLE' && (
              <div className="mt-5 space-y-4 py-2 text-center">
                <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 flex items-center justify-center mx-auto text-blue-600 shadow-xs">
                  <svg className="w-7 h-7" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.15z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.26v3.14C3.25 21.32 7.33 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.59H1.26C.46 8.19 0 9.99 0 12s.46 3.81 1.26 5.41l4.02-3.14z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.25 2.68 1.26 6.59l4.02 3.14c.95-2.83 3.6-4.98 6.72-4.98z"
                    />
                  </svg>
                </div>

                <div>
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Autentikasi Akun Google Sekolah
                  </h3>
                  <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1 leading-relaxed">
                    Masuk menggunakan akun Google yang telah didaftarkan pada database sekolah.
                    Sistem akan memverifikasi role akun Anda secara otomatis.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={isSubmitting}
                  className="w-full py-3 px-4 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center gap-3 shadow-xs hover:shadow-sm disabled:opacity-50"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.15z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.26v3.14C3.25 21.32 7.33 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.59H1.26C.46 8.19 0 9.99 0 12s.46 3.81 1.26 5.41l4.02-3.14z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.25 2.68 1.26 6.59l4.02 3.14c.95-2.83 3.6-4.98 6.72-4.98z"
                    />
                  </svg>
                  <span>{isSubmitting ? 'Menghubungkan Akun Google...' : 'Lanjutkan Masuk dengan Google'}</span>
                </button>
              </div>
            )}

            {/* METHOD 3: PHONE OTP */}
            {loginMethod === 'PHONE' && (
              <div className="mt-5 space-y-4">
                {!otpSent ? (
                  <form onSubmit={handleSendPhoneOtp} className="space-y-4">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1.5">
                        Nomor Handphone Terdaftar di SIAKAD *
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="tel"
                          required
                          placeholder="misal: 08123456789 atau +628123456789"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full pl-10 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition"
                        />
                      </div>
                      <span className="text-[10px] text-slate-400 mt-1 block">
                        Kode SMS OTP 6 digit akan dikirimkan otomatis melalui Firebase Authentication.
                      </span>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition cursor-pointer flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <span>Mengirim SMS Verifikasi...</span>
                      ) : (
                        <>
                          <span>Kirim Kode OTP SMS</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="space-y-4">
                    <div className="p-3.5 rounded-2xl bg-blue-50 border border-blue-200 text-xs text-blue-900 space-y-1">
                      <div className="font-bold flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-blue-600" />
                        <span>SMS OTP Berhasil Dikirim</span>
                      </div>
                      <p className="text-[11px] text-blue-700">
                        Silakan masukkan 6 digit kode yang dikirim ke nomor <strong>{phone}</strong>.
                      </p>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1.5 text-center">
                        6 Digit Kode Verifikasi OTP *
                      </label>
                      <input
                        type="text"
                        maxLength={6}
                        required
                        placeholder="123456"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        className="w-full text-center tracking-[0.5em] font-mono text-lg font-black py-2.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white"
                      />
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setOtpSent(false);
                          setOtpCode('');
                          setErrorMessage(null);
                        }}
                        className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer"
                      >
                        Ubah Nomor
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                      >
                        {isSubmitting ? 'Memverifikasi...' : 'Verifikasi & Masuk'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* Admin-only account creation notice (Ketentuan 4) */}
            <div className="mt-6 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-slate-600 text-xs flex items-start gap-2.5">
              <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
              <div className="text-[11px] leading-relaxed">
                <span className="font-bold text-slate-800">Pendaftaran Akun Terpusat: </span>
                Seluruh akun pengguna (Administrator, Guru, Wali Murid, dan Peserta Didik) didaftarkan secara resmi melalui pihak Administrator / Tata Usaha Sekolah. Pendaftaran mandiri publik dinonaktifkan demi integritas data akademik.
              </div>
            </div>

            {/* Security details bottom banner */}
            <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between text-[11px] text-slate-400 gap-2">
              <span className="flex items-center gap-1.5 font-semibold text-slate-600">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Role-Based Access Control (RBAC)
              </span>
              <span>Cloud Firestore Verified</span>
            </div>
          </div>
        </section>

        {/* 2. BAGIAN BAWAH: EMPAT KARTU INFORMASI ROLE (Informasi Hak Akses, Tanpa Tombol Demo) */}
        <section className="space-y-4 pt-4 border-t border-slate-200">
          <div className="text-center max-w-2xl mx-auto space-y-1">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight flex items-center justify-center gap-2">
              <Users className="w-5 h-5 text-blue-600" />
              <span>Informasi Hak Akses &amp; Peran Pengguna</span>
            </h2>
            <p className="text-xs text-slate-500 font-normal">
              Sistem menerapkan pembatasan hak akses ketat. Pengguna hanya dapat mengakses fitur dan data sesuai peran yang telah diverifikasi pada akun masing-masing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
            {roleDefinitions.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.role}
                  className="bg-white rounded-3xl p-5 border border-slate-200 shadow-2xs hover:shadow-md transition-shadow flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center shadow-xs ${item.iconColor}`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <span
                        className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${item.badgeColor}`}
                      >
                        {item.badge}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-extrabold text-base text-slate-900">{item.title}</h3>
                      <p className="text-xs text-slate-500 font-medium mt-0.5 leading-snug">
                        {item.subtitle}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 space-y-1.5">
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Kewenangan &amp; Fitur:
                      </div>
                      {item.features.map((feat, idx) => (
                        <div key={idx} className="flex items-start gap-1.5 text-xs text-slate-600">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
                          <span className="leading-tight text-[11px]">{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 mt-4 border-t border-slate-100">
                    <div className="flex items-center justify-center gap-1.5 text-[10px] font-bold text-slate-400 bg-slate-50 py-2 rounded-xl border border-slate-200/80">
                      <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
                      <span>Hak Akses Terverifikasi Sistem</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* FORGOT PASSWORD MODAL */}
        {showForgotModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
            <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                  <KeyRound className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-slate-900">Pemulihan Password Akun</h4>
                  <p className="text-[11px] text-slate-500">Tautan reset dikirim via Firebase Auth</p>
                </div>
              </div>

              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Email Akun Terdaftar *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="nama@gmail.com"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowForgotModal(false)}
                    className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSendingForgot}
                    className="flex-1 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl cursor-pointer disabled:opacity-50"
                  >
                    {isSendingForgot ? 'Mengirim...' : 'Kirim Tautan'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
