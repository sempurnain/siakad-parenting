import React, { useState } from 'react';
import { useSiakad } from '../../context/SiakadContext';
import { ScheduleItem } from '../../types/siakad';
import { checkScheduleConflict } from '../../services/firebaseService';
import {
  Calendar,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  User,
  GraduationCap,
  Sparkles,
  BookOpen,
  X,
} from 'lucide-react';

export const ScheduleManagement: React.FC = () => {
  const {
    schedules,
    classes,
    subjects,
    teachers,
    addSchedule,
    updateSchedule,
    deleteSchedule,
    showToast,
  } = useSiakad();

  const [filterClass, setFilterClass] = useState<string>('ALL');
  const [filterDay, setFilterDay] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Modal States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSchedule, setEditingSchedule] = useState<ScheduleItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Form State
  const initialForm = {
    classId: classes[0]?.id || 'CLS-7A',
    subjectId: subjects[0]?.id || 'SUB-01',
    teacherName: teachers[0]?.name || 'Drs. H. Ahmad Fauzi, M.Pd.',
    day: 'Senin' as ScheduleItem['day'],
    startTime: '07:15',
    endTime: '08:35',
    room: 'Ruang 7A',
  };

  const [formData, setFormData] = useState(initialForm);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Open modal for Create
  const handleOpenCreate = () => {
    setEditingSchedule(null);
    setFormData(initialForm);
    setErrorMessage(null);
    setIsModalOpen(true);
  };

  // Open modal for Edit
  const handleOpenEdit = (sched: ScheduleItem) => {
    setEditingSchedule(sched);
    setFormData({
      classId: sched.classId,
      subjectId: sched.subjectId || 'SUB-01',
      teacherName: sched.teacherName,
      day: sched.day,
      startTime: sched.startTime,
      endTime: sched.endTime,
      room: sched.room,
    });
    setErrorMessage(null);
    setIsModalOpen(true);
  };

  // Dynamic live conflict validation
  const liveConflictError = checkScheduleConflict(
    {
      id: editingSchedule?.id,
      classId: formData.classId,
      className: classes.find((c) => c.id === formData.classId)?.name || '',
      subjectId: formData.subjectId,
      subjectName: subjects.find((s) => s.id === formData.subjectId)?.name || '',
      teacherName: formData.teacherName,
      day: formData.day,
      startTime: formData.startTime,
      endTime: formData.endTime,
      room: formData.room,
    },
    schedules
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const selectedClass = classes.find((c) => c.id === formData.classId);
    const selectedSubject = subjects.find((s) => s.id === formData.subjectId);

    if (!selectedClass || !selectedSubject) {
      setErrorMessage('Pilih kelas dan mata pelajaran yang valid.');
      return;
    }

    if (liveConflictError) {
      setErrorMessage(liveConflictError);
      return;
    }

    setIsSubmitting(true);
    try {
      if (editingSchedule) {
        await updateSchedule({
          ...editingSchedule,
          classId: formData.classId,
          className: selectedClass.name,
          subjectId: formData.subjectId,
          subjectName: selectedSubject.name,
          teacherName: formData.teacherName,
          day: formData.day,
          startTime: formData.startTime,
          endTime: formData.endTime,
          room: formData.room,
        });
      } else {
        await addSchedule({
          classId: formData.classId,
          className: selectedClass.name,
          subjectId: formData.subjectId,
          subjectName: selectedSubject.name,
          teacherName: formData.teacherName,
          day: formData.day,
          startTime: formData.startTime,
          endTime: formData.endTime,
          room: formData.room,
        });
      }
      setIsModalOpen(false);
    } catch (err: any) {
      setErrorMessage(err.message || 'Gagal menyimpan jadwal.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteSchedule(id);
      setDeleteConfirmId(null);
    } catch (err: any) {
      showToast('error', 'Gagal Menghapus', err.message);
    }
  };

  // Filter schedules
  const filteredSchedules = schedules.filter((s) => {
    const matchClass = filterClass === 'ALL' || s.classId === filterClass;
    const matchDay = filterDay === 'ALL' || s.day === filterDay;
    const matchQuery =
      s.subjectName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.teacherName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.className.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.room.toLowerCase().includes(searchQuery.toLowerCase());
    return matchClass && matchDay && matchQuery;
  });

  const daysList: ScheduleItem['day'][] = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
              Hak Akses Khusus: Administrator Sekolah
            </span>
            <span className="text-xs text-emerald-600 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Validasi Anti-Benturan Waktu Aktif
            </span>
          </div>
          <h2 className="text-xl md:text-2xl font-extrabold text-slate-900 mt-1">
            Manajemen Jadwal Pelajaran Seluruh Kelas
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Kelola jadwal terpusat untuk seluruh rombel kelas, pantau ketersediaan guru & ruangan, serta hindari benturan jam mengajar secara otomatis.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer shadow-xs whitespace-nowrap self-start md:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Jadwal Baru</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="text-xs font-bold text-slate-500">Total Jadwal Terdaftar</div>
          <div className="text-2xl font-black text-slate-900 mt-1">{schedules.length}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Sesi Pelajaran / Pekan</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="text-xs font-bold text-slate-500">Rombel Kelas Aktif</div>
          <div className="text-2xl font-black text-blue-600 mt-1">{classes.length}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Tingkat VII, VIII, IX</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="text-xs font-bold text-slate-500">Guru Pengampu</div>
          <div className="text-2xl font-black text-indigo-600 mt-1">{teachers.length || 6}</div>
          <div className="text-[10px] text-slate-400 mt-0.5">Dewan Pengajar Resmi</div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="text-xs font-bold text-slate-500">Integritas Jadwal</div>
          <div className="text-2xl font-black text-emerald-600 mt-1">100%</div>
          <div className="text-[10px] text-emerald-600 mt-0.5">Bebas Tabrakan Jam</div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-2xs space-y-4">
        <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center">
          {/* Search */}
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Cari mapel, guru, kelas, atau ruang..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 text-xs text-slate-500 font-bold">
              <Filter className="w-3.5 h-3.5" />
              <span>Kelas:</span>
            </div>
            <select
              value={filterClass}
              onChange={(e) => setFilterClass(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none"
            >
              <option value="ALL">Semua Kelas ({classes.length})</option>
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            <div className="flex items-center gap-1 text-xs text-slate-500 font-bold ml-2">
              <Calendar className="w-3.5 h-3.5" />
              <span>Hari:</span>
            </div>
            <select
              value={filterDay}
              onChange={(e) => setFilterDay(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 outline-none"
            >
              <option value="ALL">Semua Hari</option>
              {daysList.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Schedule Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-bold uppercase text-[10px] border-y border-slate-200">
              <tr>
                <th className="py-3 px-4">Hari & Jam</th>
                <th className="py-3 px-4">Kelas</th>
                <th className="py-3 px-4">Mata Pelajaran</th>
                <th className="py-3 px-4">Guru Pengampu</th>
                <th className="py-3 px-4">Ruangan</th>
                <th className="py-3 px-4 text-right">Aksi Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSchedules.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Tidak ada jadwal yang cocok dengan filter atau pencarian Anda.
                  </td>
                </tr>
              ) : (
                filteredSchedules.map((sched) => (
                  <tr key={sched.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-700 font-bold text-[11px]">
                          {sched.day}
                        </span>
                        <span className="font-mono text-slate-700 text-xs flex items-center gap-1">
                          <Clock className="w-3 h-3 text-slate-400" />
                          {sched.startTime} - {sched.endTime}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">{sched.className}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-800">{sched.subjectName}</div>
                      <div className="text-[10px] text-slate-400 font-mono">{sched.subjectId}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1.5 font-medium text-slate-700">
                        <User className="w-3.5 h-3.5 text-indigo-500" />
                        <span>{sched.teacherName}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-mono">
                        <MapPin className="w-3 h-3 text-slate-400" />
                        {sched.room}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => handleOpenEdit(sched)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition cursor-pointer"
                          title="Ubah Jadwal"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(sched.id)}
                          className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                          title="Hapus Jadwal"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div className="text-center">
              <h3 className="text-base font-extrabold text-slate-900">Hapus Jadwal Pelajaran?</h3>
              <p className="text-xs text-slate-500 mt-1">
                Jadwal ini akan dihapus dari sistem dan disinkronkan ke Cloud Firestore. Guru dan siswa kelas terkait tidak akan lagi melihat jadwal ini.
              </p>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={() => handleDelete(deleteConfirmId)}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold cursor-pointer shadow-xs"
              >
                Ya, Hapus Jadwal
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create / Edit Schedule Modal with Live Conflict Detection */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
                  <Calendar className="w-4 h-4" />
                </div>
                <h3 className="text-base font-extrabold text-slate-900">
                  {editingSchedule ? 'Ubah Jadwal Pelajaran' : 'Tambah Jadwal Pelajaran Baru'}
                </h3>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Kelas & Mapel */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Rombel Kelas *</label>
                  <select
                    value={formData.classId}
                    onChange={(e) => setFormData({ ...formData, classId: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {classes.map((cls) => (
                      <option key={cls.id} value={cls.id}>
                        {cls.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Mata Pelajaran *</label>
                  <select
                    value={formData.subjectId}
                    onChange={(e) => setFormData({ ...formData, subjectId: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {subjects.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Guru Pengampu */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Guru Pengampu *</label>
                <select
                  value={formData.teacherName}
                  onChange={(e) => setFormData({ ...formData, teacherName: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {teachers.map((t) => (
                    <option key={t.id} value={t.name}>
                      {t.name} ({t.subjects.join(', ')})
                    </option>
                  ))}
                  {teachers.length === 0 && (
                    <>
                      <option value="Drs. H. Ahmad Fauzi, M.Pd.">Drs. H. Ahmad Fauzi, M.Pd. (Matematika)</option>
                      <option value="Siti Rahmawati, S.Pd.">Siti Rahmawati, S.Pd. (Ilmu Pengetahuan Alam)</option>
                      <option value="Budi Santoso, M.Hum.">Budi Santoso, M.Hum. (Bahasa Indonesia)</option>
                      <option value="Nurul Hidayah, S.Pd.I.">Nurul Hidayah, S.Pd.I. (Pendidikan Agama Islam)</option>
                      <option value="David Kevin, B.Ed.">David Kevin, B.Ed. (Bahasa Inggris)</option>
                    </>
                  )}
                </select>
              </div>

              {/* Hari, Waktu Mulai & Selesai */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Hari *</label>
                  <select
                    value={formData.day}
                    onChange={(e) =>
                      setFormData({ ...formData, day: e.target.value as ScheduleItem['day'] })
                    }
                    className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-bold outline-none"
                  >
                    {daysList.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Jam Mulai *</label>
                  <input
                    type="time"
                    required
                    value={formData.startTime}
                    onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-mono outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Jam Selesai *</label>
                  <input
                    type="time"
                    required
                    value={formData.endTime}
                    onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs font-mono outline-none"
                  />
                </div>
              </div>

              {/* Ruangan */}
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Ruangan / Tempat *</label>
                <input
                  type="text"
                  required
                  placeholder="misal: Ruang 7A, Lab IPA, Lapangan Olahraga"
                  value={formData.room}
                  onChange={(e) => setFormData({ ...formData, room: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border rounded-xl text-xs outline-none"
                />
              </div>

              {/* Live Conflict Warning Banner */}
              {liveConflictError ? (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-rose-800 text-xs">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block font-bold">Peringatan Benturan Waktu:</strong>
                    <span>{liveConflictError}</span>
                  </div>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center gap-2 text-emerald-800 text-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Jadwal valid: Tidak ada benturan kelas, guru pengampu, maupun ruangan pada jam tersebut.</span>
                </div>
              )}

              {errorMessage && (
                <p className="text-xs text-rose-600 font-bold">{errorMessage}</p>
              )}

              {/* Submit Buttons */}
              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={Boolean(liveConflictError) || isSubmitting}
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5"
                >
                  {isSubmitting && <Sparkles className="w-3.5 h-3.5 animate-spin" />}
                  <span>{editingSchedule ? 'Perbarui Jadwal' : 'Simpan Jadwal'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
