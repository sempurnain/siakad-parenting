import React from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  ShieldCheck,
  CreditCard,
  Award,
  BellRing,
} from 'lucide-react';

interface HeroSectionProps {
  onOpenPortal: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenPortal }) => {
  return (
    <section id="beranda" className="relative pt-32 pb-20 md:pt-44 md:pb-36 overflow-hidden">
      {/* 24x24 px Grid Background matching reference */}
      <div className="absolute inset-0 -z-20 h-full w-full bg-white grid-pattern"></div>

      {/* Radial soft blue glow backdrop */}
      <div className="absolute top-10 left-1/2 -translate-x-1/2 w-160 h-100 bg-blue-100/50 rounded-full blur-[110px] -z-10 animate-pulse"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="flex flex-col items-center text-center">
          {/* Badge Pill with Ping animation (Reference Beresin style) */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-blue-100 shadow-xs mb-8 hover:scale-105 transition-transform cursor-default">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-[11px] md:text-xs font-bold text-slate-700 uppercase tracking-wider">
              SISTEM AKADEMIK & PORTAL PARENTING SEKOLAH TERPADU
            </span>
          </div>

          {/* Main Headline with curved SVG underline */}
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl sm:text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight mb-6 leading-[1.12]">
              Sinergi Sekolah & Wali Murid <br className="hidden md:block" />
              <span className="relative inline-block mt-2 md:mt-0">
                <span className="text-transparent bg-clip-text bg-linear-to-r from-blue-600 via-indigo-600 to-blue-600">
                  Wujudkan Masa Depan Emas
                </span>
                {/* Reference SVG underline */}
                <svg
                  viewBox="0 0 100 10"
                  preserveAspectRatio="none"
                  className="absolute w-full h-3 -bottom-2 left-0 text-blue-300/60 -z-10"
                >
                  <path d="M0 5 Q 50 15 100 5" stroke="currentColor" strokeWidth="6" fill="none" />
                </svg>
              </span>
            </h1>
          </div>

          {/* Subtitle */}
          <p className="text-base sm:text-lg md:text-xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed font-normal">
            Platform komprehensif untuk memantau{' '}
            <span className="font-semibold text-slate-800">presensi siswa real-time</span>,{' '}
            <span className="font-semibold text-slate-800">perkembangan nilai & rapor</span>, serta{' '}
            <span className="font-semibold text-slate-800">pembayaran SPP online otomatis</span> dalam satu sentuhan.
          </p>

          {/* Action Button Row */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto mb-6">
            <button
              onClick={onOpenPortal}
              className="relative group w-full sm:w-auto cursor-pointer"
            >
              <div className="absolute -inset-0.5 bg-linear-to-r from-blue-600 to-indigo-600 rounded-full blur-sm opacity-50 group-hover:opacity-100 transition duration-300"></div>
              <div className="relative w-full sm:w-auto px-8 py-4 bg-slate-900 text-white rounded-full font-bold text-base md:text-lg flex justify-center items-center gap-2.5 transition-transform active:scale-95 shadow-md">
                <span>Masuk Portal SIAKAD</span>
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </div>
            </button>

            <a
              href="#services"
              className="w-full sm:w-auto px-8 py-4 bg-white text-slate-700 border border-slate-200 rounded-full font-bold text-base md:text-lg hover:border-slate-300 hover:bg-slate-50 transition flex justify-center items-center gap-2 shadow-xs hover:shadow-sm"
            >
              Lihat Fitur Unggulan
            </a>
          </div>
        </div>

        {/* Floating Cards (Faithful to Beresin Hero section) */}
        {/* Floating Card Left: Presensi Real-Time */}
        <div className="hidden xl:block absolute top-1/2 left-4 -translate-y-1/2 animate-float pointer-events-none">
          <div className="bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-slate-200/80 w-56 -rotate-6 transition-all duration-300">
            <div className="flex items-center gap-3 mb-2.5 border-b border-slate-100 pb-2">
              <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-slate-800">Presensi Digital</div>
                <div className="text-[10px] text-emerald-600 font-bold">Hadir 06:48 WIB</div>
              </div>
            </div>
            <div className="text-[11px] font-semibold text-slate-700">Sarah Az-Zahra (7A)</div>
            <div className="mt-2 flex justify-between items-center text-[10px]">
              <span className="text-slate-400">Kehadiran Bulan Ini</span>
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-md font-bold">99.2%</span>
            </div>
          </div>
        </div>

        {/* Floating Card Right: SPP Online Midtrans */}
        <div className="hidden xl:block absolute top-1/3 right-4 animate-float-delayed pointer-events-none">
          <div className="bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-slate-200/80 w-52 rotate-6 transition-all duration-300">
            <div className="flex items-center justify-between mb-2">
              <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-indigo-600" />
                <span>SPP Online</span>
              </div>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            </div>
            <div className="text-center py-2.5 bg-slate-50 rounded-xl mb-2">
              <div className="text-xl font-extrabold text-slate-900">Rp 650.000</div>
              <div className="text-[10px] text-slate-500">Tagihan SPP Oktober</div>
            </div>
            <div className="text-[10px] text-center text-emerald-600 font-bold flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Lunas via QRIS / VA</span>
            </div>
          </div>
        </div>

        {/* Floating Card Bottom Left: E-Rapor Skor */}
        <div className="hidden xl:block absolute bottom-8 left-[12%] animate-float pointer-events-none z-20">
          <div className="bg-white p-3 pr-5 rounded-full shadow-lg border border-blue-100 flex items-center gap-3">
            <div className="bg-blue-600 text-white p-2 rounded-full">
              <Award className="w-4 h-4" />
            </div>
            <div className="text-left">
              <div className="text-xs font-bold text-slate-800">E-Rapor Digital</div>
              <div className="text-[10px] text-slate-500">Skor Rata-rata 91.5 (A)</div>
            </div>
          </div>
        </div>

        {/* Floating Card Bottom Right: Notifikasi WhatsApp */}
        <div className="hidden xl:block absolute bottom-12 right-[12%] animate-float-delayed pointer-events-none z-20">
          <div className="bg-white p-3 pr-5 rounded-full shadow-lg border border-emerald-100 flex items-center gap-3">
            <div className="bg-emerald-600 text-white p-2 rounded-full">
              <BellRing className="w-4 h-4" />
            </div>
            <div className="text-left">
              <div className="text-xs font-bold text-slate-800">Notifikasi Real-Time</div>
              <div className="text-[10px] text-slate-500">Info Sekolah Langsung ke HP</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
