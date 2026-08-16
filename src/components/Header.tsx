import React from 'react';
import { 
  Presentation, 
  Search, 
  Plus, 
  Lock, 
  Settings as SettingsIcon, 
  ShieldCheck, 
  GraduationCap, 
  Sparkles, 
  LayoutDashboard, 
  Users, 
  BookOpen, 
  Calendar, 
  FolderArchive, 
  Bot, 
  BarChart3,
  Phone
} from 'lucide-react';
import { TeacherProfile, AppSettings } from '../types';

interface HeaderProps {
  profile: TeacherProfile | null;
  settings: AppSettings;
  activeTab: string;
  onSelectTab: (tab: string) => void;
  onTogglePresentationMode: () => void;
  onOpenQuickAdd: () => void;
  onOpenSearch: () => void;
  onOpenSettings: () => void;
  onLockPin: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  profile,
  settings,
  activeTab,
  onSelectTab,
  onTogglePresentationMode,
  onOpenQuickAdd,
  onOpenSearch,
  onOpenSettings,
  onLockPin,
}) => {
  const getLevelBadge = (level?: string) => {
    switch (level) {
      case 'mam_non':
        return { label: 'Mầm Non', bg: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' };
      case 'tieu_hoc':
        return { label: 'Tiểu Học', bg: 'bg-amber-500/10 text-amber-400 border-amber-500/30' };
      case 'thcs':
        return { label: 'THCS', bg: 'bg-blue-500/10 text-blue-400 border-blue-500/30' };
      case 'thpt':
        return { label: 'THPT', bg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30' };
      default:
        return { label: 'Phổ Thông', bg: 'bg-slate-800 text-slate-300 border-slate-700' };
    }
  };

  const levelInfo = getLevelBadge(profile?.educationLevel);

  const navItems = [
    { id: 'today', label: 'Hôm Nay', icon: LayoutDashboard },
    { id: 'classroom', label: 'Lớp Học & Tiến Bộ', icon: Users },
    { id: 'journal', label: 'Sổ Tay Nghề Nghiệp', icon: BookOpen },
    { id: 'planner', label: 'Kế Hoạch & Công Việc', icon: Calendar },
    { id: 'documents', label: 'Học Liệu & Căn Cứ', icon: FolderArchive },
    { id: 'ai_assistant', label: 'Trợ Lý AI & Phát Triển', icon: Bot },
  ];

  return (
    <header className="sticky top-0 z-30 bg-[#0b0f17]/95 backdrop-blur-md border-b border-slate-800/80 shadow-md shadow-black/40">
      {/* Top Banner for Safe Presentation Mode */}
      {settings.safePresentationMode && (
        <div className="bg-gradient-to-r from-emerald-950/90 via-teal-950/90 to-slate-900/90 border-b border-emerald-800/50 text-emerald-200 px-4 py-1.5 text-xs sm:text-sm font-medium flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 animate-pulse" />
            <span>
              <strong className="text-emerald-300">Chế độ Trình chiếu An toàn đang BẬT:</strong> Đã tự động ẩn ghi chú riêng tư & danh sách cần trợ giúp để bảo vệ quyền riêng tư học sinh.
            </span>
          </div>
          <button
            onClick={onTogglePresentationMode}
            className="text-xs bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 px-3 py-0.5 rounded-full font-semibold transition"
          >
            Tắt trình chiếu
          </button>
        </div>
      )}

      {/* Main App Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-3">
          {/* Logo & Teacher Branding */}
          <div className="flex items-center gap-3 min-w-0">
            <div 
              onClick={() => onSelectTab('today')}
              className="cursor-pointer flex items-center gap-3 group"
            >
              <div className="w-9 h-9 rounded-xl bg-indigo-600 border border-indigo-400/50 flex items-center justify-center text-white shadow-lg shadow-indigo-600/25 group-hover:scale-105 transition">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-base sm:text-lg font-bold tracking-tight text-white flex items-center gap-1">
                    SỔ TAY GIÁO VIÊN SỐ<span className="text-indigo-400">.</span>
                  </h1>
                  <span className={`hidden sm:inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md border ${levelInfo.bg}`}>
                    {levelInfo.label}
                  </span>
                </div>
                <p className="text-xs text-slate-400 truncate flex items-center gap-1.5">
                  <span className="font-semibold text-slate-200">{profile?.fullName || 'Thầy / Cô'}</span>
                  <span className="text-slate-600">•</span>
                  <span>{profile?.schoolName || 'Chưa thiết lập trường'}</span>
                  <span className="text-slate-600">•</span>
                  <span className="text-indigo-300 font-mono text-[11px] font-medium">{profile?.currentSchoolYear || settings.currentSchoolYear}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Quick Search */}
            <button
              onClick={onOpenSearch}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-300 bg-slate-900/90 hover:bg-slate-800 hover:text-white rounded-xl border border-slate-750/80 shadow-xs transition"
              title="Tìm kiếm toàn hệ thống (Ctrl + K)"
            >
              <Search className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden md:inline font-medium">Tìm kiếm...</span>
              <kbd className="hidden md:inline-block text-[10px] font-mono bg-slate-800 border border-slate-700 rounded px-1.5 text-slate-400">⌘K</kbd>
            </button>

            {/* Quick Add Action */}
            <button
              onClick={onOpenQuickAdd}
              className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl border border-indigo-400/50 shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 transition transform active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">+ Ghi Nhanh</span>
            </button>

            {/* Safe Presentation Toggle */}
            <button
              onClick={onTogglePresentationMode}
              className={`px-3 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 transition ${
                settings.safePresentationMode
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-700/70 shadow-xs'
                  : 'bg-slate-900/90 hover:bg-slate-800 text-slate-300 hover:text-white border-slate-800'
              }`}
              title={settings.safePresentationMode ? 'Tắt chế độ trình chiếu' : 'Bật chế độ trình chiếu an toàn'}
            >
              <Presentation className="w-3.5 h-3.5" />
              <span className="hidden lg:inline">{settings.safePresentationMode ? 'Trình chiếu: BẬT' : 'Trình chiếu'}</span>
            </button>

            {/* Local PIN Lock Screen */}
            {settings.pinCode && (
              <button
                onClick={onLockPin}
                className="p-2 rounded-xl text-slate-300 hover:text-white bg-slate-900/90 hover:bg-slate-800 border border-slate-800 transition"
                title="Khóa màn hình PIN"
              >
                <Lock className="w-4 h-4" />
              </button>
            )}

            {/* Author / Support Contact */}
            <a
              href="tel:0944562096"
              className="hidden xl:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-indigo-500/30 bg-indigo-950/50 hover:bg-indigo-900/60 text-indigo-200 text-xs font-semibold transition"
              title="Tác giả: Thầy Trần Đông • SĐT/Zalo: 0944562096"
            >
              <Phone className="w-3 h-3 text-emerald-400" />
              <span>Thầy Trần Đông: <span className="font-mono text-emerald-300">0944562096</span></span>
            </a>

            {/* Settings */}
            <button
              onClick={onOpenSettings}
              className="p-2 rounded-xl text-slate-300 hover:text-white bg-slate-900/90 hover:bg-slate-800 border border-slate-800 transition"
              title="Cài đặt hệ thống & Bản quyền"
            >
              <SettingsIcon className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <nav className="flex items-center gap-2 overflow-x-auto no-scrollbar py-2 border-t border-slate-800/80 text-xs sm:text-sm">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`px-3.5 py-1.5 rounded-xl font-medium whitespace-nowrap transition-all flex items-center gap-2 ${
                  isActive
                    ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/40 shadow-xs font-semibold'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50 border border-transparent'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};

