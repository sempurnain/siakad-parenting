import React, { useState } from 'react';
import { useSiakad } from '../../context/SiakadContext';
import { initialClasses } from '../../data/mockData';
import {
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Database,
  Cloud,
  ShieldCheck,
  RefreshCw,
  Users,
  GraduationCap,
  Calendar,
  Sparkles,
  Layers,
  X,
} from 'lucide-react';

export const CleanDataManagement: React.FC = () => {
  const {
    students,
    teachers,
    guardians,
    schedules,
    attendance,
    grades,
    invoices,
    resetToDefaults,
    registerStudentAndGuardian,
    showToast,
  } = useSiakad();

  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [confirmInput, setConfirmInput] = useState('');
  const [isSeedingNewData, setIsSeedingNewData] = useState(false);

  const handlePurgeAll = () => {
    if (confirmInput.trim().toUpperCase() !== 'BERSIHKAN') {
      showToast('error', 'Konfirmasi Gagal', 'Ketik kata BERSIHKAN dengan tepat untuk mengonfirmasi.');
      return;
    }
    resetToDefaults();
    setIsConfirmModalOpen(false);
    setConfirmInput('');
    showToast(
      'success',
      'Pembersihan Data Berhasil',
      'Seluruh data lama peserta didik, dewan guru, wali murid, dan jadwal telah dibersihkan. Sistem siap menerima data baru.'
    );
  };

  const handleSeedClean2026Data = async () => {
    setIsSeedingNewData(true);
    try {
      // 1. First reset
      resetToDefaults();

      // 2. Register first student-guardian pair (Tahun Ajaran 2026/2027)
      await registerStudentAndGuardian({
        studentName: 'Sarah Az-Zahra Gunawan',
        studentNisn: '0098123456',
        studentNis: '260101',
        studentGender: 'P',
        classId: 'CLS-7A',
        studentEmail: 'sarah.azzahra2026@gmail.com',
        studentPassword: 'Password123!',
        studentPhone: '0812-9876-1101',
        studentBirthDate: '2013-04-18',
        studentAddress: 'Jl. Gajayana No. 50, Dinoyo, Kecamatan Lowokwaru, Kota Malang, Jawa Timur 65144',
        studentAvatarUrl:
          'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        guardianName: 'Ir. Hendra Gunawan',
        guardianRelationship: 'Ayah',
        guardianEmail: 'hendra.gunawan2026@gmail.com',
        guardianPassword: 'Password123!',
        guardianPhone: '0812-3456-7890',
        guardianOccupation: 'Konsultan Teknik Sipil',
        guardianAddress: 'Jl. Gajayana No. 50, Dinoyo, Kecamatan Lowokwaru, Kota Malang, Jawa Timur 65144',
        guardianAvatarUrl:
          'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      });

      // 3. Register second student-guardian pair
      await registerStudentAndGuardian({
        studentName: 'Muhammad Raihan Pratama',
        studentNisn: '0087654321',
        studentNis: '260102',
        studentGender: 'L',
        classId: 'CLS-7A',
        studentEmail: 'raihan.pratama2026@gmail.com',
        studentPassword: 'Password123!',
        studentPhone: '0813-8822-4411',
        studentBirthDate: '2013-09-02',
        studentAddress: 'Jl. Gajayana No. 50, Dinoyo, Kecamatan Lowokwaru, Kota Malang, Jawa Timur 65144',
        studentAvatarUrl:
          'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
        guardianName: 'Dra. Hj. Nur Aini',
        guardianRelationship: 'Ibu',
        guardianEmail: 'nur.aini2026@gmail.com',
        guardianPassword: 'Password123!',
        guardianPhone: '0813-9988-7766',
        guardianOccupation: 'Dosen Universitas',
        guardianAddress: 'Jl. Gajayana No. 50, Dinoyo, Kecamatan Lowokwaru, Kota Malang, Jawa Timur 65144',
        guardianAvatarUrl:
          'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
      });

      showToast(
        'success',
        'Inisialisasi Data Baru 2026 Berhasil',
        'Data baru peserta didik dan wali murid tahun ajaran 2026/2027 telah terverifikasi.'
      );
    } catch (err: any) {
      showToast('error', 'Gagal Inisialisasi Data', err.message);
    } finally {
      setIsSeedingNewData(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-2xs">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700">
            Ketentuan Butir 5: Penghapusan Data Lama
          </span>
          <span className="text-xs text-slate-400 font-mono">Clean Slate System</span>
        </div>
        <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 mt-1">
          Pembersihan Data Lama & Reset Sistem ke Data Baru
        </h2>
        <p className="text-xs text-slate-500 mt-0.5 max-w-3xl">
          Hapus seluruh data lama yang berkaitan dengan peserta didik, wali murid, dan dewan guru agar sistem dapat dimulai dengan data baru. Konfigurasi Firebase, Cloudinary, struktur database, dan kode program tetap aman dipertahankan.
        </p>
      </div>

      {/* Safety Guarantee Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Protected items */}
        <div className="bg-emerald-50/70 border border-emerald-200 rounded-3xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-emerald-800 font-extrabold text-sm">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <span>Komponen Tetap Aman & Tidak Akan Terhapus:</span>
          </div>
          <ul className="text-xs text-emerald-900 space-y-2">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong>Konfigurasi Firebase:</strong> Project ID (<code>sistem-siakad-parenting</code>), Firebase Auth, dan Cloud Firestore.
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong>Konfigurasi Cloudinary:</strong> Cloud Name (<code>dr3evkwcu</code>), Upload Preset (<code>sistem siakad parenting</code>).
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong>Struktur Database & Rules:</strong> Skema collection Firestore & Security Rules (<code>firestore.rules</code>).
              </span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span>
                <strong>Kode Program & Navigasi:</strong> Sidebar vertikal, logika RBAC, dan front controller PHP 8.2.
              </span>
            </li>
          </ul>
        </div>

        {/* Affected items */}
        <div className="bg-rose-50/70 border border-rose-200 rounded-3xl p-5 space-y-3">
          <div className="flex items-center gap-2 text-rose-800 font-extrabold text-sm">
            <Trash2 className="w-5 h-5 text-rose-600" />
            <span>Data Lama yang Akan Dihapus Bersih:</span>
          </div>
          <ul className="text-xs text-rose-900 space-y-2">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0"></span>
              <span>Seluruh data peserta didik lama beserta foto dan NISN terkait.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0"></span>
              <span>Seluruh akun wali murid lama beserta relasi 1-ke-1 yang sudah usang.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0"></span>
              <span>Data dewan guru lama dan penugasan rombel kelas lama.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0"></span>
              <span>Riwayat presensi, e-rapor, dan tagihan SPP dari periode sebelumnya.</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Current Operational Records Count */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-4">
        <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider">
          Jumlah Record Operasional Saat Ini:
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
            <div className="text-2xl font-black text-slate-900">{students.length}</div>
            <div className="text-xs font-bold text-slate-500 mt-0.5">Peserta Didik</div>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
            <div className="text-2xl font-black text-slate-900">{guardians.length}</div>
            <div className="text-xs font-bold text-slate-500 mt-0.5">Wali Murid</div>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
            <div className="text-2xl font-black text-slate-900">{teachers.length}</div>
            <div className="text-xs font-bold text-slate-500 mt-0.5">Dewan Guru</div>
          </div>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center">
            <div className="text-2xl font-black text-slate-900">{schedules.length}</div>
            <div className="text-xs font-bold text-slate-500 mt-0.5">Jadwal Sesi</div>
          </div>
        </div>

        {/* Action Controls */}
        <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
          <button
            onClick={() => setIsConfirmModalOpen(true)}
            className="w-full sm:w-auto px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xs cursor-pointer transition"
          >
            <Trash2 className="w-4 h-4" />
            <span>Bersihkan & Hapus Seluruh Data Lama</span>
          </button>

          <button
            onClick={handleSeedClean2026Data}
            disabled={isSeedingNewData}
            className="w-full sm:w-auto px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xs cursor-pointer transition disabled:opacity-50"
          >
            {isSeedingNewData ? (
              <Sparkles className="w-4 h-4 animate-spin" />
            ) : (
              <RefreshCw className="w-4 h-4" />
            )}
            <span>Inisialisasi Data Baru Bersih (T.A. 2026/2027)</span>
          </button>
        </div>
      </div>

      {/* Confirmation Modal */}
      {isConfirmModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="text-base font-extrabold text-slate-900">
                Konfirmasi Penghapusan Data Lama
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Tindakan ini akan menghapus seluruh data peserta didik, wali murid, guru, dan jadwal lama dari penyimpanan lokal dan Firestore. Pengaturan Firebase & Cloudinary tetap utuh.
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <label className="text-xs font-bold text-slate-700 block text-center">
                Ketik <strong className="text-rose-600 font-mono">BERSIHKAN</strong> untuk melanjutkan:
              </label>
              <input
                type="text"
                placeholder="BERSIHKAN"
                value={confirmInput}
                onChange={(e) => setConfirmInput(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border rounded-xl text-center text-xs font-mono font-bold uppercase outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsConfirmModalOpen(false);
                  setConfirmInput('');
                }}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handlePurgeAll}
                disabled={confirmInput.trim().toUpperCase() !== 'BERSIHKAN'}
                className="px-5 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Hapus Sekarang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
