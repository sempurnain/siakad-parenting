import React, { useState } from 'react';
import { useSiakad } from '../../context/SiakadContext';
import { Invoice, PaymentTransaction } from '../../types/siakad';
import {
  X,
  QrCode,
  CreditCard,
  Building2,
  CheckCircle2,
  ShieldCheck,
  Copy,
  Printer,
  Clock,
  Sparkles,
  ArrowRight,
  Receipt,
  Download,
} from 'lucide-react';

interface PaymentModalProps {
  invoice: Invoice;
  onClose: () => void;
}

export const PaymentModal: React.FC<PaymentModalProps> = ({ invoice, onClose }) => {
  const { processPayment, showToast } = useSiakad();
  const [selectedMethod, setSelectedMethod] = useState<PaymentTransaction['paymentMethod']>('QRIS');
  const [selectedGateway, setSelectedGateway] = useState<PaymentTransaction['paymentGateway']>('MIDTRANS');
  const [isProcessing, setIsProcessing] = useState(false);
  const [step, setStep] = useState<'SELECT' | 'CONFIRM' | 'SUCCESS'>('SELECT');
  const [transactionResult, setTransactionResult] = useState<PaymentTransaction | null>(null);
  const [copied, setCopied] = useState(false);

  const virtualAccountNumber = '88019' + invoice.studentId.replace('STD-', '') + '99201';

  const handlePay = async () => {
    setIsProcessing(true);
    try {
      const res = await processPayment(invoice.id, selectedMethod, selectedGateway);
      setTransactionResult(res);
      setStep('SUCCESS');
    } catch (err: any) {
      showToast('error', 'Gagal Memproses Pembayaran', err.message);
    } finally {
      setIsProcessing(false);
    }
  };

  const copyVA = () => {
    navigator.clipboard.writeText(virtualAccountNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    showToast('info', 'Disalin', 'Nomor Virtual Account disalin ke clipboard');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200">
        {/* Header */}
        <div className="px-6 py-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900">
                {step === 'SUCCESS' ? 'Kuitansi Pembayaran Sah' : 'Pembayaran Tagihan SPP'}
              </h3>
              <p className="text-xs text-slate-500 font-mono">{invoice.invoiceNumber}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body content based on step */}
        {step === 'SELECT' && (
          <div className="p-6 space-y-5">
            {/* Invoice summary card */}
            <div className="bg-blue-50/80 border border-blue-100 rounded-2xl p-4.5">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <span className="text-[11px] font-bold uppercase text-blue-700 tracking-wider">
                    {invoice.title}
                  </span>
                  <h4 className="text-sm font-extrabold text-slate-900 mt-0.5">
                    {invoice.studentName} ({invoice.className})
                  </h4>
                </div>
                <div className="text-right">
                  <div className="text-xs text-slate-500 font-medium">Total Tagihan</div>
                  <div className="text-xl font-black text-blue-700">
                    Rp {invoice.amount.toLocaleString('id-ID')}
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-blue-100">
                <span>Jatuh Tempo: {invoice.dueDate}</span>
                <span className="text-rose-600 font-bold uppercase text-[10px] bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                  BELUM LUNAS
                </span>
              </div>
            </div>

            {/* Gateway Provider Switcher */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-2">
                Pilih Gateway Provider (Sandbox Resmi):
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedGateway('MIDTRANS')}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                    selectedGateway === 'MIDTRANS'
                      ? 'border-blue-600 bg-blue-50/60 text-blue-700 shadow-xs'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <ShieldCheck className="w-4 h-4 text-blue-600" />
                  <span>Midtrans Snap (GoTo)</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedGateway('XENDIT')}
                  className={`p-2.5 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer ${
                    selectedGateway === 'XENDIT'
                      ? 'border-indigo-600 bg-indigo-50/60 text-indigo-700 shadow-xs'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  <span>Xendit Gateway</span>
                </button>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-2">
                Pilih Metode Pembayaran:
              </label>
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setSelectedMethod('QRIS')}
                  className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between transition cursor-pointer ${
                    selectedMethod === 'QRIS'
                      ? 'border-blue-600 bg-blue-50/40 text-blue-900 shadow-xs'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-rose-50 text-rose-600 border border-rose-100 flex items-center justify-center">
                      <QrCode className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">QRIS Real-Time (Semua Aplikasi)</div>
                      <div className="text-[11px] text-slate-500">BCA, Mandiri, GoPay, OVO, ShopeePay, Dana</div>
                    </div>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
                    Instan
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedMethod('BCA_VA')}
                  className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between transition cursor-pointer ${
                    selectedMethod === 'BCA_VA'
                      ? 'border-blue-600 bg-blue-50/40 text-blue-900 shadow-xs'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-700 border border-blue-100 flex items-center justify-center font-bold text-xs">
                      BCA
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">BCA Virtual Account</div>
                      <div className="text-[11px] text-slate-500">Verifikasi otomatis 24 jam</div>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-slate-400">VA</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedMethod('MANDIRI_VA')}
                  className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between transition cursor-pointer ${
                    selectedMethod === 'MANDIRI_VA'
                      ? 'border-blue-600 bg-blue-50/40 text-blue-900 shadow-xs'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-700 border border-amber-100 flex items-center justify-center font-bold text-xs">
                      MNDR
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">Mandiri Virtual Account</div>
                      <div className="text-[11px] text-slate-500">Livin by Mandiri & ATM</div>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-slate-400">VA</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedMethod('BRI_VA')}
                  className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between transition cursor-pointer ${
                    selectedMethod === 'BRI_VA'
                      ? 'border-blue-600 bg-blue-50/40 text-blue-900 shadow-xs'
                      : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 border border-blue-100 flex items-center justify-center font-bold text-xs">
                      BRI
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">BRI BRIVA</div>
                      <div className="text-[11px] text-slate-500">BRImo & Agen BRILink</div>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-slate-400">VA</span>
                </button>
              </div>
            </div>

            {/* Instruction detail */}
            {selectedMethod === 'QRIS' ? (
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center">
                <div className="text-xs font-bold text-slate-800 mb-2">Simulasi Kode QRIS Interaktif</div>
                <div className="inline-block p-3 bg-white rounded-xl shadow-xs border border-slate-200 mb-2">
                  <div className="w-40 h-40 bg-slate-900 flex items-center justify-center text-white p-2 rounded-lg relative overflow-hidden">
                    <div className="absolute inset-0 bg-white p-2 flex flex-col items-center justify-center">
                      <QrCode className="w-32 h-32 text-slate-900" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-[9px] font-black shadow-sm">
                          QRIS
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="text-[11px] text-slate-500">
                  Scan QR di atas dengan aplikasi m-banking atau e-wallet apa pun
                </div>
              </div>
            ) : (
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <div className="text-xs text-slate-500 mb-1">Nomor Virtual Account Anda:</div>
                <div className="flex items-center justify-between p-3 bg-white rounded-xl border border-slate-200">
                  <span className="font-mono text-base font-bold text-slate-900 tracking-wider">
                    {virtualAccountNumber}
                  </span>
                  <button
                    onClick={copyVA}
                    className="flex items-center gap-1 px-3 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-bold transition cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>{copied ? 'Tersalin!' : 'Salin'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* Action buttons */}
            <div className="pt-2">
              <button
                disabled={isProcessing}
                onClick={handlePay}
                className="w-full py-3.5 px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold text-sm shadow-md shadow-blue-600/30 flex items-center justify-center gap-2 transition disabled:opacity-50 cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Memproses Webhook Settlement...</span>
                  </>
                ) : (
                  <>
                    <span>Bayar Sekarang (Rp {invoice.amount.toLocaleString('id-ID')})</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
              <div className="text-center text-[11px] text-slate-400 mt-2 flex items-center justify-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span>Terverifikasi aman 256-bit SSL & Idempotent Webhook Handlers</span>
              </div>
            </div>
          </div>
        )}

        {/* Step SUCCESS: Official Payment Receipt */}
        {step === 'SUCCESS' && transactionResult && (
          <div className="p-6 text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-600 mb-1">
                Pembayaran Berhasil & Terverifikasi
              </div>
              <h3 className="text-2xl font-extrabold text-slate-900">
                Rp {invoice.amount.toLocaleString('id-ID')}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Sistem telah merekonsiliasi pembayaran secara otomatis ke rekening sekolah.
              </p>
            </div>

            {/* Official Kuitansi Box */}
            <div className="bg-slate-50 rounded-2xl p-4.5 border border-slate-200 text-left text-xs space-y-2">
              <div className="flex justify-between border-b border-slate-200/80 pb-2">
                <span className="text-slate-500">Nomor Transaksi</span>
                <span className="font-mono font-bold text-slate-800">{transactionResult.id}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200/80 pb-2">
                <span className="text-slate-500">Nomor Tagihan</span>
                <span className="font-mono font-bold text-slate-800">{invoice.invoiceNumber}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200/80 pb-2">
                <span className="text-slate-500">Nama Siswa</span>
                <span className="font-bold text-slate-800">{invoice.studentName} ({invoice.className})</span>
              </div>
              <div className="flex justify-between border-b border-slate-200/80 pb-2">
                <span className="text-slate-500">Wali Murid</span>
                <span className="font-medium text-slate-800">{invoice.guardianName}</span>
              </div>
              <div className="flex justify-between border-b border-slate-200/80 pb-2">
                <span className="text-slate-500">Metode & Gateway</span>
                <span className="font-semibold text-blue-600">
                  {transactionResult.paymentMethod} ({transactionResult.paymentGateway})
                </span>
              </div>
              <div className="flex justify-between border-b border-slate-200/80 pb-2">
                <span className="text-slate-500">Waktu Verifikasi</span>
                <span className="text-slate-700">{transactionResult.verifiedAt}</span>
              </div>
              <div className="flex justify-between pt-1">
                <span className="text-slate-500">Status Pembukuan</span>
                <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                  SETTLEMENT (LUNAS SAH)
                </span>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-2">
              <button
                onClick={() => {
                  window.print();
                }}
                className="flex-1 py-3 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak Bukti Sah</span>
              </button>
              <button
                onClick={onClose}
                className="py-3 px-6 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl font-bold text-xs transition cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
