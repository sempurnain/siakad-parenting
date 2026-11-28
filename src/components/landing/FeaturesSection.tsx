import React from 'react';
import {
  CalendarCheck2,
  FileSpreadsheet,
  CreditCard,
  Calendar,
  BookOpenCheck,
  Megaphone,
  Images,
  ShieldCheck,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { UserRole } from '../../types/siakad';

interface FeaturesSectionProps {
  onOpenPortalWithRole: (role: UserRole) => void;
}

export const FeaturesSection: React.FC<FeaturesSectionProps> = ({ onOpenPortalWithRole }) => {
  const features = [
    {
      icon: CalendarCheck2,
      color: 'text-blue-600',
      bg: 'bg-blue-50 border-blue-100 group-hover:border-blue-300',
      title: 'Presensi & Kehadiran Digital',
      desc: 'Guru mencatat presensi harian secara digital. Wali murid langsung menerima laporan real-time jam kedatangan, izin, sakit, atau ketidakhadiran ananda.',
      badges: ['Real-Time', 'Notif Instan'],
      targetRole: 'WALI' as UserRole,
      actionText: 'Lihat Presensi Anak',
    },
    {
      icon: TrendingUp,
      color: 'text-orange-600',
      bg: 'bg-orange-50 border-orange-100 group-hover:border-orange-300',
      title: 'E-Rapor & Perkembangan Belajar',
      desc: 'Transparansi nilai ulangan harian, tugas, UTS, hingga UAS dengan grafik kemajuan belajar dan catatan perkembangan karakter siswa dari wali kelas.',
      badges: ['Grafik Nilai', 'Catatan Karakter'],
      targetRole: 'WALI' as UserRole,
      actionText: 'Lihat Rapor Siswa',
    },
    {
      icon: CreditCard,
      color: 'text-purple-600',
      bg: 'bg-purple-50 border-purple-100 group-hover:border-purple-300',
      title: 'Pembayaran SPP Online (QRIS & VA)',
      desc: 'Bayar SPP mudah melalui QRIS instan atau Virtual Account BCA, BRI, dan Mandiri. Status otomatis lunas dan kuitansi resmi terbit tanpa kirim struk manual.',
      badges: ['QRIS & VA', 'Settlement Otomatis'],
      targetRole: 'WALI' as UserRole,
      actionText: 'Lihat Pembayaran SPP',
    },
    {
      icon: BookOpenCheck,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50 border-emerald-100 group-hover:border-emerald-300',
      title: 'Manajemen Tugas & Materi Kelas',
      desc: 'Guru membagikan materi dan tugas belajar secara terstruktur. Siswa mengumpulkan tugas dan guru memberi skor serta masukan konstruktif.',
      badges: ['Modul Guru', 'Upload Tugas'],
      targetRole: 'GURU' as UserRole,
      actionText: 'Kelola Tugas Kelas',
    },
    {
      icon: Calendar,
      color: 'text-indigo-600',
      bg: 'bg-indigo-50 border-indigo-100 group-hover:border-indigo-300',
      title: 'Jadwal & Kalender Akademik',
      desc: 'Informasi lengkap jadwal pelajaran harian, agenda ujian semester, libur nasional, hingga agenda rapat wali murid terpusat dalam satu kalender interaktif.',
      badges: ['Sinkronisasi', 'Semua Kelas'],
      targetRole: 'SISWA' as UserRole,
      actionText: 'Lihat Jadwal Pelajaran',
    },
    {
      icon: Megaphone,
      color: 'text-rose-600',
      bg: 'bg-rose-50 border-rose-100 group-hover:border-rose-300',
      title: 'Broadcast Pengumuman Resmi',
      desc: 'Surat edaran sekolah, pengumuman darurat, dan informasi kegiatan dikirim langsung ke dasbor wali murid dan guru dengan penanda urgensi pesan.',
      badges: ['Surat Edaran', 'Terverifikasi'],
      targetRole: 'ADMIN' as UserRole,
      actionText: 'Kelola Pengumuman',
    },
    {
      icon: Images,
      color: 'text-cyan-600',
      bg: 'bg-cyan-50 border-cyan-100 group-hover:border-cyan-300',
      title: 'Dokumentasi Galeri & Cloudinary',
      desc: 'Penyimpanan foto kegiatan sekolah, karya seni siswa, serta dokumentasi ekstrakurikuler yang tersimpan rapi dan aman berbasis cloud storage.',
      badges: ['Cloud Storage', 'Media Sekolah'],
      targetRole: 'GURU' as UserRole,
      actionText: 'Buka Galeri Media',
    },
    {
      icon: ShieldCheck,
      color: 'text-teal-600',
      bg: 'bg-teal-50 border-teal-100 group-hover:border-teal-300',
      title: 'Audit Log & Rekonsiliasi Transaksi',
      desc: 'Pencatatan menyeluruh setiap perubahan nilai, presensi, dan konfirmasi transaksi keuangan sekolah demi menjamin integritas dan akuntabilitas data.',
      badges: ['Keamanan Data', 'Anti-Manipulasi'],
      targetRole: 'ADMIN' as UserRole,
      actionText: 'Lihat Audit Log TU',
    },
  ];

  return (
    <section id="services" className="py-24 bg-slate-50/70 border-b border-slate-200/60 relative">
      <span id="fitur" className="absolute -top-20"></span>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="text-blue-600 font-bold uppercase tracking-wider text-xs md:text-sm">
            Modul & Layanan Sekolah
          </span>
          <h2 className="text-3xl md:text-5xl font-extrabold text-slate-900 mt-2 mb-4 tracking-tight">
            Fitur Unggulan <span className="text-blue-600">SIAKAD Parenting</span>
          </h2>
          <p className="text-slate-600 text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
            Dirancang khusus dengan standar alur operasional sekolah di Indonesia. Setiap modul saling terhubung dan diamankan dengan hak akses terisolasi.
          </p>
        </div>

        {/* Grid cards matching Beresin visual style */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((item, idx) => {
            const Icon = item.icon;
            return (
              <div
                key={idx}
                className="bg-white p-7 rounded-3xl border border-slate-200/90 shadow-2xs hover:shadow-xl transition-all duration-300 group relative overflow-hidden flex flex-col hover:-translate-y-1.5"
              >
                <div
                  className={`w-13 h-13 rounded-2xl flex items-center justify-center mb-5 ${item.color} ${item.bg} border transition-all`}
                >
                  <Icon className="w-6 h-6" />
                </div>

                <h3 className="text-lg font-bold text-slate-900 mb-2.5 leading-snug">
                  {item.title}
                </h3>

                <p className="text-slate-600 text-xs leading-relaxed mb-5 flex-1 font-normal">
                  {item.desc}
                </p>

                <div className="flex gap-1.5 mb-6 flex-wrap">
                  {item.badges.map((b, bIdx) => (
                    <span
                      key={bIdx}
                      className="px-2 py-0.5 bg-slate-100 text-slate-600 text-[10px] font-bold uppercase tracking-wider rounded-md border border-slate-200/70"
                    >
                      {b}
                    </span>
                  ))}
                </div>

                <button
                  onClick={() => onOpenPortalWithRole(item.targetRole)}
                  className="flex items-center gap-2 text-xs font-bold text-slate-900 hover:text-blue-600 transition-all group-hover:gap-2.5 mt-auto pt-2 border-t border-slate-100 cursor-pointer text-left"
                >
                  <span className="relative">
                    {item.actionText}
                    <span className="absolute left-0 bottom-0 w-0 h-0.5 bg-blue-600 transition-all group-hover:w-full"></span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
