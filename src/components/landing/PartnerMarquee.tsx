import React from 'react';
import { School, Building2, BookOpen, GraduationCap, Award, Compass, Shield } from 'lucide-react';

export const PartnerMarquee: React.FC = () => {
  const partners = [
    { name: 'SD Islam Terpadu Al-Azhar', type: 'Yayasan Pendidikan Islam', icon: GraduationCap },
    { name: 'SMP Bina Insan Mandiri', type: 'Sekolah Menengah Pertama', icon: School },
    { name: 'SMA Bintang Nusantara', type: 'Sekolah Penggerak Unggulan', icon: Award },
    { name: 'Madrasah Aliyah Negeri 1', type: 'Madrasah Prestasi Nasional', icon: BookOpen },
    { name: 'Pesantren Modern Darul Ilmi', type: 'Islamic Boarding School', icon: Building2 },
    { name: 'Sekolah Karakter Bangsa', type: 'Pendidikan Karakter & STEAM', icon: Compass },
    { name: 'Global Prestasi Academy', type: 'Kurikulum Merdeka Mandiri', icon: Shield },
  ];

  const duplicatedPartners = [...partners, ...partners];

  return (
    <section className="py-16 bg-white border-y border-slate-200 overflow-hidden relative">
      {/* Subtle radial dot pattern matching reference */}
      <div className="absolute inset-0 grid-pattern-dense opacity-40 pointer-events-none"></div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center mb-10 relative z-10">
        <h2 className="text-xl md:text-2xl font-bold text-slate-900 mb-2">
          Dipercaya & Diterapkan oleh Satuan Pendidikan Unggulan
        </h2>
        <p className="text-slate-500 text-xs md:text-sm max-w-2xl mx-auto leading-relaxed">
          Mendukung ribuan guru, puluhan ribu siswa, dan ratusan ribu orang tua dalam mewujudkan ekosistem sekolah digital yang transparan dan akuntabel.
        </p>
      </div>

      <div className="relative w-full">
        {/* Left and right fade gradient overlays */}
        <div className="absolute left-0 top-0 bottom-0 w-24 md:w-36 bg-linear-to-r from-white to-transparent z-20 pointer-events-none"></div>
        <div className="absolute right-0 top-0 bottom-0 w-24 md:w-36 bg-linear-to-l from-white to-transparent z-20 pointer-events-none"></div>

        <div className="flex w-full overflow-hidden py-2">
          <div className="flex gap-10 w-max animate-infinite-scroll pl-10 items-center">
            {duplicatedPartners.map((partner, index) => {
              const Icon = partner.icon;
              return (
                <div
                  key={index}
                  className="flex items-center gap-3.5 px-6 py-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80 shadow-2xs hover:shadow-md hover:bg-white transition-all duration-300 min-w-64"
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0 border border-blue-100">
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-bold text-slate-800 tracking-tight leading-snug">
                      {partner.name}
                    </div>
                    <div className="text-[11px] text-slate-500 font-medium">
                      {partner.type}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
