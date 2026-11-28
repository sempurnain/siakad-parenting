import React from 'react';
import {
  GraduationCap,
  ShieldCheck,
  Phone,
  Mail,
  MapPin,
  Clock,
  Sparkles,
  ExternalLink,
  Heart,
} from 'lucide-react';

export const Footer: React.FC<{
  onOpenPortal: () => void;
  onOpenPhpDocs: () => void;
}> = ({ onOpenPortal, onOpenPhpDocs }) => {
  return (
    <footer className="bg-slate-900 text-white pt-20 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          {/* Brand info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white">
                <GraduationCap className="w-6 h-6" />
              </div>
              <div>
                <span className="font-extrabold text-2xl text-white tracking-tight">SIAKAD</span>
                <span className="font-extrabold text-2xl text-blue-500 tracking-tight">Parenting.</span>
              </div>
            </div>
            <p className="text-slate-400 text-sm leading-relaxed max-w-md">
              Sistem Informasi Akademik & Portal Parenting Terpadu Indonesia. Menghubungkan pihak sekolah, dewan guru, wali murid, dan siswa dalam satu ekosistem digital yang transparan, aman, dan mudah diakses.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700 text-xs text-slate-300">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>Terakreditasi A — Standar Kemdikbudristek</span>
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700 text-xs text-slate-300">
                <Clock className="w-3.5 h-3.5 text-blue-400" />
                <span>Zona Waktu Asia/Jakarta (WIB)</span>
              </div>
            </div>
          </div>

          {/* Modul & Navigasi */}
          <div>
            <h4 className="font-bold text-base text-white mb-5 tracking-wide">Modul Akademik</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li>
                <button
                  onClick={onOpenPortal}
                  className="hover:text-blue-400 transition cursor-pointer text-left"
                >
                  Presensi & Absensi Siswa
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenPortal}
                  className="hover:text-blue-400 transition cursor-pointer text-left"
                >
                  E-Rapor & Nilai Belajar
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenPortal}
                  className="hover:text-blue-400 transition cursor-pointer text-left"
                >
                  Pembayaran SPP (QRIS & VA)
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenPortal}
                  className="hover:text-blue-400 transition cursor-pointer text-left"
                >
                  Jadwal Pelajaran & Kalender
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenPortal}
                  className="hover:text-blue-400 transition cursor-pointer text-left"
                >
                  Broadcast Pengumuman Sekolah
                </button>
              </li>
              <li>
                <button
                  onClick={onOpenPhpDocs}
                  className="text-indigo-400 hover:text-indigo-300 transition cursor-pointer flex items-center gap-1 font-semibold"
                >
                  <span>Arsitektur PHP 8.2 & Sheets</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </li>
            </ul>
          </div>

          {/* Kontak & Layanan Bantuan */}
          <div>
            <h4 className="font-bold text-base text-white mb-5 tracking-wide">Layanan Bantuan Sekolah</h4>
            <ul className="space-y-3.5 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <span className="leading-snug">Jl. Gajayana No. 50, Dinoyo, Kecamatan Lowokwaru, Kota Malang, Jawa Timur 65144</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
                <a href="https://wa.me/6282332920552" target="_blank" rel="noreferrer" className="hover:text-white transition font-medium">
                  082332920552 (Admin &amp; Tata Usaha)
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-indigo-400 shrink-0" />
                <a href="mailto:kmilsempurna@gmail.com" className="hover:text-white transition font-medium">
                  kmilsempurna@gmail.com
                </a>
              </li>
              <li className="pt-2 text-xs text-slate-500">
                Layanan Admin (Kamil Sempurna): Senin – Jumat 07.00 – 16.00 WIB
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom border & copyright */}
        <div className="border-t border-slate-800 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            &copy; 2026 SIAKAD Parenting. Sistem Informasi Akademik Sekolah Terpadu. All rights reserved.
          </div>
          <div className="flex items-center gap-4">
            <span className="hover:text-slate-400 transition cursor-pointer">Kebijakan Privasi</span>
            <span>•</span>
            <span className="hover:text-slate-400 transition cursor-pointer">Syarat & Ketentuan</span>
            <span>•</span>
            <span className="hover:text-slate-400 transition cursor-pointer">Keamanan Firebase & Gateway</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
