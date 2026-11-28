import React, { useState, useEffect } from 'react';
import { useSiakad } from '../../context/SiakadContext';
import { auth } from '../../config/firebase';
import { RecaptchaVerifier } from 'firebase/auth';
import {
  X,
  Mail,
  Lock,
  Phone,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  GraduationCap,
  KeyRound,
  RotateCcw,
} from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onLoginSuccess }) => {
  const {
    loginUser,
    loginWithGoogle,
    loginWithPhoneOtp,
    verifyPhoneOtpCode,
    resetPasswordEmail,
    showToast,
  } = useSiakad();

  const [authMode, setAuthMode] = useState<'LOGIN' | 'FORGOT'>('LOGIN');
  const [loginMethod, setLoginMethod] = useState<'EMAIL' | 'GOOGLE' | 'PHONE'>('EMAIL');

  // Email & Password state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Phone OTP state
  const [phone, setPhone] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<any>(null);
  const [recaptchaVerifier, setRecaptchaVerifier] = useState<RecaptchaVerifier | null>(null);

  // Reset fields when opened/closed
  useEffect(() => {
    if (isOpen) {
      setErrorMessage(null);
      setIsSubmitting(false);
      setOtpSent(false);
      setOtpCode('');
    }
  }, [isOpen]);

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

  if (!isOpen) return null;

  // Initialize RecaptchaVerifier for Phone OTP
  const initRecaptcha = () => {
    if (recaptchaVerifier) return recaptchaVerifier;
    try {
      const verifier = new RecaptchaVerifier(auth, 'recaptcha-container', {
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

  // 1. Handle Email & Password Login
  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const normEmail = email.trim().toLowerCase();
    if (!normEmail) {
      setErrorMessage('Silakan masukkan alamat email Gmail Anda.');
      return;
    }
    if (!password) {
      setErrorMessage('Silakan masukkan password akun Anda.');
      return;
    }

    setIsSubmitting(true);
    try {
      await loginUser(normEmail, password);
      onClose();
      if (onLoginSuccess) onLoginSuccess();
    } catch (err: any) {
      setErrorMessage(err.message || 'Gagal masuk akun. Periksa kembali email dan password Anda.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // 2. Handle Google Login
  const handleGoogleLogin = async () => {
    setErrorMessage(null);
    setIsSubmitting(true);
    try {
      await loginWithGoogle();
      onClose();
      if (onLoginSuccess) onLoginSuccess();
    } catch (err: any) {
      setErrorMessage(err.message || 'Gagal login menggunakan akun Google.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // 3. Handle Phone OTP Request
  const handleSendPhoneOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const cleanPhone = phone.trim();
    if (!cleanPhone || cleanPhone.length < 9) {
      setErrorMessage('Masukkan nomor telepon yang valid (contoh: 08123456789 atau +628123456789).');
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
        throw new Error('Inisialisasi verifikasi bot (reCAPTCHA) gagal. Muat ulang halaman.');
      }
      const confirmation = await loginWithPhoneOtp(formattedPhone, verifier);
      setConfirmationResult(confirmation);
      setOtpSent(true);
      showToast('info', 'Kode OTP Terkirim', `Kode verifikasi telah dikirim via SMS ke ${formattedPhone}`);
    } catch (err: any) {
      setErrorMessage(err.message || 'Gagal mengirim kode verifikasi OTP. Pastikan Phone Auth aktif di Firebase.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // 3b. Handle Phone OTP Verification
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!otpCode || otpCode.length < 6) {
      setErrorMessage('Masukkan 6 digit kode OTP yang diterima.');
      return;
    }

    setIsSubmitting(true);
    try {
      await verifyPhoneOtpCode(confirmationResult, otpCode.trim());
      onClose();
      if (onLoginSuccess) onLoginSuccess();
    } catch (err: any) {
      setErrorMessage(err.message || 'Kode OTP salah atau telah kadaluarsa.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // 4. Handle Forgot Password
  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const normEmail = email.trim().toLowerCase();
    if (!normEmail) {
      setErrorMessage('Masukkan alamat email Gmail untuk pemulihan password.');
      return;
    }

    setIsSubmitting(true);
    try {
      await resetPasswordEmail(normEmail);
      setAuthMode('LOGIN');
    } catch (err: any) {
      setErrorMessage(err.message || 'Gagal mengirim email reset password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 relative overflow-hidden">
        {/* Invisible recaptcha container for phone auth */}
        <div id="recaptcha-container"></div>

        {/* Header */}
        <div className="flex justify-between items-center pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-linear-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-base text-slate-900">Portal</span>
                <span className="font-extrabold text-base text-blue-600">SIAKAD</span>
              </div>
              <p className="text-[11px] text-slate-500 font-medium">
                Autentikasi Terpadu Akun Sekolah
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Error notification banner */}
        {errorMessage && (
          <div className="mt-4 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2 animate-in fade-in">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="leading-relaxed font-semibold">{errorMessage}</div>
          </div>
        )}

        {/* Forgot Password Mode */}
        {authMode === 'FORGOT' ? (
          <form onSubmit={handleForgotPassword} className="mt-4 space-y-4">
            <div>
              <h4 className="text-sm font-extrabold text-slate-900">Pemulihan Password Akun</h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Masukkan email akun Gmail Anda. Tautan pengaturan ulang password akan dikirimkan otomatis melalui Firebase Auth.
              </p>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1.5">Alamat Email Gmail *</label>
              <div className="relative">
                <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  placeholder="contoh: nama@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setAuthMode('LOGIN');
                  setErrorMessage(null);
                }}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Kembali ke Login
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <span>Mengirim...</span>
                ) : (
                  <>
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Kirim Tautan</span>
                  </>
                )}
              </button>
            </div>
          </form>
        ) : (
          <div className="mt-4 space-y-4">
            {/* Login Methods Tabs */}
            <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-2xl text-[11px] font-bold">
              <button
                type="button"
                onClick={() => {
                  setLoginMethod('EMAIL');
                  setErrorMessage(null);
                }}
                className={`py-1.5 rounded-xl transition cursor-pointer text-center ${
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
                className={`py-1.5 rounded-xl transition cursor-pointer text-center ${
                  loginMethod === 'GOOGLE'
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Google
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoginMethod('PHONE');
                  setErrorMessage(null);
                }}
                className={`py-1.5 rounded-xl transition cursor-pointer text-center ${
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
              <form onSubmit={handleEmailLogin} className="space-y-3.5">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Email Akun (Gmail) *</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      placeholder="contoh: akun@gmail.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-bold text-slate-700">Password *</label>
                    <button
                      type="button"
                      onClick={() => setAuthMode('FORGOT')}
                      className="text-[11px] font-bold text-blue-600 hover:underline cursor-pointer"
                    >
                      Lupa Password?
                    </button>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="password"
                      required
                      placeholder="Masukkan password akun"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition cursor-pointer flex items-center justify-center gap-2 shadow-md shadow-blue-500/20 disabled:opacity-50 mt-1"
                >
                  {isSubmitting ? (
                    <span>Memverifikasi Akun...</span>
                  ) : (
                    <>
                      <span>Masuk ke SIAKAD</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500 leading-relaxed text-center">
                  Pendaftaran akun resmi dilakukan melalui pihak sekolah. Hubungi Tata Usaha jika belum memiliki akses.
                </div>
              </form>
            )}

            {/* METHOD 2: GOOGLE LOGIN */}
            {loginMethod === 'GOOGLE' && (
              <div className="space-y-4 py-2">
                <div className="text-center space-y-1">
                  <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto text-slate-700">
                    <svg className="w-6 h-6" viewBox="0 0 24 24">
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
                  <h4 className="text-xs font-extrabold text-slate-900">Autentikasi Akun Google</h4>
                  <p className="text-[11px] text-slate-500 max-w-xs mx-auto">
                    Sistem akan memverifikasi email Google Anda dengan identitas role yang terdaftar di Cloud Firestore SIAKAD.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={isSubmitting}
                  className="w-full py-3 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 rounded-xl text-xs font-bold transition cursor-pointer flex items-center justify-center gap-2.5 shadow-xs disabled:opacity-50"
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
                  <span>{isSubmitting ? 'Menghubungkan...' : 'Lanjutkan dengan Google'}</span>
                </button>
              </div>
            )}

            {/* METHOD 3: PHONE OTP */}
            {loginMethod === 'PHONE' && (
              <div className="space-y-3.5">
                {!otpSent ? (
                  <form onSubmit={handleSendPhoneOtp} className="space-y-3">
                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">
                        Nomor Handphone Terdaftar *
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          type="tel"
                          required
                          placeholder="08123456789 atau +628123456789"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                        />
                      </div>
                      <span className="text-[10px] text-slate-400 block mt-1">
                        Pastikan nomor sesuai dengan yang didaftarkan pada profil SIAKAD.
                      </span>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5 shadow-md shadow-blue-500/20 disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <span>Mengirim Kode SMS...</span>
                      ) : (
                        <>
                          <span>Kirim Kode OTP</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleVerifyOtp} className="space-y-3">
                    <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-800 space-y-1">
                      <div className="font-bold flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-blue-600" />
                        <span>Kode OTP Terkirim</span>
                      </div>
                      <p className="text-[11px] text-blue-700">
                        Masukkan 6 digit kode yang dikirim ke nomor <strong>{phone}</strong>.
                      </p>
                    </div>

                    <div>
                      <label className="text-xs font-bold text-slate-700 block mb-1">6 Digit Kode Verifikasi OTP *</label>
                      <input
                        type="text"
                        maxLength={6}
                        required
                        placeholder="123456"
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        className="w-full text-center tracking-[0.5em] font-mono text-base font-extrabold py-2 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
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
                        className="flex-1 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl transition cursor-pointer"
                      >
                        Ganti Nomor
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl transition cursor-pointer flex items-center justify-center gap-1 disabled:opacity-50"
                      >
                        {isSubmitting ? 'Memverifikasi...' : 'Verifikasi & Masuk'}
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            {/* Security Notice */}
            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
              <span className="flex items-center gap-1 font-semibold">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Role-Based Access Control (RBAC)
              </span>
              <span>Cloud Firestore Guarded</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
