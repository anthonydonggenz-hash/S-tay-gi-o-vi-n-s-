import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Phone, 
  MessageSquare, 
  Copy, 
  Check, 
  Heart, 
  ExternalLink,
  GraduationCap
} from 'lucide-react';

interface FooterProps {
  onOpenSettings?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenSettings }) => {
  const [copied, setCopied] = useState(false);
  const phoneNumber = '0944562096';
  const authorName = 'Thầy Trần Đông';

  const handleCopyPhone = () => {
    navigator.clipboard.writeText(phoneNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <footer id="app-footer" className="mt-12 border-t border-slate-800/80 bg-[#0b0f17]/95 backdrop-blur-md text-slate-400 py-8 px-4 sm:px-6">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        
        {/* Author & Copyright Branding */}
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-3.5 text-center sm:text-left">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-700 text-white flex items-center justify-center shadow-lg shadow-indigo-600/30 border border-indigo-400/30 shrink-0">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <span className="font-bold text-white tracking-tight text-sm sm:text-base">
                Sổ Tay Giáo Viên Số
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/30">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                Bản Quyền Chính Thức
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-1 flex flex-wrap items-center justify-center sm:justify-start gap-1">
              <span>Bản quyền phát triển thuộc về:</span>
              <strong className="text-indigo-300 font-semibold">{authorName}</strong>
              <span className="text-slate-500">•</span>
              <span className="text-slate-300">Điện thoại / Zalo: <strong className="text-emerald-300 font-mono">{phoneNumber}</strong></span>
            </p>
          </div>
        </div>

        {/* Contact & Hotline Controls */}
        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {/* Phone Call Link */}
          <a
            id="footer-call-btn"
            href={`tel:${phoneNumber}`}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 shadow-xs transition transform active:scale-95"
            title={`Gọi điện hỗ trợ: ${phoneNumber}`}
          >
            <Phone className="w-3.5 h-3.5 text-emerald-400" />
            <span>Hotline: <span className="font-mono text-emerald-300">{phoneNumber}</span></span>
          </a>

          {/* Zalo Chat Link */}
          <a
            id="footer-zalo-btn"
            href={`https://zalo.me/${phoneNumber}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-blue-600/20 hover:bg-blue-600/30 text-blue-200 border border-blue-500/40 shadow-xs transition transform active:scale-95"
            title="Nhắn tin qua Zalo"
          >
            <MessageSquare className="w-3.5 h-3.5 text-blue-400" />
            <span>Zalo Thầy Đông</span>
            <ExternalLink className="w-3 h-3 opacity-70" />
          </a>

          {/* Copy Phone Number */}
          <button
            id="footer-copy-btn"
            onClick={handleCopyPhone}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium border transition ${
              copied
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                : 'bg-slate-900/80 hover:bg-slate-800 text-slate-300 border-slate-800'
            }`}
            title="Sao chép số điện thoại"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span>Đã sao chép</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-400" />
                <span>Copy số</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Bottom Sub-text */}
      <div className="max-w-7xl mx-auto mt-6 pt-4 border-t border-slate-800/50 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-2 text-center sm:text-left">
        <p className="flex items-center justify-center gap-1">
          <span>© 2025 - 2026</span>
          <span className="text-slate-400 font-medium">Thầy Trần Đông</span>
          <span>• Tất cả các quyền được bảo lưu.</span>
        </p>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-slate-400">
            <Heart className="w-3 h-3 text-rose-500 fill-rose-500/20" />
            Đồng hành cùng giáo viên Việt Nam
          </span>
          {onOpenSettings && (
            <button
              onClick={onOpenSettings}
              className="text-indigo-400 hover:text-indigo-300 underline underline-offset-2 transition"
            >
              Xem chi tiết bản quyền
            </button>
          )}
        </div>
      </div>
    </footer>
  );
};
