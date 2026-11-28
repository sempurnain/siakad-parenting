import React, { useState } from 'react';
import { Star, ChevronLeft, ChevronRight, Quote } from 'lucide-react';

export const TestimonialsSection: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const testimonials = [
    {
      name: 'Ir. Hendra Gunawan',
      role: 'Wali Murid Sarah & Raihan',
      school: 'SD-SMP Islam Insan Mandiri Jakarta',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      quote:
        'Sebagai orang tua yang sering dinas luar kota, SIAKAD Parenting membuat saya tenang. Tiap pagi ada notifikasi otomatis saat anak sampai di sekolah. Bayar SPP juga tinggal scan QRIS di HP, kuitansi langsung sah tercetak tanpa harus konfirmasi WA ke admin.',
    },
    {
      name: 'Dewi Kartika, S.E.',
      role: 'Wali Murid Anindya Putri',
      school: 'SMP Negeri 1 Unggulan',
      image: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
      quote:
        'Fitur E-Rapor dan rincian nilai tugasnya sangat transparan! Saya bisa melihat langsung bagian materi mana yang butuh pendampingan lebih bagi anak saya. Catatan perkembangan dari guru sangat membantu kami dalam membimbing ananda di rumah.',
    },
    {
      name: 'Drs. H. Ahmad Fauzi, M.Pd.',
      role: 'Guru Matematika & Wali Kelas 7A',
      school: 'SMP Islam Insan Mandiri',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
      quote:
        'Menghemat waktu guru secara luar biasa! Presensi harian selesai dalam 2 menit lewat HP saat jam pertama. Input nilai tugas langsung terhitung otomatis ke nilai akhir semester. Komunikasi dengan wali murid jadi jauh lebih tertib dan profesional.',
    },
    {
      name: 'Hj. Mardiah, M.M.',
      role: 'Kepala Bagian Keuangan & Tata Usaha',
      school: 'Yayasan Bina Bangsa',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
      quote:
        'Sebelumnya tiap awal bulan kami pusing mencocokkan ratusan mutasi bank dan struk transfer buram dari wali murid. Dengan integrasi payment gateway dan audit log SIAKAD, rekonsiliasi SPP 100% akurat tanpa selisih sepeser pun!',
    },
  ];

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % testimonials.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  return (
    <section id="testimonials" className="py-24 bg-slate-50 relative overflow-hidden">
      {/* Glow shapes */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-30 pointer-events-none">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-blue-100 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-indigo-100 rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-14">
          <span className="text-blue-600 font-bold uppercase tracking-wider text-xs md:text-sm">
            Pengalaman Nyata
          </span>
          <h2 className="text-3xl md:text-5xl font-extrabold text-slate-900 mt-2 mb-4 tracking-tight">
            Dipercaya Wali Murid & <span className="text-blue-600">Dewan Guru</span>
          </h2>
          <p className="text-slate-500 text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
            Dengar langsung penuturan orang tua murid, tenaga pendidik, dan manajemen sekolah yang telah merasakan kemudahan sistem digital kami.
          </p>
        </div>

        {/* Carousel / Slider Container */}
        <div className="relative max-w-4xl mx-auto">
          {/* Navigation buttons */}
          <button
            onClick={prevSlide}
            aria-label="Previous Testimonial"
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 md:-translate-x-12 z-20 bg-white p-3 rounded-full shadow-lg text-slate-700 hover:text-blue-600 hover:scale-105 transition flex items-center justify-center border border-slate-200 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <button
            onClick={nextSlide}
            aria-label="Next Testimonial"
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 md:translate-x-12 z-20 bg-white p-3 rounded-full shadow-lg text-slate-700 hover:text-blue-600 hover:scale-105 transition flex items-center justify-center border border-slate-200 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Testimonial Card */}
          <div className="bg-white p-8 md:p-12 rounded-[2.5rem] border border-slate-200/80 shadow-xl relative overflow-hidden min-h-80 flex flex-col justify-between">
            {/* Background Big Quote Icon */}
            <Quote className="absolute top-6 right-6 w-24 h-24 text-slate-100 fill-slate-50 transform rotate-180 pointer-events-none" />

            <div className="relative z-10">
              {/* Star rating */}
              <div className="flex gap-1 mb-6 bg-slate-50 w-fit px-3 py-1.5 rounded-full border border-slate-100">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 text-orange-400 fill-orange-400" />
                ))}
              </div>

              {/* Quote text */}
              <p className="text-slate-700 text-base md:text-lg leading-relaxed mb-6 italic font-medium">
                &quot;{testimonials[currentSlide].quote}&quot;
              </p>
            </div>

            {/* Author info */}
            <div className="flex items-center gap-4 pt-6 border-t border-slate-100 relative z-10">
              <img
                src={testimonials[currentSlide].image}
                alt={testimonials[currentSlide].name}
                className="w-14 h-14 rounded-full object-cover ring-4 ring-blue-50 border border-slate-200 shrink-0"
              />
              <div>
                <h4 className="text-base font-extrabold text-slate-900 leading-tight">
                  {testimonials[currentSlide].name}
                </h4>
                <div className="text-xs text-slate-500 mt-0.5">
                  {testimonials[currentSlide].role} •{' '}
                  <span className="text-blue-600 font-semibold">{testimonials[currentSlide].school}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Dots Indicator */}
          <div className="flex justify-center gap-2 mt-8">
            {testimonials.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentSlide(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                  currentSlide === idx ? 'w-8 bg-blue-600' : 'w-2.5 bg-slate-300 hover:bg-blue-300'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
