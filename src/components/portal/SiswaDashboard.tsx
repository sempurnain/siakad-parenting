import React, { useState } from 'react';
import { useSiakad } from '../../context/SiakadContext';
import {
  Calendar,
  CalendarCheck2,
  TrendingUp,
  BookOpenCheck,
  Bell,
  Clock,
  Award,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';

import { Camera } from 'lucide-react';
import { ImageUpload } from '../common/ImageUpload';

interface SiswaDashboardProps {
  activeTabProp?: string;
  onTabChange?: (tab: string) => void;
}

export const SiswaDashboard: React.FC<SiswaDashboardProps> = ({ activeTabProp, onTabChange }) => {
  const { students, attendance, grades, assignments, schedules, announcements, showToast, updateStudentAvatar, currentUser } = useSiakad();
  const student = students.find(
    (s) =>
      (s.email && s.email.toLowerCase().trim() === currentUser?.email?.toLowerCase().trim()) ||
      s.id === currentUser?.id ||
      s.id === currentUser?.studentId
  ) || students[0];

  const [internalTab, setInternalTab] = useState<'jadwal' | 'presensi' | 'nilai' | 'tugas' | 'pengumuman'>('jadwal');
  const [showPhotoModal, setShowPhotoModal] = useState(false);

  const activeTab = (activeTabProp as any) || internalTab;
  const setActiveTab = (tab: any) => {
    setInternalTab(tab);
    if (onTabChange) onTabChange(tab);
  };

  const mySchedules = schedules.filter((s) => s.classId === student.classId);
  const myAttendance = attendance.filter((a) => a.studentId === student.id);
  const myGrades = grades.filter((g) => g.studentId === student.id);
  const myAssignments = assignments.filter((a) => a.classId === student.classId);

  return (
    <div className="space-y-6">
      {/* Student Profile Card */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative group">
            <img
              src={student.avatarUrl}
              alt={student.name}
              className="w-16 h-16 rounded-2xl object-cover ring-4 ring-blue-50 border border-slate-200 shadow-xs"
            />
            <button
              onClick={() => setShowPhotoModal(true)}
              title="Ganti Foto via Cloudinary"
              className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center text-xs shadow-xs transition cursor-pointer"
            >
              <Camera className="w-3 h-3" />
            </button>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                {student.className}
              </span>
              <span className="text-xs text-slate-400 font-mono">NISN: {student.nisn}</span>
            </div>
            <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 mt-1">
              {student.name}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Wali Murid: {student.guardianName} • Semester Ganjil 2025/2026
            </p>
          </div>
        </div>

        <div className="inline-flex items-center gap-2 px-3.5 py-2 bg-emerald-50 rounded-2xl border border-emerald-200 text-emerald-800 text-xs font-bold">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Status Kehadiran Hari Ini: HADIR (06:48 WIB)</span>
        </div>
      </div>

      {/* Tabs (Shown only if not in vertical sidebar layout) */}
      {!activeTabProp && (
        <div className="flex overflow-x-auto gap-2 pb-1 border-b border-slate-200">
          {[
            { id: 'jadwal', label: 'Jadwal Hari Ini & Mingguan', icon: Calendar },
            { id: 'tugas', label: `Tugas Sekolah (${myAssignments.length})`, icon: BookOpenCheck },
            { id: 'nilai', label: 'Nilai & E-Rapor Saya', icon: TrendingUp },
            { id: 'presensi', label: 'Riwayat Kehadiran Pribadi', icon: CalendarCheck2 },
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
              </button>
            );
          })}
        </div>
      )}

      {/* TAB 1: JADWAL */}
      {activeTab === 'jadwal' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-5">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Jadwal Pelajaran Kelas {student.className}</h3>
              <p className="text-xs text-slate-500 mt-0.5">Pastikan buku pelajaran dan tugas sudah dipersiapkan.</p>
            </div>
            <span className="text-xs font-semibold text-slate-400">Asia/Jakarta (WIB)</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {mySchedules.map((item) => (
              <div key={item.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-blue-600">{item.day}</span>
                  <span className="text-xs font-mono font-bold bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-700">
                    {item.startTime} - {item.endTime}
                  </span>
                </div>
                <h4 className="font-extrabold text-sm text-slate-900">{item.subjectName}</h4>
                <div className="text-xs text-slate-500 flex justify-between">
                  <span>{item.teacherName}</span>
                  <span className="font-semibold text-slate-700">{item.room}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: TUGAS */}
      {activeTab === 'tugas' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-5">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">Tugas & Pekerjaan Rumah (PR)</h3>
            <p className="text-xs text-slate-500 mt-0.5">Selesaikan tugas tepat waktu sebelum batas tenggat berakhir.</p>
          </div>

          <div className="space-y-4">
            {myAssignments.map((asg) => (
              <div key={asg.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-700">
                    {asg.subjectName}
                  </span>
                  <span className="text-xs font-mono font-bold text-rose-600">
                    Batas Akhir: {asg.dueDate}
                  </span>
                </div>
                <h4 className="text-base font-extrabold text-slate-900">{asg.title}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{asg.description}</p>
                <div className="flex items-center justify-between pt-2 border-t border-slate-200 text-xs">
                  <span className="text-slate-500">Guru: {asg.teacherName}</span>
                  <button
                    onClick={() => showToast('success', 'Tugas Terkirim', 'File tugas berhasil diunggah ke guru!')}
                    className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs transition cursor-pointer"
                  >
                    Kirim Jawaban Tugas
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: NILAI */}
      {activeTab === 'nilai' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-5">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">Rapor Capaian Belajar Pribadi</h3>
            <p className="text-xs text-slate-500 mt-0.5">Hasil penilaian tugas, ulangan harian, dan evaluasi semester.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myGrades.map((g) => (
              <div key={g.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex justify-between items-center">
                  <h4 className="font-extrabold text-sm text-slate-900">{g.subjectName}</h4>
                  <span className="w-8 h-8 rounded-xl bg-blue-600 text-white font-black text-xs flex items-center justify-center">
                    {g.letterGrade}
                  </span>
                </div>
                <div className="grid grid-cols-4 gap-2 text-center py-2 bg-white rounded-xl border border-slate-200">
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
                <div className="text-[11px] text-slate-600 bg-blue-50/50 p-2.5 rounded-xl border border-blue-100 italic">
                  &quot;{g.teacherNotes}&quot;
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: PRESENSI */}
      {activeTab === 'presensi' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-5">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">Riwayat Kehadiran Pribadi</h3>
            <p className="text-xs text-slate-500 mt-0.5">Catatan presensi masuk kelas yang tercatat di sistem.</p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-y border-slate-200">
                <tr>
                  <th className="py-3 px-4">Tanggal</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Jam Hadir</th>
                  <th className="py-3 px-4">Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {myAttendance.map((rec) => (
                  <tr key={rec.id}>
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-800">{rec.date}</td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-100 text-emerald-800">
                        {rec.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-600">{rec.checkInTime || '-'}</td>
                    <td className="py-3.5 px-4 text-slate-600">{rec.notes || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: PENGUMUMAN */}
      {activeTab === 'pengumuman' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-4">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">Pengumuman & Kalender Kegiatan</h3>
            <p className="text-xs text-slate-500 mt-0.5">Informasi resmi dari guru dan tata usaha untuk siswa.</p>
          </div>

          <div className="space-y-3">
            {announcements.map((ann) => (
              <div key={ann.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-700">
                    {ann.category}
                  </span>
                  <span className="text-xs text-slate-400">{ann.publishedAt}</span>
                </div>
                <h4 className="text-sm font-extrabold text-slate-900">{ann.title}</h4>
                <p className="text-xs text-slate-600">{ann.content}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Cloudinary Student Photo Upload Modal */}
      {showPhotoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-base font-extrabold text-slate-900">
              Ganti Foto Profil Siswa ({student.name})
            </h3>
            <p className="text-xs text-slate-500">
              Unggah langsung ke Cloudinary (Preset: <span className="font-mono text-blue-600">sistem siakad parenting</span>)
            </p>

            <ImageUpload
              currentImageUrl={student.avatarUrl}
              onUploadSuccess={(newUrl) => {
                updateStudentAvatar(student.id, newUrl);
                setShowPhotoModal(false);
              }}
              folder="siakad/students"
              shape="circle"
              label="Pilih Foto Baru:"
            />

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowPhotoModal(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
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
