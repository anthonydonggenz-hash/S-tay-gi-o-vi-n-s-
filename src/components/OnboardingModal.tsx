import React, { useState } from 'react';
import { 
  GraduationCap, 
  Check, 
  ArrowRight, 
  Sparkles,
  School,
  BookOpen,
  Baby,
  Users
} from 'lucide-react';
import { EducationLevel, TeacherRole, TeacherProfile, ClassRoom } from '../types';
import { saveTeacherProfile, seedSampleDemoData, putItem, STORES } from '../services/db';

interface OnboardingModalProps {
  isOpen: boolean;
  onComplete: (profile?: TeacherProfile) => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ isOpen, onComplete }) => {
  const [step, setStep] = useState<number>(1);
  const [level, setLevel] = useState<EducationLevel>('thcs');
  const [roles, setRoles] = useState<TeacherRole[]>(['giao_vien', 'chu_nhiem']);
  const [fullName, setFullName] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [subjects, setSubjects] = useState('Toán học');
  const [schoolYear, setSchoolYear] = useState('2025 - 2026');
  const [firstClassName, setFirstClassName] = useState('7A1');
  const [includeDemoData, setIncludeDemoData] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const toggleRole = (r: TeacherRole) => {
    if (roles.includes(r)) {
      if (roles.length > 1) setRoles(roles.filter((item) => item !== r));
    } else {
      setRoles([...roles, r]);
    }
  };

  const handleFinish = async () => {
    setIsSubmitting(true);
    try {
      if (includeDemoData) {
        await seedSampleDemoData(level);
        const profile: TeacherProfile = {
          id: 'current_teacher',
          fullName: fullName.trim() || (level === 'mam_non' ? 'Cô Nguyễn Thu Thảo' : 'Thầy Trần Minh Hoàng'),
          schoolName: schoolName.trim() || (level === 'mam_non' ? 'Trường Mầm non Hoa Hướng Dương' : 'Trường THCS Chu Văn An'),
          educationLevel: level,
          subjects: subjects.split(',').map((s) => s.trim()).filter(Boolean),
          roles,
          currentSchoolYear: schoolYear,
          startDateWeek1: '2025-09-05',
          semester1End: '2026-01-15',
          semester2End: '2026-05-25',
          hasCompletedOnboarding: true,
        };
        await saveTeacherProfile(profile);
        onComplete(profile);
      } else {
        const profile: TeacherProfile = {
          id: 'current_teacher',
          fullName: fullName.trim() || 'Thầy/Cô Giáo Viên',
          schoolName: schoolName.trim() || 'Trường Phổ Thông',
          educationLevel: level,
          subjects: subjects.split(',').map((s) => s.trim()).filter(Boolean),
          roles,
          currentSchoolYear: schoolYear,
          startDateWeek1: '2025-09-05',
          semester1End: '2026-01-15',
          semester2End: '2026-05-25',
          hasCompletedOnboarding: true,
        };
        await saveTeacherProfile(profile);

        // Create first classroom
        if (firstClassName.trim()) {
          const newClass: ClassRoom = {
            id: `class-${Date.now()}`,
            name: firstClassName.trim(),
            grade: level === 'mam_non' ? 'Lá' : level === 'tieu_hoc' ? '4' : level === 'thcs' ? '7' : '10',
            subject: subjects.split(',')[0]?.trim() || 'Bộ môn',
            isHomeroom: roles.includes('chu_nhiem'),
            schoolYear,
            createdAt: new Date().toISOString(),
          };
          await putItem(STORES.CLASSES, newClass);
        }

        onComplete(profile);
      }
    } catch (error) {
      console.error('Error during onboarding:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[#0d0d12] rounded-2xl shadow-2xl max-w-xl w-full border border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-slate-900 via-indigo-950/60 to-slate-900 text-white p-6 border-b border-slate-800 relative">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-indigo-600 border border-indigo-500/40 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-widest text-indigo-400 font-bold">Khởi Tạo Thiết Lập</span>
              <h2 className="text-xl font-bold tracking-tight">Chào mừng đến với Sổ Tay Giáo Viên Số</h2>
            </div>
          </div>
          <p className="text-xs text-slate-400 mt-2">
            Hệ thống hỗ trợ quản lý lớp học, theo dõi tiến bộ học sinh và lưu trữ kinh nghiệm nghề nghiệp cá nhân suốt năm học.
          </p>

          {/* Stepper Dots */}
          <div className="flex items-center gap-2 mt-4">
            {[1, 2, 3, 4].map((s) => (
              <div 
                key={s} 
                className={`h-1.5 rounded-full transition-all ${
                  step === s ? 'w-8 bg-indigo-500' : step > s ? 'w-4 bg-indigo-400/40' : 'w-3 bg-slate-800'
                }`} 
              />
            ))}
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 text-slate-300">
          {/* STEP 1: Select Education Level */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-white">Bước 1: Chọn Cấp Học Giảng Dạy</h3>
                <p className="text-xs text-slate-400">Hệ thống sẽ tự động cấu hình các mẫu nhận xét, thông tư và quy chuẩn đánh giá phù hợp.</p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'mam_non' as EducationLevel, label: 'Mầm Non', desc: 'Chăm sóc, nhật ký quan sát, không xếp hạng' },
                  { id: 'tieu_hoc' as EducationLevel, label: 'Tiểu Học', desc: 'Đánh giá vì sự tiến bộ theo TT 27/2020/TT-BGDĐT' },
                  { id: 'thcs' as EducationLevel, label: 'THCS', desc: 'Theo dõi năng lực, nề nếp, TT 22/2021 & TT 15/2026' },
                  { id: 'thpt' as EducationLevel, label: 'THPT', desc: 'Định hướng học tập chuyên sâu, hồ sơ sản phẩm & dự án' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setLevel(item.id)}
                    className={`p-3.5 rounded-xl border text-left transition flex flex-col justify-between ${
                      level === item.id 
                        ? 'border-indigo-500 bg-indigo-500/15 text-white ring-1 ring-indigo-500/30' 
                        : 'border-slate-800 hover:border-slate-700 bg-slate-900/50 text-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm text-white">{item.label}</span>
                        {level === item.id && <Check className="w-4 h-4 text-indigo-400" />}
                      </div>
                      <p className="text-xs text-slate-400 mt-1 leading-relaxed">{item.desc}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 2: Select Roles */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-white">Bước 2: Chọn Vai Trò Của Thầy/Cô</h3>
                <p className="text-xs text-slate-400">Thầy/Cô có thể chọn nhiều vai trò công tác cùng lúc:</p>
              </div>

              <div className="grid grid-cols-2 gap-2.5 max-h-64 overflow-y-auto pr-1">
                {[
                  { id: 'giao_vien' as TeacherRole, label: 'Giáo viên' },
                  { id: 'chu_nhiem' as TeacherRole, label: 'Giáo viên Chủ nhiệm (GVCN)' },
                  { id: 'bo_mon' as TeacherRole, label: 'Giáo viên Bộ môn' },
                  { id: 'to_truong' as TeacherRole, label: 'Tổ trưởng chuyên môn' },
                  { id: 'to_pho' as TeacherRole, label: 'Tổ phó chuyên môn' },
                  { id: 'tong_phu_trach' as TeacherRole, label: 'Tổng phụ trách Đội' },
                  { id: 'phu_trach_clb' as TeacherRole, label: 'Phụ trách CLB / Bồi dưỡng' },
                  { id: 'phu_dao' as TeacherRole, label: 'Phụ trách phụ đạo học sinh' },
                ].map((r) => {
                  const isChecked = roles.includes(r.id);
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => toggleRole(r.id)}
                      className={`p-3 rounded-xl border text-left text-xs font-medium transition flex items-center justify-between ${
                        isChecked 
                          ? 'border-indigo-500 bg-indigo-500/15 text-indigo-200 font-semibold' 
                          : 'border-slate-800 text-slate-400 hover:bg-slate-900/60 hover:text-slate-200'
                      }`}
                    >
                      <span>{r.label}</span>
                      {isChecked && <Check className="w-3.5 h-3.5 text-indigo-400" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3: Teacher Information */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-white">Bước 3: Thông Tin Giáo Viên & Năm Học</h3>
                <p className="text-xs text-slate-400">Không yêu cầu thông tin cá nhân nhạy cảm, chỉ lưu cục bộ trên trình duyệt.</p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Họ và tên Thầy/Cô *</label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ví dụ: Thầy Trần Minh Hoàng"
                    className="w-full px-3.5 py-2 text-sm bg-slate-950 border border-slate-800 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 text-white placeholder-slate-600 outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Trường đang công tác</label>
                  <input
                    type="text"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    placeholder="Ví dụ: Trường THCS Chu Văn An"
                    className="w-full px-3.5 py-2 text-sm bg-slate-950 border border-slate-800 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 text-white placeholder-slate-600 outline-hidden"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Môn / Lĩnh vực</label>
                    <input
                      type="text"
                      value={subjects}
                      onChange={(e) => setSubjects(e.target.value)}
                      placeholder="Toán, Tin học..."
                      className="w-full px-3.5 py-2 text-sm bg-slate-950 border border-slate-800 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 text-white placeholder-slate-600 outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">Năm học</label>
                    <input
                      type="text"
                      value={schoolYear}
                      onChange={(e) => setSchoolYear(e.target.value)}
                      placeholder="2025 - 2026"
                      className="w-full px-3.5 py-2 text-sm bg-slate-950 border border-slate-800 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 text-white placeholder-slate-600 outline-hidden"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: Initial Classroom or Sample Data */}
          {step === 4 && (
            <div className="space-y-4">
              <div>
                <h3 className="text-base font-bold text-white">Bước 4: Cấu Hình Lớp Ban Đầu</h3>
                <p className="text-xs text-slate-400">Thầy/Cô có thể tạo lớp trống hoặc nạp nhanh dữ liệu mẫu thực tế để trải nghiệm ngay.</p>
              </div>

              {/* Option 1: Demo Data Checkbox */}
              <div 
                onClick={() => setIncludeDemoData(!includeDemoData)}
                className={`p-4 rounded-xl border cursor-pointer transition flex items-start gap-3 ${
                  includeDemoData 
                    ? 'border-indigo-500 bg-indigo-500/15 ring-1 ring-indigo-500/30' 
                    : 'border-slate-800 hover:border-slate-700 bg-slate-950/60'
                }`}
              >
                <div className="mt-0.5">
                  <input
                    type="checkbox"
                    checked={includeDemoData}
                    onChange={() => {}}
                    className="w-4 h-4 text-indigo-600 rounded bg-slate-900 border-slate-700 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-indigo-400" />
                    <span className="text-xs font-bold text-white">Nạp sẵn bộ dữ liệu mẫu thực tế của cấp {level.toUpperCase()}</span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    Bao gồm sẵn 2 lớp học, danh sách học sinh mẫu, các tổ, nhiệm vụ, ý tưởng bài dạy và tình huống sư phạm thực tế. (Thầy/Cô có thể chỉnh sửa hoặc xóa bất cứ lúc nào).
                  </p>
                </div>
              </div>

              {!includeDemoData && (
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">Tên lớp đầu tiên muốn tạo</label>
                  <input
                    type="text"
                    value={firstClassName}
                    onChange={(e) => setFirstClassName(e.target.value)}
                    placeholder="Ví dụ: 7A1 hoặc Lớp Lá 1"
                    className="w-full px-3.5 py-2 text-sm bg-slate-950 border border-slate-800 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 text-white placeholder-slate-600 outline-hidden"
                  />
                  <p className="text-[11px] text-slate-500 mt-1">Sau khi vào ứng dụng, Thầy/Cô có thể dán danh sách học sinh hoặc import Excel dễ dàng.</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-6 bg-slate-950 border-t border-slate-800 flex items-center justify-between">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-slate-900 rounded-xl border border-slate-800 transition"
            >
              Quay lại
            </button>
          ) : <div />}

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              className="flex items-center gap-1.5 px-5 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl border border-indigo-500/50 shadow-lg shadow-indigo-500/20 transition"
            >
              <span>Tiếp tục</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleFinish}
              className="flex items-center gap-2 px-6 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl border border-indigo-500/50 shadow-lg shadow-indigo-500/25 transition disabled:opacity-50"
            >
              <Check className="w-4 h-4" />
              <span>{isSubmitting ? 'Đang khởi tạo...' : 'Bắt Đầu Sử Dụng Ngay'}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

