import React from 'react';
import { GraduationCap, ShieldCheck, Zap, Users, HeartHandshake, CheckCircle } from 'lucide-react';

export const AboutSection: React.FC<{ onOpenPortal: () => void }> = ({ onOpenPortal }) => {
  return (
    <section id="about" className="py-24 bg-white relative overflow-hidden">
      <span id="tentang" className="absolute -top-20"></span>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-16 items-center">
        {/* Left column: Dark Card with Stats (Faithful to Beresin About layout) */}
        <div className="relative order-2 md:order-1">
          <div className="relative z-10 bg-slate-900 rounded-3xl p-8 md:p-12 text-white shadow-2xl -rotate-1 hover:rotate-0 transition-transform duration-500 group border border-slate-800">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mb-6 text-white group-hover:scale-105 transition-transform shadow-lg shadow-blue-600/30">
              <GraduationCap className="w-8 h-8 fill-white/20" />
            </div>

            <h3 className="text-2xl md:text-3xl font-extrabold mb-4 leading-snug">
              Jembatan Kasih Sayang Antara Sekolah & Rumah
            </h3>

            <p className="text-slate-300 text-sm md:text-base leading-relaxed mb-6 font-normal">
              &quot;Pendidikan terbaik lahir dari kolaborasi erat antara bimbingan guru di kelas dan perhatian orang tua di rumah. SIAKAD Parenting hadir menghapus sekat informasi agar tumbuh kembang ananda terpantau setiap hari.&quot;
            </p>

            <div className="grid grid-cols-3 gap-4 border-t border-slate-800 pt-6">
              <div>
                <div className="text-xl md:text-2xl font-black text-blue-400">Real-Time</div>
                <div className="text-[11px] text-slate-400 uppercase font-bold tracking-wider mt-0.5">
                  Presensi & Notif
                </div>
              </div>
              <div className="border-l border-slate-800 pl-4">
                <div className="text-xl md:text-2xl font-black text-emerald-400">24/7</div>
                <div className="text-[11px] text-slate-400 uppercase font-bold tracking-wider mt-0.5">
                  Akses Portal
                </div>
              </div>
              <div className="border-l border-slate-800 pl-4">
                <div className="text-xl md:text-2xl font-black text-indigo-400">100%</div>
                <div className="text-[11px] text-slate-400 uppercase font-bold tracking-wider mt-0.5">
                  Audit Otomatis
                </div>
              </div>
            </div>
          </div>

          {/* Background offset card decoration */}
          <div className="absolute inset-0 bg-blue-100/70 rounded-3xl transform rotate-2 scale-105 -z-10"></div>
        </div>

        {/* Right column: Description */}
        <div className="order-1 md:order-2">
          <span className="text-blue-600 font-bold uppercase tracking-wider text-xs md:text-sm">
            Tentang SIAKAD Parenting
          </span>
          <h2 className="text-3xl md:text-5xl font-extrabold text-slate-900 mt-3 mb-6 tracking-tight leading-tight">
            Lebih Dari Sekadar <span className="text-blue-600">Sistem Nilai</span>
          </h2>

          <p className="text-slate-600 text-base md:text-lg leading-relaxed mb-5">
            SIAKAD Parenting dirancang untuk menjawab kegelisahan wali murid yang sibuk bekerja tetapi tetap ingin mengawasi kehadiran, kedisiplinan, nilai ulangan, dan kegiatan putra-putrinya di sekolah.
          </p>

          <p className="text-slate-600 text-base md:text-lg leading-relaxed mb-8">
            Bagi pihak sekolah, sistem ini memangkas lebih dari <span className="font-bold text-slate-900">70% beban administrasi manual</span>—dari presensi kertas, rekap rapor manual, hingga antrean konfirmasi bukti transfer pembayaran SPP yang rawan salah catat.
          </p>

          <div className="space-y-3.5 mb-8">
            <div className="flex items-center gap-3 text-sm text-slate-700 font-medium">
              <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>Notifikasi instan via web & WhatsApp saat siswa tiba atau izin</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-700 font-medium">
              <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>E-Rapor terintegrasi dengan catatan sikap dan perkembangan karakter</span>
            </div>
            <div className="flex items-center gap-3 text-sm text-slate-700 font-medium">
              <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>Pembayaran SPP dengan verifikasi resmi payment gateway (QRIS & VA)</span>
            </div>
          </div>

          <button
            onClick={onOpenPortal}
            className="px-6 py-3 bg-blue-600 text-white rounded-full font-bold text-sm hover:bg-blue-700 transition shadow-md shadow-blue-600/20 cursor-pointer"
          >
            Masuk ke Portal SIAKAD
          </button>
        </div>
      </div>
    </section>
  );
};
