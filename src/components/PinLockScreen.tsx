import React, { useState } from 'react';
import { Lock, ShieldCheck } from 'lucide-react';

interface PinLockScreenProps {
  pinCode?: string;
  correctPin?: string;
  onUnlock: () => void;
}

export const PinLockScreen: React.FC<PinLockScreenProps> = ({ pinCode, correctPin, onUnlock }) => {
  const targetPin = pinCode || correctPin || '';
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleKeyPress = (num: string) => {
    if (pin.length < 6) {
      const newPin = pin + num;
      setPin(newPin);
      setError(false);
      if (newPin === targetPin) {
        onUnlock();
      } else if (newPin.length === targetPin.length) {
        setError(true);
      }
    }
  };

  const handleBackspace = () => {
    setPin(pin.slice(0, -1));
    setError(false);
  };

  const handleClear = () => {
    setPin('');
    setError(false);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#07090e] flex flex-col items-center justify-center p-4 text-slate-200 select-none">
      <div className="max-w-sm w-full bg-[#0e1320] rounded-3xl p-6 sm:p-8 border border-slate-800/80 shadow-2xl flex flex-col items-center text-center backdrop-blur-md">
        <div className="w-16 h-16 rounded-2xl bg-indigo-600 border border-indigo-500/40 flex items-center justify-center mb-4 shadow-xl shadow-indigo-600/30">
          <Lock className="w-8 h-8 text-white" />
        </div>

        <h2 className="text-xl font-bold tracking-tight text-white">Sổ Tay Đang Bị Khóa</h2>
        <p className="text-xs text-slate-400 mt-1 mb-6">
          Nhập mã PIN cục bộ để tiếp tục sử dụng
        </p>

        {/* PIN Indicators */}
        <div className="flex items-center justify-center gap-3 mb-6">
          {Array.from({ length: targetPin.length || 4 }).map((_, idx) => (
            <div
              key={idx}
              className={`w-3.5 h-3.5 rounded-full transition-all ${
                idx < pin.length
                  ? error
                    ? 'bg-rose-500 scale-110 shadow-md shadow-rose-500/50'
                    : 'bg-indigo-400 scale-110 shadow-md shadow-indigo-400/50'
                  : 'bg-slate-800 border border-slate-700'
              }`}
            />
          ))}
        </div>

        {error && (
          <p className="text-xs text-rose-400 font-semibold mb-4">
            Mã PIN không chính xác, vui lòng thử lại!
          </p>
        )}

        {/* Numpad */}
        <div className="grid grid-cols-3 gap-3 w-full max-w-[240px] mb-6">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⌫'].map((btn) => (
            <button
              key={btn}
              type="button"
              onClick={() => {
                if (btn === 'C') handleClear();
                else if (btn === '⌫') handleBackspace();
                else handleKeyPress(btn);
              }}
              className="h-12 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 text-base font-semibold transition flex items-center justify-center active:scale-95 border border-slate-700/60"
            >
              {btn}
            </button>
          ))}
        </div>

        {/* Safe Note */}
        <div className="flex items-start gap-2.5 text-left bg-slate-950/70 p-3 rounded-xl border border-slate-800/80 text-[11px] text-slate-400">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span>
            <strong className="text-slate-300">Ghi chú an toàn:</strong> Mã PIN là lớp bảo mật cục bộ trên thiết bị của Thầy/Cô để bảo vệ dữ liệu khi tạm rời vị trí làm việc.
          </span>
        </div>
      </div>
    </div>
  );
};

