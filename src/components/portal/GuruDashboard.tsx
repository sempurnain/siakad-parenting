import React, { useState } from 'react';
import { useSiakad } from '../../context/SiakadContext';
import { AttendanceStatus, GradeRecord } from '../../types/siakad';
import {
  CalendarCheck2,
  TrendingUp,
  BookOpenCheck,
  Calendar,
  Image,
  Upload,
  CheckCircle2,
  Clock,
  Save,
  Plus,
  Trash2,
  User,
  Sparkles,
  Camera,
} from 'lucide-react';

import { ImageUpload } from '../common/ImageUpload';

interface GuruDashboardProps {
  activeTabProp?: string;
  onTabChange?: (tab: string) => void;
}

export const GuruDashboard: React.FC<GuruDashboardProps> = ({ activeTabProp, onTabChange }) => {
  const {
    students,
    classes,
    attendance,
    recordAttendance,
    grades,
    updateGrade,
    assignments,
    schedules,
    showToast,
    teachers,
    updateTeacherAvatar,
    currentUser,
  } = useSiakad();

  const [internalTab, setInternalTab] = useState<'presensi' | 'nilai' | 'tugas' | 'jadwal' | 'galeri'>('presensi');
  const [selectedClassId, setSelectedClassId] = useState<string>('CLS-7A');
  const [showTeacherPhotoModal, setShowTeacherPhotoModal] = useState(false);

  const activeTab = (activeTabProp as any) || internalTab;
  const setActiveTab = (tab: any) => {
    setInternalTab(tab);
    if (onTabChange) onTabChange(tab);
  };

  const currentTeacher = teachers.find(
    (t) =>
      (t.email && t.email.toLowerCase().trim() === currentUser?.email?.toLowerCase().trim()) ||
      t.id === currentUser?.id
  ) || teachers[0];

  // Filter students for selected class
  const classStudents = students.filter((s) => s.classId === selectedClassId);
  const currentClass = classes.find((c) => c.id === selectedClassId);

  // Gallery state for Cloudinary
  const [galleryItems, setGalleryItems] = useState([
    {
      id: 'GAL-01',
      title: 'Praktikum Uji Asam Basa di Laboratorium IPA',
      date: '10 Oktober 2026',
      imageUrl: 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=600&auto=format&fit=crop&q=80',
      uploadedBy: 'Siti Rahmawati, S.Pd.',
    },
    {
      id: 'GAL-02',
      title: 'Upacara Peringatan Hari Sumpah Pemuda & Literasi',
      date: '08 Oktober 2026',
      imageUrl: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?w=600&auto=format&fit=crop&q=80',
      uploadedBy: 'Drs. H. Ahmad Fauzi, M.Pd.',
    },
  ]);
  const [newPhotoTitle, setNewPhotoTitle] = useState('');
  const [newPhotoUrl, setNewPhotoUrl] = useState('');

  // Local state for editing grades
  const [editingGradeId, setEditingGradeId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<{ tugas1: number; tugas2: number; uts: number; uas: number; notes: string }>({
    tugas1: 85,
    tugas2: 85,
    uts: 85,
    uas: 85,
    notes: '',
  });

  const handleStartEditGrade = (grade: GradeRecord) => {
    setEditingGradeId(grade.id);
    setEditForm({
      tugas1: grade.tugas1,
      tugas2: grade.tugas2,
      uts: grade.uts,
      uas: grade.uas,
      notes: grade.teacherNotes,
    });
  };

  const handleSaveGrade = (gradeId: string) => {
    updateGrade({
      id: gradeId,
      tugas1: Number(editForm.tugas1),
      tugas2: Number(editForm.tugas2),
      uts: Number(editForm.uts),
      uas: Number(editForm.uas),
      teacherNotes: editForm.notes,
    });
    setEditingGradeId(null);
  };

  const handleAddPhoto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhotoTitle) return;
    const newMedia = {
      id: `GAL-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      title: newPhotoTitle,
      date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }),
      imageUrl: newPhotoUrl || 'https://images.unsplash.com/photo-1509062522246-3755977927d7?w=600&auto=format&fit=crop&q=80',
      uploadedBy: 'Drs. H. Ahmad Fauzi, M.Pd.',
    };
    setGalleryItems([newMedia, ...galleryItems]);
    setNewPhotoTitle('');
    setNewPhotoUrl('');
    showToast('success', 'Foto Terunggah ke Cloudinary', 'Dokumentasi berhasil disimpan ke server media.');
  };

  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-6">
      {/* Teacher Header Banner */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="relative group">
            <img
              src={currentTeacher?.avatarUrl || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80"}
              alt="Guru"
              className="w-16 h-16 rounded-2xl object-cover ring-4 ring-indigo-50 border border-slate-200 shadow-xs"
            />
            <button
              onClick={() => setShowTeacherPhotoModal(true)}
              title="Ganti Foto Guru via Cloudinary"
              className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center text-xs shadow-xs transition cursor-pointer"
            >
              <Camera className="w-3 h-3" />
            </button>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                Wali Kelas VII-A
              </span>
              <span className="text-xs text-slate-400 font-mono">NIP: 197503122002121001</span>
            </div>
            <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 mt-1">
              {currentTeacher?.name || 'Drs. H. Ahmad Fauzi, M.Pd.'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Guru Bidang Studi: Matematika • Tahun Pelajaran 2025/2026 Ganjil
            </p>
          </div>
        </div>

        {/* Class selector */}
        <div className="flex items-center gap-2 bg-slate-50 p-2 rounded-2xl border border-slate-200">
          <span className="text-xs font-bold text-slate-500 px-2">Kelas Pengampu:</span>
          <select
            value={selectedClassId}
            onChange={(e) => setSelectedClassId(e.target.value)}
            className="bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 outline-none focus:ring-2 focus:ring-blue-500"
          >
            {classes.map((cls) => (
              <option key={cls.id} value={cls.id}>
                {cls.name} ({cls.totalStudents} Siswa)
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Tabs (shown only if not embedded in vertical sidebar) */}
      {!activeTabProp && (
        <div className="flex overflow-x-auto gap-2 pb-1 border-b border-slate-200">
          {[
            { id: 'presensi', label: 'Presensi Harian Kelas', icon: CalendarCheck2 },
            { id: 'nilai', label: 'Input & Kelola Nilai', icon: TrendingUp },
            { id: 'tugas', label: 'Tugas & Materi', icon: BookOpenCheck },
            { id: 'jadwal', label: 'Jadwal Mengajar', icon: Calendar },
            { id: 'galeri', label: 'Dokumentasi Cloudinary', icon: Image },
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

      {/* TAB 1: PRESENSI KELAS */}
      {activeTab === 'presensi' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                Presensi Kelas: {currentClass?.name}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Tanggal: <span className="font-bold text-slate-700">{today}</span> • Klik status untuk memperbarui secara real-time.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold border border-emerald-200">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <span>Tersinkronisasi Otomatis ke HP Wali Murid</span>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-y border-slate-200">
                <tr>
                  <th className="py-3 px-4">Nama Siswa</th>
                  <th className="py-3 px-4">NISN</th>
                  <th className="py-3 px-4">Wali Murid Terhubung</th>
                  <th className="py-3 px-4 text-center">Status Kehadiran Hari Ini</th>
                  <th className="py-3 px-4">Jam Hadir</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {classStudents.map((st) => {
                  const att = attendance.find((a) => a.studentId === st.id && a.date === today);
                  const currentStatus: AttendanceStatus = att ? att.status : 'HADIR';

                  return (
                    <tr key={st.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-4">
                        <div className="font-extrabold text-slate-900 text-xs">{st.name}</div>
                        <div className="text-[11px] text-slate-400">{st.gender === 'L' ? 'Laki-laki' : 'Perempuan'}</div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-slate-600">{st.nisn}</td>
                      <td className="py-3.5 px-4 text-slate-600">{st.guardianName}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-center gap-1.5">
                          {(['HADIR', 'SAKIT', 'IZIN', 'ALPA'] as AttendanceStatus[]).map((statusOption) => (
                            <button
                              key={statusOption}
                              onClick={() => recordAttendance(st.id, statusOption)}
                              className={`px-2.5 py-1 rounded-lg text-[10px] font-black transition cursor-pointer ${
                                currentStatus === statusOption
                                  ? statusOption === 'HADIR'
                                    ? 'bg-emerald-600 text-white shadow-xs'
                                    : statusOption === 'SAKIT'
                                    ? 'bg-amber-500 text-white shadow-xs'
                                    : statusOption === 'IZIN'
                                    ? 'bg-blue-600 text-white shadow-xs'
                                    : 'bg-rose-600 text-white shadow-xs'
                                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                              }`}
                            >
                              {statusOption}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 font-mono text-center">
                        {att?.checkInTime || '06:48 WIB'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: INPUT NILAI */}
      {activeTab === 'nilai' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                Pengelolaan Nilai Akademik ({currentClass?.name})
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Bobot Nilai: Tugas 1 (20%) + Tugas 2 (20%) + UTS (30%) + UAS (30%). Nilai akhir dihitung otomatis.
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-y border-slate-200">
                <tr>
                  <th className="py-3 px-4">Nama Siswa</th>
                  <th className="py-3 px-4">Mata Pelajaran</th>
                  <th className="py-3 px-2 text-center">Tugas 1</th>
                  <th className="py-3 px-2 text-center">Tugas 2</th>
                  <th className="py-3 px-2 text-center">UTS</th>
                  <th className="py-3 px-2 text-center">UAS</th>
                  <th className="py-3 px-3 text-center">Nilai Akhir</th>
                  <th className="py-3 px-2 text-center">Grade</th>
                  <th className="py-3 px-4">Catatan Sikap</th>
                  <th className="py-3 px-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {grades.map((grd) => {
                  const isEditing = editingGradeId === grd.id;

                  return (
                    <tr key={grd.id} className="hover:bg-slate-50/80 transition">
                      <td className="py-3.5 px-4 font-bold text-slate-900">{grd.studentName}</td>
                      <td className="py-3.5 px-4 text-slate-600 font-semibold">{grd.subjectName}</td>

                      {/* Tugas 1 */}
                      <td className="py-3.5 px-2 text-center">
                        {isEditing ? (
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={editForm.tugas1}
                            onChange={(e) => setEditForm({ ...editForm, tugas1: Number(e.target.value) })}
                            className="w-14 p-1 border rounded text-center text-xs font-bold"
                          />
                        ) : (
                          <span className="font-bold text-slate-800">{grd.tugas1}</span>
                        )}
                      </td>

                      {/* Tugas 2 */}
                      <td className="py-3.5 px-2 text-center">
                        {isEditing ? (
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={editForm.tugas2}
                            onChange={(e) => setEditForm({ ...editForm, tugas2: Number(e.target.value) })}
                            className="w-14 p-1 border rounded text-center text-xs font-bold"
                          />
                        ) : (
                          <span className="font-bold text-slate-800">{grd.tugas2}</span>
                        )}
                      </td>

                      {/* UTS */}
                      <td className="py-3.5 px-2 text-center">
                        {isEditing ? (
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={editForm.uts}
                            onChange={(e) => setEditForm({ ...editForm, uts: Number(e.target.value) })}
                            className="w-14 p-1 border rounded text-center text-xs font-bold"
                          />
                        ) : (
                          <span className="font-bold text-slate-800">{grd.uts}</span>
                        )}
                      </td>

                      {/* UAS */}
                      <td className="py-3.5 px-2 text-center">
                        {isEditing ? (
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={editForm.uas}
                            onChange={(e) => setEditForm({ ...editForm, uas: Number(e.target.value) })}
                            className="w-14 p-1 border rounded text-center text-xs font-bold"
                          />
                        ) : (
                          <span className="font-bold text-slate-800">{grd.uas}</span>
                        )}
                      </td>

                      {/* Final Score */}
                      <td className="py-3.5 px-3 text-center font-extrabold text-blue-700 text-sm">
                        {grd.finalScore}
                      </td>

                      {/* Grade */}
                      <td className="py-3.5 px-2 text-center">
                        <span className="px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 font-black text-xs">
                          {grd.letterGrade}
                        </span>
                      </td>

                      {/* Notes */}
                      <td className="py-3.5 px-4 text-slate-600 max-w-xs">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editForm.notes}
                            onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                            className="w-full p-1 border rounded text-xs"
                            placeholder="Catatan perkembangan..."
                          />
                        ) : (
                          <span className="line-clamp-1 italic text-[11px]">&quot;{grd.teacherNotes}&quot;</span>
                        )}
                      </td>

                      {/* Action */}
                      <td className="py-3.5 px-4 text-center">
                        {isEditing ? (
                          <div className="flex gap-1 justify-center">
                            <button
                              onClick={() => handleSaveGrade(grd.id)}
                              className="px-2.5 py-1 bg-emerald-600 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                            >
                              <Save className="w-3 h-3" />
                              <span>Simpan</span>
                            </button>
                            <button
                              onClick={() => setEditingGradeId(null)}
                              className="px-2 py-1 bg-slate-200 text-slate-700 rounded-lg text-xs cursor-pointer"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleStartEditGrade(grd)}
                            className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition cursor-pointer"
                          >
                            Edit
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: TUGAS */}
      {activeTab === 'tugas' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">Daftar Tugas & Bahan Ajar Siswa</h3>
              <p className="text-xs text-slate-500 mt-0.5">Kelola penugasan dan pantau pengumpulan siswa secara terpusat.</p>
            </div>
            <button
              onClick={() => showToast('info', 'Tambah Tugas Baru', 'Formulir tugas baru siap diisi.')}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Buat Tugas Baru</span>
            </button>
          </div>

          <div className="space-y-4">
            {assignments.map((asg) => (
              <div key={asg.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-700">
                      {asg.subjectName}
                    </span>
                    <span className="text-xs font-bold text-slate-700">{asg.className}</span>
                  </div>
                  <span className="text-xs font-mono text-rose-600 font-bold">
                    Tenggat: {asg.dueDate}
                  </span>
                </div>
                <h4 className="text-base font-extrabold text-slate-900">{asg.title}</h4>
                <p className="text-xs text-slate-600">{asg.description}</p>
                <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-200">
                  <span>Guru: {asg.teacherName}</span>
                  <span className="font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                    Terkumpul: {asg.totalSubmissions} Siswa (Maks Skor: {asg.maxScore})
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: JADWAL MENGAJAR */}
      {activeTab === 'jadwal' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-5">
          <div>
            <h3 className="text-lg font-extrabold text-slate-900">Jadwal Mengajar Mingguan Anda</h3>
            <p className="text-xs text-slate-500 mt-0.5">Drs. H. Ahmad Fauzi, M.Pd. • 24 Jam Pelajaran Per Minggu</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {schedules.map((item) => (
              <div key={item.id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold uppercase text-blue-600">{item.day}</span>
                  <span className="text-xs font-mono font-bold bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-700">
                    {item.startTime} - {item.endTime}
                  </span>
                </div>
                <h4 className="font-extrabold text-sm text-slate-900">{item.subjectName}</h4>
                <div className="text-xs text-slate-500 flex justify-between">
                  <span>{item.className}</span>
                  <span>{item.room}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: GALERI & CLOUDINARY */}
      {activeTab === 'galeri' && (
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-2xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">
                Dokumentasi Kegiatan & Media Sekolah (Cloudinary)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Simpan foto kegiatan, praktikum laboratorium, dan karya siswa secara aman di cloud storage.
              </p>
            </div>
          </div>

          {/* Upload Form with Cloudinary */}
          <form onSubmit={handleAddPhoto} className="p-5 rounded-2xl bg-blue-50/60 border border-blue-100 space-y-4">
            <div className="flex items-center justify-between">
              <div className="text-xs font-bold text-blue-900 flex items-center gap-1.5">
                <Upload className="w-4 h-4 text-blue-600" />
                <span>Unggah Dokumentasi Foto Baru (Cloudinary Preset: sistem siakad parenting)</span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                Cloudinary Dynamic Folder
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Judul / Keterangan Kegiatan</label>
                <input
                  type="text"
                  required
                  placeholder="misal: Praktikum Robotika & Sains IPA"
                  value={newPhotoTitle}
                  onChange={(e) => setNewPhotoTitle(e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <ImageUpload
                  label="Pilih Berkas Foto Langsung:"
                  folder="siakad/gallery"
                  currentImageUrl={newPhotoUrl}
                  onUploadSuccess={(url) => setNewPhotoUrl(url)}
                  onRemove={() => setNewPhotoUrl('')}
                />
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={!newPhotoTitle || !newPhotoUrl}
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-xs"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Simpan Foto Kegiatan</span>
              </button>
            </div>
          </form>

          {/* Gallery Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {galleryItems.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-2xs hover:shadow-md transition group"
              >
                <div className="h-44 overflow-hidden relative">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/60 backdrop-blur-xs text-[10px] text-white font-mono">
                    Cloudinary CDN
                  </span>
                </div>
                <div className="p-4 space-y-1">
                  <div className="text-[11px] text-slate-400">{item.date}</div>
                  <h4 className="text-xs font-extrabold text-slate-900 line-clamp-1">{item.title}</h4>
                  <div className="text-[11px] text-slate-500">Oleh: {item.uploadedBy}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Cloudinary Teacher Photo Upload Modal */}
      {showTeacherPhotoModal && currentTeacher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <h3 className="text-base font-extrabold text-slate-900">
              Ganti Foto Profil Guru ({currentTeacher.name})
            </h3>
            <p className="text-xs text-slate-500">
              Unggah langsung ke Cloudinary (Preset: <span className="font-mono text-blue-600">sistem siakad parenting</span>)
            </p>

            <ImageUpload
              currentImageUrl={currentTeacher.avatarUrl}
              onUploadSuccess={(newUrl) => {
                updateTeacherAvatar(currentTeacher.id, newUrl);
                setShowTeacherPhotoModal(false);
              }}
              folder="siakad/teachers"
              shape="circle"
              label="Pilih Foto Guru:"
            />

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowTeacherPhotoModal(false)}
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
