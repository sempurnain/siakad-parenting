import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export const FaqSection: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: 'Bagaimana cara wali murid mendapatkan notifikasi kehadiran anak di sekolah?',
      a: 'Saat guru kelas melakukan presensi digital di pagi hari, sistem secara otomatis mengirimkan notifikasi instan ke dashboard wali murid dan bot WhatsApp resmi sekolah. Orang tua dapat melihat tepat jam berapa ananda tercatat hadir, sakit, atau izin.',
    },
    {
      q: 'Bagaimana alur pembayaran SPP via QRIS dan Virtual Account?',
      a: 'Wali murid cukup membuka menu SPP di portal, klik "Bayar Sekarang", lalu memilih metode QRIS (bisa di-scan dari BCA Mobile, GoPay, OVO, Dana, ShopeePay, dll) atau nomor Virtual Account bank (BCA, Mandiri, BRI). Begitu pembayaran sukses, webhook payment gateway langsung memverifikasi transaksi dan status tagihan otomatis berubah menjadi LUNAS dengan kuitansi sah.',
    },
    {
      q: 'Apakah satu akun orang tua bisa memantau lebih dari satu anak?',
      a: 'Bisa! Sistem SIAKAD Parenting mendukung multi-anak (Parent-Child Switcher). Jika Bapak/Ibu memiliki 2 atau 3 anak di jenjang yang sama atau berbeda di sekolah kami, cukup beralih nama anak di bagian atas dasbor tanpa perlu logout akun.',
    },
    {
      q: 'Apakah guru dan siswa bisa mengunggah materi serta tugas secara digital?',
      a: 'Ya, guru dapat membuat tugas dengan batas waktu pengumpulan (deadline) dan deskripsi soal. Siswa dapat melihat daftar tugas yang harus dikerjakan, mengirim hasil tugas, dan guru langsung memberikan nilai serta umpan balik koreksi.',
    },
    {
      q: 'Bagaimana keamanan data dan arsitektur backend yang digunakan?',
      a: 'SIAKAD Parenting dibangun dengan prinsip Least-Privilege Role Based Access Control (RBAC). Setiap data siswa, nilai, dan pembayaran diisolasi di tingkat server. Di lingkungan produksi PHP, sistem menggunakan verifikasi Firebase ID Token, integrasi Google Sheets API repository, Cloudinary media storage, serta webhook signature verification untuk payment gateway.',
    },
  ];

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section id="faq" className="py-24 bg-white border-b border-slate-200/60">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="text-blue-600 font-bold uppercase tracking-wider text-xs md:text-sm">
            Tanya Jawab
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold text-slate-900 mt-2 mb-3">
            Pertanyaan Umum (FAQ)
          </h2>
          <p className="text-slate-500 text-sm md:text-base">
            Informasi penting seputar penggunaan portal SIAKAD Parenting untuk orang tua, guru, dan sekolah.
          </p>
        </div>

        <div className="space-y-3.5">
          {faqs.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={idx}
                className="bg-slate-50/90 rounded-2xl border border-slate-200/90 overflow-hidden transition-all duration-200 shadow-2xs"
              >
                <button
                  onClick={() => toggle(idx)}
                  className="w-full p-5 text-left font-bold text-slate-900 flex items-center justify-between gap-3 hover:text-blue-600 transition cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold shrink-0">
                      ?
                    </div>
                    <span className="text-sm md:text-base font-bold text-slate-800">{item.q}</span>
                  </div>
                  <ChevronDown
                    className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-blue-600' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 pt-1 text-slate-600 text-xs md:text-sm leading-relaxed pl-14">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
