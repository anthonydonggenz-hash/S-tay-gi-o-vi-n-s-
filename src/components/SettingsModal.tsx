import React, { useState } from 'react';
import { 
  X, 
  Settings as SettingsIcon, 
  ShieldCheck, 
  Lock, 
  Trophy, 
  Download, 
  Upload, 
  Sparkles, 
  Check,
  Phone,
  MessageSquare,
  Copy,
  ExternalLink,
  GraduationCap,
  Heart,
  BadgeCheck
} from 'lucide-react';
import { TeacherProfile, AppSettings, EducationLevel } from '../types';
import { 
  saveAppSettings, 
  saveTeacherProfile, 
  exportFullDatabase, 
  restoreDatabaseFromBackup, 
  seedSampleDemoData
} from '../services/db';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile?: TeacherProfile | null;
  teacherProfile?: TeacherProfile | null;
  settings: AppSettings;
  onSettingsUpdated?: (newSettings: AppSettings, newProfile?: TeacherProfile) => void;
  onSave?: (newSettings: AppSettings, newProfile?: TeacherProfile) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  profile,
  teacherProfile,
  settings,
  onSettingsUpdated,
  onSave,
}) => {
  const currentProf = profile || teacherProfile || null;
  const [activeSubTab, setActiveSubTab] = useState<'general' | 'gamification' | 'security' | 'backup' | 'copyright'>('general');
  const [enableGamification, setEnableGamification] = useState(settings.enableGamification);
  const [anonymizeAiData, setAnonymizeAiData] = useState(settings.anonymizeAiData);
  const [fontSizeScale, setFontSizeScale] = useState(settings.fontSizeScale);
  const [reduceMotion, setReduceMotion] = useState(settings.reduceMotion);
  const [pinCode, setPinCode] = useState(settings.pinCode || '');
  const [currentYear, setCurrentYear] = useState(currentProf?.currentSchoolYear || settings.currentSchoolYear);
  const [teacherName, setTeacherName] = useState(currentProf?.fullName || '');
  const [schoolName, setSchoolName] = useState(currentProf?.schoolName || '');
  const [educationLevel, setEducationLevel] = useState<EducationLevel>(currentProf?.educationLevel || 'thcs');
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const [, setIsProcessing] = useState(false);
  const [phoneCopied, setPhoneCopied] = useState(false);

  const authorPhone = '0944562096';
  const authorName = 'Thầy Trần Đông';

  if (!isOpen) return null;

  const handleSaveGeneral = async () => {
    try {
      const updatedSettings = await saveAppSettings({
        ...settings,
        enableGamification,
        anonymizeAiData,
        fontSizeScale,
        reduceMotion,
        pinCode: pinCode.trim(),
        currentSchoolYear: currentYear,
      });

      let updatedProfile = currentProf;
      if (currentProf) {
        updatedProfile = await saveTeacherProfile({
          ...currentProf,
          fullName: teacherName.trim() || currentProf.fullName,
          schoolName: schoolName.trim() || currentProf.schoolName,
          currentSchoolYear: currentYear,
          educationLevel,
        });
      }

      if (onSettingsUpdated) onSettingsUpdated(updatedSettings, updatedProfile || undefined);
      if (onSave) onSave(updatedSettings, updatedProfile || undefined);
      setStatusMessage({ text: 'Đã lưu cài đặt thành công!', type: 'success' });
      setTimeout(() => setStatusMessage(null), 3000);
    } catch (err) {
      console.error(err);
      setStatusMessage({ text: 'Lỗi khi lưu cài đặt!', type: 'error' });
    }
  };

  const handleExportJSON = async () => {
    try {
      const data = await exportFullDatabase();
      const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(JSON.stringify(data, null, 2))}`;
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', jsonString);
      downloadAnchor.setAttribute('download', `SoTayGiaoVien_Backup_${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      setStatusMessage({ text: 'Đã xuất file sao lưu JSON an toàn!', type: 'success' });
    } catch (err) {
      console.error(err);
      setStatusMessage({ text: 'Lỗi khi xuất file sao lưu!', type: 'error' });
    }
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const json = JSON.parse(event.target?.result as string);
        if (!json.metadata || !json.data) {
          throw new Error('Tệp không đúng định dạng sao lưu chuẩn của Sổ Tay Giáo Viên Số.');
        }

        const confirmMsg = `Thầy/Cô có chắc muốn khôi phục từ bản sao lưu này?\n\n• Ngày xuất: ${new Date(json.exportedAt).toLocaleDateString('vi-VN')}\n• Giáo viên: ${json.metadata.teacherName}\n• Trường: ${json.metadata.schoolName}\n• Số lớp: ${json.metadata.classesCount}\n• Số học sinh: ${json.metadata.studentsCount}\n\nDữ liệu hiện tại sẽ được cập nhật đồng bộ!`;
        if (window.confirm(confirmMsg)) {
          setIsProcessing(true);
          await restoreDatabaseFromBackup(json);
          setStatusMessage({ text: 'Khôi phục dữ liệu thành công! Đang tải lại...', type: 'success' });
          setTimeout(() => {
            window.location.reload();
          }, 1500);
        }
      } catch (err: any) {
        console.error(err);
        setStatusMessage({ text: err.message || 'Lỗi khi đọc file sao lưu!', type: 'error' });
      } finally {
        setIsProcessing(false);
      }
    };
    reader.readAsText(file);
  };

  const handleSeedDemo = async (lvl: EducationLevel) => {
    if (window.confirm(`Thầy/Cô muốn nạp bộ dữ liệu mẫu thực tế của cấp học ${lvl.toUpperCase()}?\n(Dữ liệu mẫu giúp Thầy/Cô trải nghiệm đầy đủ các tính năng)`)) {
      setIsProcessing(true);
      try {
        await seedSampleDemoData(lvl);
        setStatusMessage({ text: `Đã nạp thành công dữ liệu mẫu cho cấp ${lvl.toUpperCase()}!`, type: 'success' });
        setTimeout(() => window.location.reload(), 1200);
      } catch (err) {
        console.error(err);
        setStatusMessage({ text: 'Lỗi nạp dữ liệu mẫu!', type: 'error' });
      } finally {
        setIsProcessing(false);
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#0d0d12] rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-800 overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-150 text-slate-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
              <SettingsIcon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">Cài Đặt & Quản Trị Hệ Thống</h3>
              <p className="text-xs text-slate-400">Tùy biến chức năng, quy chuẩn thi đua và sao lưu dữ liệu</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sub-nav */}
        <div className="flex border-b border-slate-800 px-6 bg-slate-950/60 text-xs font-semibold gap-3 sm:gap-6 overflow-x-auto">
          {[
            { id: 'general', label: 'Thông Tin & Giao Diện' },
            { id: 'gamification', label: 'Cấu Hình Thi Đua' },
            { id: 'security', label: 'Bảo Vệ & Quyền Riêng Tư' },
            { id: 'backup', label: 'Sao Lưu & Khôi Phục' },
            { id: 'copyright', label: 'Bản Quyền & Tác Giả' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`py-3 border-b-2 whitespace-nowrap transition ${
                activeSubTab === tab.id
                  ? 'border-indigo-500 text-indigo-400 font-bold'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Status Message */}
        {statusMessage && (
          <div className={`px-6 py-2.5 text-xs font-semibold flex items-center justify-between ${
            statusMessage.type === 'success' ? 'bg-emerald-950/80 text-emerald-300 border-b border-emerald-800' : 'bg-rose-950/80 text-rose-300 border-b border-rose-800'
          }`}>
            <span>{statusMessage.text}</span>
            <button onClick={() => setStatusMessage(null)}><X className="w-3.5 h-3.5" /></button>
          </div>
        )}

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1 text-xs">
          {/* TAB 1: General Info */}
          {activeSubTab === 'general' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Họ tên Thầy/Cô</label>
                  <input
                    type="text"
                    value={teacherName}
                    onChange={(e) => setTeacherName(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-white outline-hidden"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Trường đang công tác</label>
                  <input
                    type="text"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-white outline-hidden"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Cấp học giảng dạy</label>
                  <select
                    value={educationLevel}
                    onChange={(e) => setEducationLevel(e.target.value as EducationLevel)}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 outline-hidden"
                  >
                    <option value="mam_non">Mầm Non</option>
                    <option value="tieu_hoc">Tiểu Học (TT 27/2020)</option>
                    <option value="thcs">THCS (TT 22/2021 & TT 15/2026)</option>
                    <option value="thpt">THPT (TT 22/2021 & TT 15/2026)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Năm học hiện tại</label>
                  <input
                    type="text"
                    value={currentYear}
                    onChange={(e) => setCurrentYear(e.target.value)}
                    className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 text-white outline-hidden"
                  />
                </div>
              </div>

              {/* Display Customization */}
              <div className="pt-3 border-t border-slate-800 space-y-3">
                <h4 className="font-bold text-white">Khả năng tiếp cận & Hiển thị</h4>
                
                <div className="flex items-center justify-between p-3.5 bg-slate-950 rounded-xl border border-slate-800">
                  <div>
                    <span className="font-semibold text-slate-200">Cỡ chữ văn bản</span>
                    <p className="text-[11px] text-slate-400">Tùy chỉnh cỡ chữ lớn hơn để dễ đọc khi đang đứng lớp</p>
                  </div>
                  <select
                    value={fontSizeScale}
                    onChange={(e) => setFontSizeScale(e.target.value as any)}
                    className="text-xs px-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-slate-200 outline-hidden font-medium"
                  >
                    <option value="normal">Tiêu chuẩn (100%)</option>
                    <option value="large">Lớn (115%)</option>
                    <option value="extra_large">Rất lớn (130%)</option>
                  </select>
                </div>

                <div className="flex items-center justify-between p-3.5 bg-slate-950 rounded-xl border border-slate-800">
                  <div>
                    <span className="font-semibold text-slate-200">Giảm hiệu ứng chuyển động</span>
                    <p className="text-[11px] text-slate-400">Tối ưu tốc độ hiển thị cho thiết bị cấu hình nhẹ</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={reduceMotion}
                    onChange={(e) => setReduceMotion(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 rounded bg-slate-900 border-slate-700 focus:ring-indigo-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Gamification Configuration */}
          {activeSubTab === 'gamification' && (
            <div className="space-y-4">
              <div className="p-3.5 bg-indigo-950/40 border border-indigo-800/60 rounded-xl text-indigo-200 leading-relaxed">
                <div className="flex items-center gap-1.5 font-bold mb-1">
                  <Trophy className="w-4 h-4 text-indigo-400" />
                  <span>Nguyên tắc Thi Đua Tích Cực</span>
                </div>
                <p className="text-[11px] text-indigo-300/80">
                  Điểm thi đua và Khu vườn tiến bộ là công cụ động viên, khích lệ nỗ lực của học sinh. Tuyệt đối <strong>KHÔNG</strong> thay thế điểm kiểm tra chính thức và <strong>KHÔNG</strong> dùng để xếp loại học sinh theo quy định.
                </p>
              </div>

              <div className="flex items-center justify-between p-3.5 bg-slate-950 rounded-xl border border-slate-800">
                <div>
                  <span className="font-bold text-white">Bật/Tắt Cơ Chế Thi Đua Tích Cực</span>
                  <p className="text-[11px] text-slate-400">Cho phép cộng điểm thưởng, trừ điểm trách nhiệm và thực hiện nhiệm vụ phục hồi</p>
                </div>
                <input
                  type="checkbox"
                  checked={enableGamification}
                  onChange={(e) => setEnableGamification(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded bg-slate-900 border-slate-700 focus:ring-indigo-500"
                />
              </div>

              <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                <h5 className="font-semibold text-white">Ngưỡng điểm phát triển của Cây Tiến Bộ</h5>
                <p className="text-[11px] text-slate-400">Điểm phát triển = Điểm thưởng + Điểm phục hồi. Điểm trừ KHÔNG làm cây lùi cấp.</p>
                <div className="grid grid-cols-5 gap-2 text-center text-[11px]">
                  <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800">
                    <span className="text-emerald-400 font-bold block">5 điểm</span>
                    <span className="text-slate-400">Nảy mầm 🌱</span>
                  </div>
                  <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800">
                    <span className="text-emerald-400 font-bold block">12 điểm</span>
                    <span className="text-slate-400">Cây non 🌿</span>
                  </div>
                  <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800">
                    <span className="text-emerald-400 font-bold block">20 điểm</span>
                    <span className="text-slate-400">Vươn cành 🌳</span>
                  </div>
                  <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800">
                    <span className="text-emerald-400 font-bold block">30 điểm</span>
                    <span className="text-slate-400">Nở hoa 🌸</span>
                  </div>
                  <div className="bg-slate-900/80 p-2 rounded-lg border border-slate-800">
                    <span className="text-emerald-400 font-bold block">45 điểm</span>
                    <span className="text-slate-400">Kết trái 🍎</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: Security & Privacy */}
          {activeSubTab === 'security' && (
            <div className="space-y-4">
              <div className="p-3.5 bg-emerald-950/40 border border-emerald-800/60 rounded-xl text-emerald-200">
                <div className="flex items-center gap-1.5 font-bold mb-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Tuân thủ Luật Bảo vệ Dữ liệu Cá nhân 91/2025/QH15</span>
                </div>
                <p className="text-[11px] text-emerald-300/80">
                  Toàn bộ dữ liệu lớp học, hồ sơ học sinh và sổ tay phản tư đều được lưu trữ trực tiếp trên thiết bị (Local-first IndexedDB). Hệ thống không tự ý gửi bất kỳ dữ liệu nhạy cảm nào ra máy chủ bên ngoài.
                </p>
              </div>

              <div className="flex items-center justify-between p-3.5 bg-slate-950 rounded-xl border border-slate-800">
                <div>
                  <span className="font-bold text-white">Tự động Ẩn danh hóa dữ liệu trước khi dùng AI</span>
                  <p className="text-[11px] text-slate-400">Tự động thay thế tên học sinh (Nguyễn Văn A → Học sinh A) khi sử dụng trợ lý AI</p>
                </div>
                <input
                  type="checkbox"
                  checked={anonymizeAiData}
                  onChange={(e) => setAnonymizeAiData(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded bg-slate-900 border-slate-700 focus:ring-indigo-500"
                />
              </div>

              <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-white">Mã PIN Khóa Màn Hình Cục Bộ</span>
                    <p className="text-[11px] text-slate-400">Bảo vệ quyền riêng tư khi Thầy/Cô rời bàn giáo viên (để trống nếu không dùng)</p>
                  </div>
                  <Lock className="w-4 h-4 text-slate-400" />
                </div>
                <input
                  type="password"
                  maxLength={6}
                  value={pinCode}
                  onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="Nhập 4-6 chữ số PIN (ví dụ: 1234)"
                  className="w-full px-3.5 py-2 bg-slate-900 border border-slate-800 rounded-xl outline-hidden font-mono tracking-widest text-sm text-white"
                />
              </div>
            </div>
          )}

          {/* TAB 4: Backup & Restore */}
          {activeSubTab === 'backup' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Export JSON */}
                <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 font-bold text-white mb-1">
                      <Download className="w-4 h-4 text-indigo-400" />
                      <span>Sao Lưu Dữ Liệu (JSON)</span>
                    </div>
                    <p className="text-[11px] text-slate-400">Xuất toàn bộ lớp học, học sinh, sổ tay nghề nghiệp và học liệu ra 1 file JSON duy nhất để lưu trữ an toàn.</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleExportJSON}
                    className="mt-3 w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl border border-indigo-500/50 shadow-lg shadow-indigo-500/20 transition"
                  >
                    Tải File Sao Lưu Về Máy
                  </button>
                </div>

                {/* Import JSON */}
                <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-1.5 font-bold text-white mb-1">
                      <Upload className="w-4 h-4 text-purple-400" />
                      <span>Khôi Phục Từ File Backup</span>
                    </div>
                    <p className="text-[11px] text-slate-400">Chọn file sao lưu JSON đã tải trước đó để nạp lại đầy đủ dữ liệu.</p>
                  </div>
                  <label className="mt-3 block w-full py-2 bg-purple-600 hover:bg-purple-500 text-white font-bold text-center rounded-xl border border-purple-500/50 shadow-lg shadow-purple-500/20 cursor-pointer transition">
                    <span>Chọn File Khôi Phục</span>
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleImportJSON}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              {/* Seed Demo Data by Level */}
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-2">
                <div className="flex items-center gap-1.5 font-bold text-white">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  <span>Trải Nghiệm Nhanh Bằng Bộ Dữ Liệu Mẫu Thực Tế</span>
                </div>
                <p className="text-[11px] text-slate-400">Nạp nhanh dữ liệu chuẩn gồm lớp, học sinh, bài học, prompt AI và tình huống sư phạm thực tế của cấp học:</p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleSeedDemo('mam_non')}
                    className="py-2 px-2 bg-slate-900 border border-slate-800 hover:border-emerald-500 text-emerald-300 rounded-xl font-semibold transition"
                  >
                    Mầm Non
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSeedDemo('tieu_hoc')}
                    className="py-2 px-2 bg-slate-900 border border-slate-800 hover:border-amber-500 text-amber-300 rounded-xl font-semibold transition"
                  >
                    Tiểu Học
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSeedDemo('thcs')}
                    className="py-2 px-2 bg-slate-900 border border-slate-800 hover:border-indigo-500 text-indigo-300 rounded-xl font-semibold transition"
                  >
                    THCS
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSeedDemo('thpt')}
                    className="py-2 px-2 bg-slate-900 border border-slate-800 hover:border-purple-500 text-purple-300 rounded-xl font-semibold transition"
                  >
                    THPT
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: Copyright & Author */}
          {activeSubTab === 'copyright' && (
            <div className="space-y-4">
              {/* Main Copyright & Author Profile Card */}
              <div className="p-5 bg-gradient-to-br from-indigo-950/40 via-slate-900/60 to-slate-950 rounded-2xl border border-indigo-500/30 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-6 opacity-10 pointer-events-none">
                  <GraduationCap className="w-36 h-36 text-indigo-400" />
                </div>

                <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-700 border border-indigo-400/50 flex items-center justify-center text-white shadow-xl shadow-indigo-600/30 shrink-0">
                    <GraduationCap className="w-8 h-8" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="text-base font-bold text-white tracking-tight">Thầy Trần Đông</h4>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        <BadgeCheck className="w-3 h-3 text-emerald-400" />
                        Tác Giả & Bản Quyền
                      </span>
                    </div>
                    <p className="text-xs text-indigo-200">
                      Sổ Tay Giáo Viên Số • Dạy Tốt Mỗi Ngày
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Hệ thống trợ lý sư phạm và quản lý lớp học toàn diện cho giáo viên Việt Nam
                    </p>
                  </div>
                </div>

                {/* Contact Actions */}
                <div className="mt-5 pt-4 border-t border-slate-800/80 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {/* Phone Call */}
                  <a
                    href={`tel:${authorPhone}`}
                    className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white border border-slate-700/80 shadow-xs font-semibold text-xs transition active:scale-95"
                  >
                    <Phone className="w-4 h-4 text-emerald-400" />
                    <span>Gọi: <strong className="font-mono text-emerald-300">{authorPhone}</strong></span>
                  </a>

                  {/* Zalo Chat */}
                  <a
                    href={`https://zalo.me/${authorPhone}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 text-blue-300 border border-blue-500/40 shadow-xs font-semibold text-xs transition active:scale-95"
                  >
                    <MessageSquare className="w-4 h-4 text-blue-400" />
                    <span>Zalo Thầy Đông</span>
                    <ExternalLink className="w-3 h-3 opacity-70" />
                  </a>

                  {/* Copy Phone */}
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(authorPhone);
                      setPhoneCopied(true);
                      setTimeout(() => setPhoneCopied(false), 2500);
                    }}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl border font-semibold text-xs transition active:scale-95 ${
                      phoneCopied
                        ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                        : 'bg-slate-900/60 hover:bg-slate-800 text-slate-300 border-slate-800'
                    }`}
                  >
                    {phoneCopied ? (
                      <>
                        <Check className="w-4 h-4 text-emerald-400" />
                        <span>Đã chép số</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 text-slate-400" />
                        <span>Sao chép SĐT</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* License & Attribution Notice */}
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center gap-2 text-white font-bold text-xs">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Xác Nhận Bản Quyền & Điều Khoản Sử Dụng</span>
                </div>
                <div className="space-y-2 text-[11px] text-slate-400 leading-relaxed">
                  <p>
                    • <strong className="text-slate-300">Chủ sở hữu bản quyền:</strong> Toàn bộ cấu trúc giao diện, kịch bản nghiệp vụ sư phạm, kho prompt AI và giải pháp kỹ thuật của ứng dụng thuộc quyền sở hữu của <strong className="text-indigo-300">Thầy Trần Đông (SĐT: 0944562096)</strong>.
                  </p>
                  <p>
                    • <strong className="text-slate-300">Mục đích sử dụng:</strong> Hỗ trợ giáo viên các cấp (Mầm non, Tiểu học, THCS, THPT) nâng cao hiệu quả giảng dạy, quản lý hồ sơ chuyên môn và bảo mật quyền riêng tư học sinh theo quy định của Bộ Giáo dục & Đào tạo.
                  </p>
                  <p>
                    • <strong className="text-slate-300">Hỗ trợ & Đóng góp ý kiến:</strong> Mọi nhu cầu tư vấn tập huấn chuyển đổi số, cấp phép nâng cao hoặc đóng góp tính năng vui lòng liên hệ trực tiếp qua số hotline/Zalo: <span className="font-mono font-bold text-emerald-400">0944562096</span>.
                  </p>
                </div>
              </div>

              {/* Version and System Info */}
              <div className="p-3 bg-slate-900/40 rounded-xl border border-slate-800/60 flex items-center justify-between text-[11px] text-slate-500">
                <span className="flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500/20" />
                  Phát triển tâm huyết cho giáo viên Việt Nam
                </span>
                <span className="font-mono text-slate-400">Phiên bản: 2026.1.0</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-slate-900 rounded-xl border border-slate-800 transition"
          >
            Đóng
          </button>
          <button
            type="button"
            onClick={handleSaveGeneral}
            className="px-6 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl border border-indigo-500/50 shadow-lg shadow-indigo-500/20 transition flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            <span>Lưu Thay Đổi</span>
          </button>
        </div>
      </div>
    </div>
  );
};

