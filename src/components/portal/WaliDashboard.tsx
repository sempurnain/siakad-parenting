import React, { useState } from 'react';
import { useSiakad } from '../../context/SiakadContext';
import { Invoice } from '../../types/siakad';
import { PaymentModal } from './PaymentModal';
import {
  User,
  CalendarCheck2,
  TrendingUp,
  CreditCard,
  Calendar,
  Bell,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  Download,
  Receipt,
  GraduationCap,
  Sparkles,
  Phone,
  MessageCircle,
  Award,
  ChevronRight,
  ShieldCheck,
  Camera,
} from 'lucide-react';

import { ImageUpload } from '../common/ImageUpload';

interface WaliDashboardProps {
  activeTabProp?: string;
  onTabChange?: (tab: string) => void;
}

export const WaliDashboard: React.FC<WaliDashboardProps> = ({ activeTabProp, onTabChange }) => {
  const {
    students,
    selectedChild,
    attendance,
    grades,
    invoices,
    schedules,
    announcements,
    updateStudentAvatar,
  } = useSiakad();

  const [internalTab, setInternalTab] = useState<'ringkasan' | 'presensi' | 'nilai' | 'spp' | 'jadwal' | 'pengumuman'>('ringkasan');
  const [selectedInvoiceToPay, setSelectedInvoiceToPay] = useState<Invoice | null>(null);
  const [showPhotoModal, setShowPhotoModal] = useState(false);

  const activeTab = (activeTabProp as any) || internalTab;
  const setActiveTab = (tab: any) => {
    setInternalTab(tab);
    if (onTabChange) onTabChange(tab);
  };

  // Filter data for selected child
  const child = selectedChild || students[0];
  const childInvoices = invoices.filter((inv) => inv.studentId === child?.id);
  const childAttendance = attendance.filter((a) => a.studentId === child?.id);
  const childGrades = grades.filter((g) => g.studentId === child?.id);
  const childSchedules = schedules.filter((s) => s.classId === child?.classId);

  // Today's attendance
  const today = new Date().toISOString().split('T')[0];
  const todayAttendance = childAttendance.find((a) => a.date === today) || childAttendance[0];

  // Attendance stats
  const totalAtt = childAttendance.length || 1;
  const hadirCount = childAttendance.filter((a) => a.status === 'HADIR').length;
  const sakitCount = childAttendance.filter((a) => a.status === 'SAKIT').length;
  const izinCount = childAttendance.filter((a) => a.status === 'IZIN').length;
  const alpaCount = childAttendance.filter((a) => a.status === 'ALPA').length;
  const attendanceRate = Math.round((hadirCount / totalAtt) * 100);

  // Academic GPA approximation
  const avgGrade =
    childGrades.length > 0
      ? Math.round(
          (childGrades.reduce((acc, curr) => acc + curr.finalScore, 0) / childGrades.length) * 10
        ) / 10
      : 89.5;

  // Unpaid invoices
  const unpaidCount = childInvoices.filter((i) => i.status === 'UNPAID').length;

  return (
    <div className="space-y-6">
      {/* Top Banner: Child Switcher & Welcome */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-2xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="relative group">
              <img
                src={child?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80'}
                alt={child?.name}
                className="w-16 h-16 rounded-2xl object-cover ring-4 ring-blue-50 border border-slate-200 shadow-xs"
              />
              <button
                onClick={() => setShowPhotoModal(true)}
                title="Ganti Foto Anak via Cloudinary"
                className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center text-xs shadow-xs transition cursor-pointer"
              >
                <Camera className="w-3 h-3" />
              </button>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                  {child?.className}
                </span>
                <span className="text-xs text-slate-400 font-mono">NISN: {child?.nisn}</span>
              </div>
              <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 mt-1">
                {child?.name}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Wali Kelas: Drs. H. Ahmad Fauzi, M.Pd. • Semester Ganjil 2025/2026
              </p>
            </div>
          </div>

          {/* Strictly 1-to-1 Verified Relation Banner (Ketentuan Khusus Role Wali Murid) */}
          <div className="flex items-center gap-3 bg-emerald-50/80 px-4 py-3 rounded-2xl border border-emerald-200">
            <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-extrabold text-emerald-900 flex items-center gap-1.5">
                <span>Relasi 1 Wali = 1 Siswa (Terverifikasi)</span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
              </div>
              <div className="text-[11px] text-emerald-700 font-medium">
                Akun hanya dapat memantau data ananda: <strong className="text-emerald-900">{child?.name}</strong> ({child?.className})
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Nav Tabs for Wali Murid (Shown only if not in vertical sidebar layout) */}
      {!activeTabProp && (
        <div className="flex overflow-x-auto gap-2 pb-1 border-b border-slate-200">
          {[
            { id: 'ringkasan', label: 'Ringkasan Dasbor', icon: Sparkles },
            { id: 'presensi', label: 'Presensi Kehadiran', icon: CalendarCheck2 },
            { id: 'nilai', label: 'E-Rapor & Nilai', icon: TrendingUp },
            {
              id: 'spp',
              label: `Tagihan SPP ${unpaidCount > 0 ? `(${unpaidCount})` : ''}`,
              icon: CreditCard,
              badge: unpaidCount > 0 ? 'bg-rose-500 text-white' : undefined,
            },
            { id: 'jadwal', label: 'Jadwal Pelajaran', icon: Calendar },
            { id: 'pengumuman', label: 'Pengumuman Sekolah', icon: Bell },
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
                {tab.badge && (
                  <span className={`text-[10px] font-black px-1.5 py-0.2 rounded-full ${tab.badge}`}>
                    {unpaidCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}

      {/* TAB 1: RINGKASAN */}
      {activeTab === 'ringkasan' && (
        <div className="space-y-6">
          {/* 3 Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {/* Metric 1: Presensi Hari Ini */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Presensi Hari Ini
                </span>
                <span className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-slate-900">
                  {todayAttendance?.status === 'HADIR' ? 'HADIR' : todayAttendance?.status || 'HADIR'}
                </span>
                <span className="text-xs text-emerald-600 font-bold">
                  {todayAttendance?.checkInTime || '06:48 WIB'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Catatan: {todayAttendance?.notes || 'Tepat waktu, seragam rapi'}
              </p>
            </div>

            {/* Metric 2: Rata-rata Nilai */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Rata-rata Rapor
                </span>
                <span className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                  <Award className="w-4 h-4" />
                </span>
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-black text-slate-900">{avgGrade}</span>
                <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800">
                  Predikat A
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1">Dari 4 mata pelajaran terdaftar semester ini</p>
            </div>

            {/* Metric 3: Status Tagihan SPP */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Status SPP Oktober
                </span>
                <span className="w-8 h-8 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
                  <CreditCard className="w-4 h-4" />
                </span>
              </div>
              {childInvoices.find((i) => i.status === 'UNPAID') ? (
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-black text-rose-600">Rp 650.000</span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-700">
                      Belum Bayar
                    </span>
                  </div>
                  <button
                    onClick={() => setActiveTab('spp')}
                    className="mt-2 text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 cursor-pointer"
                  >
                    <span>Bayar Sekarang via QRIS / VA</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div>
                  <div className="text-xl font-black text-emerald-600">LUNAS SAH</div>
                  <p className="text-xs text-slate-500 mt-1">Terverifikasi sistem gateway</p>
                </div>
              )}
            </div>
          </div>

          {/* Quick Schedule Today & Announcements */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Jadwal Pelajaran Hari Ini */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <h3 className="font-extrabold text-base text-slate-900">Jadwal Pelajaran Hari Ini</h3>
                </div>
                <span className="text-xs font-semibold text-slate-400">Rabu, Asia/Jakarta</span>
              </div>
              <div className="space-y-3">
                {childSchedules.slice(0, 3).map((item, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 flex items-center justify-between"
                  >
                    <div>
                      <div className="text-xs font-bold text-slate-900">{item.subjectName}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {item.teacherName} • {item.room}
                      </div>
                    </div>
                    <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-xl bg-white border border-slate-200 text-blue-700">
                      {item.startTime} - {item.endTime}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Pengumuman Terbaru */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-rose-500" />
                  <h3 className="font-extrabold text-base text-slate-900">Pengumuman Terkini</h3>
                </div>
                <button
                  onClick={() => setActiveTab('pengumuman')}
                  className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                >
                  Lihat Semua
                </button>
              </div>
              <div className="space-y-3">
                {announcements.slice(0, 2).map((ann) => (
                  <div key={ann.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-700">
                        {ann.category}
                      </span>
                      <span className="text-[11px] text-slate-400">{ann.publishedAt}</span>
                    </div>
                    <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{ann.title}</h4>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                      {ann.content}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PRESENSI */}
      {activeTab === 'presensi' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Rekap Presensi & Kehadiran Siswa</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Riwayat kehadiran ananda {child?.name} selama bulan berjalan.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 font-bold text-xs border border-emerald-200">
                Hadir: {hadirCount} hari ({attendanceRate}%)
              </div>
              <div className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 font-bold text-xs border border-blue-200">
                Izin/Sakit: {sakitCount + izinCount} hari
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-y border-slate-200">
                <tr>
                  <th className="py-3 px-4">Tanggal</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Jam Masuk</th>
                  <th className="py-3 px-4">Catatan Wali Kelas</th>
                  <th className="py-3 px-4">Petugas Pencatat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {childAttendance.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4 font-mono font-semibold text-slate-800">{rec.date}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[10px] font-black tracking-wider ${
                          rec.status === 'HADIR'
                            ? 'bg-emerald-100 text-emerald-800'
                            : rec.status === 'SAKIT'
                            ? 'bg-amber-100 text-amber-800'
                            : rec.status === 'IZIN'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {rec.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 font-mono">{rec.checkInTime || '-'}</td>
                    <td className="py-3.5 px-4 text-slate-600">{rec.notes || '-'}</td>
                    <td className="py-3.5 px-4 text-slate-500">{rec.recordedBy}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: NILAI & E-RAPOR */}
      {activeTab === 'nilai' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">E-Rapor & Capaian Kompetensi Siswa</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Nilai ulangan, UTS, UAS, dan evaluasi karakter semester ganjil 2025/2026.
              </p>
            </div>
            <button
              onClick={() => window.print()}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Unduh Salinan Rapor</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {childGrades.map((g) => (
              <div
                key={g.id}
                className="p-5 rounded-2xl border border-slate-200/90 bg-slate-50/50 hover:bg-white hover:shadow-md transition space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h4 className="font-extrabold text-sm text-slate-900">{g.subjectName}</h4>
                  <span className="w-8 h-8 rounded-xl bg-blue-600 text-white font-black text-sm flex items-center justify-center">
                    {g.letterGrade}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center py-2 bg-white rounded-xl border border-slate-200/60">
                  <div>
                    <div className="text-[10px] text-slate-400">Tugas 1</div>
                    <div className="text-xs font-bold text-slate-800">{g.tugas1}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">Tugas 2</div>
                    <div className="text-xs font-bold text-slate-800">{g.tugas2}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">UTS</div>
                    <div className="text-xs font-bold text-slate-800">{g.uts}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-slate-400">UAS</div>
                    <div className="text-xs font-bold text-slate-800">{g.uas}</div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-slate-500">Nilai Akhir: <strong className="text-blue-700">{g.finalScore}</strong></span>
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    Sikap: {g.attitudeGrade}
                  </span>
                </div>

                <div className="text-[11px] text-slate-600 bg-blue-50/50 p-2.5 rounded-xl border border-blue-100/70 italic">
                  &quot;{g.teacherNotes}&quot;
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: TAGIHAN SPP */}
      {activeTab === 'spp' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Tagihan & Riwayat Pembayaran SPP</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Pembayaran SPP diverifikasi otomatis via QRIS dan Virtual Account tanpa perlu mengirim slip bukti transfer.
              </p>
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>Payment Gateway Midtrans / Xendit Sandbox</span>
            </div>
          </div>

          <div className="space-y-4">
            {childInvoices.map((inv) => (
              <div
                key={inv.id}
                className={`p-5 rounded-3xl border transition flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  inv.status === 'PAID'
                    ? 'bg-slate-50/60 border-slate-200'
                    : 'bg-white border-rose-200 shadow-sm ring-2 ring-rose-50'
                }`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold text-slate-500">{inv.invoiceNumber}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase ${
                        inv.status === 'PAID'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      {inv.status === 'PAID' ? 'LUNAS SAH' : 'BELUM DIBAYAR'}
                    </span>
                  </div>
                  <h4 className="text-base font-extrabold text-slate-900">{inv.title}</h4>
                  <p className="text-xs text-slate-500">{inv.description}</p>
                  {inv.status === 'PAID' ? (
                    <div className="text-[11px] text-emerald-700 font-medium pt-1">
                      Dibayar melalui {inv.paymentMethod} • Ref: {inv.paymentRef} pada {inv.paidAt}
                    </div>
                  ) : (
                    <div className="text-[11px] text-rose-600 font-bold pt-1">
                      Batas Waktu: {inv.dueDate}
                    </div>
                  )}
                </div>

                <div className="flex md:flex-col items-center md:items-end justify-between gap-3">
                  <div className="text-right">
                    <div className="text-[11px] text-slate-400">Nominal</div>
                    <div className="text-lg md:text-xl font-black text-slate-900">
                      Rp {inv.amount.toLocaleString('id-ID')}
                    </div>
                  </div>

                  {inv.status === 'UNPAID' ? (
                    <button
                      onClick={() => setSelectedInvoiceToPay(inv)}
                      className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-extrabold shadow-md shadow-blue-600/30 flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <CreditCard className="w-3.5 h-3.5" />
                      <span>Bayar Sekarang</span>
                    </button>
                  ) : (
                    <button
                      onClick={() => setSelectedInvoiceToPay(inv)}
                      className="px-4 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                    >
                      <Receipt className="w-3.5 h-3.5 text-blue-600" />
                      <span>Lihat Kuitansi</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: JADWAL */}
      {activeTab === 'jadwal' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-6">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">Jadwal Belajar Mingguan</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Jadwal pelajaran resmi kelas {child?.className} tahun ajaran 2025/2026.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat'].map((day) => {
              const daySchedules = childSchedules.filter((s) => s.day === day);
              return (
                <div key={day} className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center justify-between mb-3 border-b border-slate-200 pb-2">
                    <span className="font-extrabold text-sm text-slate-900">{day}</span>
                    <span className="text-[10px] text-blue-600 font-bold bg-blue-50 px-2 py-0.5 rounded">
                      {daySchedules.length} Mapel
                    </span>
                  </div>
                  {daySchedules.length > 0 ? (
                    <div className="space-y-2">
                      {daySchedules.map((item) => (
                        <div key={item.id} className="p-2.5 rounded-xl bg-white border border-slate-200/60">
                          <div className="text-xs font-bold text-slate-900">{item.subjectName}</div>
                          <div className="text-[10px] text-slate-500 mt-0.5 flex justify-between">
                            <span>{item.teacherName}</span>
                            <span className="font-mono text-blue-700">{item.startTime}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-slate-400 text-xs">Kegiatan Ekstrakurikuler</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 6: PENGUMUMAN */}
      {activeTab === 'pengumuman' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-4">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">Pengumuman & Surat Edaran Resmi</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Informasi terkini dari pihak kepala sekolah dan komite untuk wali murid.
            </p>
          </div>

          <div className="space-y-4">
            {announcements.map((ann) => (
              <div key={ann.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-700">
                    {ann.category}
                  </span>
                  <span className="text-xs text-slate-400">{ann.publishedAt}</span>
                </div>
                <h4 className="text-base font-extrabold text-slate-900">{ann.title}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{ann.content}</p>
                <div className="text-[11px] text-slate-400 pt-2 border-t border-slate-200">
                  Diterbitkan oleh: <strong className="text-slate-700">{ann.authorName}</strong>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Payment Gateway Modal trigger */}
      {selectedInvoiceToPay && (
        <PaymentModal
          invoice={selectedInvoiceToPay}
          onClose={() => setSelectedInvoiceToPay(null)}
        />
      )}

      {/* Cloudinary Child Photo Upload Modal */}
      {showPhotoModal && child && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-base font-extrabold text-slate-900">
              Ganti Foto Profil Siswa ({child.name})
            </h3>
            <p className="text-xs text-slate-500">
              Unggah langsung ke Cloudinary (Preset: <span className="font-mono text-blue-600">sistem siakad parenting</span>)
            </p>

            <ImageUpload
              currentImageUrl={child.avatarUrl}
              onUploadSuccess={(newUrl) => {
                updateStudentAvatar(child.id, newUrl);
                setShowPhotoModal(false);
              }}
              folder="siakad/students"
              shape="circle"
              label="Pilih Foto Baru:"
            />

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowPhotoModal(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
