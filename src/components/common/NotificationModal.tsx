import React from 'react';
import { useSiakad } from '../../context/SiakadContext';
import { Bell, X, Check, CalendarCheck2, CreditCard, TrendingUp, Megaphone } from 'lucide-react';

export const NotificationModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { notifications, markNotificationAsRead, role } = useSiakad();

  const userNotifications = notifications.filter(
    (n) => n.targetRole === 'SEMUA' || n.targetRole === role
  );

  const getIcon = (type: string) => {
    switch (type) {
      case 'ATTENDANCE':
        return <CalendarCheck2 className="w-4 h-4 text-emerald-600" />;
      case 'INVOICE':
        return <CreditCard className="w-4 h-4 text-purple-600" />;
      case 'GRADE':
        return <TrendingUp className="w-4 h-4 text-blue-600" />;
      default:
        return <Megaphone className="w-4 h-4 text-amber-600" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-md w-full overflow-hidden shadow-2xl border border-slate-200">
        <div className="p-5 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-extrabold text-sm text-slate-900">Pemberitahuan & Notifikasi</h3>
              <p className="text-[11px] text-slate-500">Pembaruan aktivitas untuk role {role}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-200/60 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 max-h-96 overflow-y-auto space-y-2.5 divide-y divide-slate-100">
          {userNotifications.length > 0 ? (
            userNotifications.map((n, idx) => (
              <div
                key={`${n.id}-${idx}`}
                onClick={() => markNotificationAsRead(n.id)}
                className={`p-3 rounded-2xl transition cursor-pointer flex gap-3 items-start ${
                  n.read ? 'bg-white opacity-75' : 'bg-blue-50/60 border border-blue-100 shadow-2xs'
                }`}
              >
                <div className="p-2 rounded-xl bg-white border border-slate-200 shrink-0 mt-0.5">
                  {getIcon(n.type)}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-start">
                    <h4 className="text-xs font-bold text-slate-900">{n.title}</h4>
                    {!n.read && (
                      <span className="w-2 h-2 rounded-full bg-blue-600 shrink-0 mt-1" />
                    )}
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5 leading-relaxed">{n.message}</p>
                  <div className="text-[10px] text-slate-400 mt-1">{n.createdAt}</div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8 text-slate-400 text-xs">Belum ada notifikasi baru.</div>
          )}
        </div>

        <div className="p-3 bg-slate-50 border-t border-slate-200 text-center">
          <button
            onClick={onClose}
            className="w-full py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs rounded-xl transition cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
