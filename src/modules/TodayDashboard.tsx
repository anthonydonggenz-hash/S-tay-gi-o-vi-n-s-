import React from 'react';
import { 
  CheckCircle2, 
  Calendar, 
  AlertCircle, 
  Lightbulb, 
  Sparkles, 
  Users, 
  Plus, 
  Bot, 
  HeartHandshake, 
  ChevronRight,
  Smile,
  BookMarked
} from 'lucide-react';
import { 
  TeacherProfile, 
  AppSettings, 
  ClassRoom, 
  Student, 
  TaskItem, 
  LessonSession, 
  TeachingIdea, 
  ProfessionalCase, 
  SupportPlan 
} from '../types';
import { putItem, STORES, logAudit } from '../services/db';

interface TodayDashboardProps {
  educationLevel?: string;
  profile?: TeacherProfile | null;
  teacherProfile?: TeacherProfile | null;
  settings?: AppSettings;
  classes?: ClassRoom[];
  students?: Student[];
  tasks?: TaskItem[];
  lessons?: LessonSession[];
  ideas?: TeachingIdea[];
  prompts?: any[];
  cases?: ProfessionalCase[];
  supportPlans?: SupportPlan[];
  recoveryTasks?: any[];
  onNavigateTab?: (tab: string, extraId?: string) => void;
  onNavigate?: (tab: string, extraId?: string) => void;
  onOpenQuickAdd?: () => void;
  onDataRefresh?: () => void;
}

export const TodayDashboard: React.FC<TodayDashboardProps> = ({
  profile,
  teacherProfile,
  settings,
  classes = [],
  students = [],
  tasks = [],
  lessons = [],
  ideas = [],
  cases = [],
  supportPlans = [],
  onNavigateTab,
  onNavigate,
  onOpenQuickAdd,
  onDataRefresh = () => {},
}) => {
  const currentProfile = profile || teacherProfile || null;
  const navigate = (tab: string, extraId?: string) => {
    const targetTab = tab === 'ai-assistant' ? 'ai_assistant' : tab;
    if (onNavigateTab) onNavigateTab(targetTab, extraId);
    else if (onNavigate) onNavigate(targetTab, extraId);
  };
  const handleOpenQuickAdd = () => {
    if (onOpenQuickAdd) onOpenQuickAdd();
  };

  const todayStr = new Date().toISOString().split('T')[0];
  const todayDateObj = new Date();
  
  // Format Vietnamese Date
  const daysOfWeek = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  const dayName = daysOfWeek[todayDateObj.getDay()];
  const formattedDate = `${dayName}, ngày ${todayDateObj.getDate()} tháng ${todayDateObj.getMonth() + 1} năm ${todayDateObj.getFullYear()}`;

  // Filter Tasks defensively
  const safeTasks = tasks || [];
  const safeSupportPlans = supportPlans || [];
  const safeCases = cases || [];
  const safeIdeas = ideas || [];

  const todayTasks = safeTasks.filter(t => t.dueDate === todayStr || (!t.dueDate && t.status !== 'completed'));
  const overdueTasks = safeTasks.filter(t => t.dueDate && t.dueDate < todayStr && t.status !== 'completed');
  const completedTasksCount = safeTasks.filter(t => t.status === 'completed').length;

  // Active Support Plans
  const activeSupports = safeSupportPlans.filter(sp => sp.status === 'open');

  // Random professional case or quote
  const featuredCase = safeCases.length > 0 ? safeCases[0] : null;
  const featuredIdea = safeIdeas.length > 0 ? safeIdeas[0] : null;

  const handleToggleTask = async (task: TaskItem) => {
    const newStatus = task.status === 'completed' ? 'todo' : 'completed';
    const updated: TaskItem = {
      ...task,
      status: newStatus,
      completedAt: newStatus === 'completed' ? new Date().toISOString() : undefined,
    };
    await putItem(STORES.TASKS, updated);
    await logAudit('Cập nhật trạng thái việc', 'Task', task.id, `Chuyển sang: ${newStatus}`);
    onDataRefresh();
  };

  return (
    <div className="space-y-6 pb-12 text-slate-200">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-br from-indigo-950/80 via-[#0f172a] to-[#0b0f17] rounded-3xl p-6 sm:p-8 text-white border border-slate-750/80 shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-slate-900/90 backdrop-blur-md rounded-full text-xs font-semibold text-indigo-300 border border-slate-750/80">
              <Calendar className="w-3.5 h-3.5 text-indigo-400" />
              <span>{formattedDate}</span>
              <span>•</span>
              <span className="text-amber-400 font-bold">Tuần 12</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              Chào Thầy/Cô {currentProfile?.fullName || 'Giáo Viên'}, Chúc Một Ngày Dạy Học Hứng Khởi!
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Mục tiêu hôm nay: Đồng hành cùng sự tiến bộ của từng học sinh, ghi nhận nỗ lực tích cực và lưu lại những bài học sư phạm quý giá.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={handleOpenQuickAdd}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs sm:text-sm border border-indigo-400/50 shadow-lg shadow-indigo-500/25 transition flex items-center gap-2 transform active:scale-95"
            >
              <Plus className="w-4 h-4 text-white" />
              <span>+ Ghi Nhanh Hôm Nay</span>
            </button>
            <button
              onClick={() => navigate('classroom')}
              className="px-4 py-2.5 bg-slate-900/90 hover:bg-slate-800 border border-slate-700/80 text-slate-200 rounded-xl font-semibold text-xs sm:text-sm transition flex items-center gap-1.5 transform active:scale-95"
            >
              <Users className="w-4 h-4 text-indigo-400" />
              <span>Vào Lớp Học</span>
            </button>
          </div>
        </div>

        {/* Quick KPI Stat Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-800/80 text-xs">
          <div className="bg-[#070b14]/80 backdrop-blur-xs p-3.5 rounded-xl border border-slate-800/80">
            <span className="text-slate-400 block text-[11px] font-medium">Lớp đang quản lý</span>
            <span className="text-xl font-bold text-white mt-0.5 block">{(classes || []).length} Lớp</span>
          </div>
          <div className="bg-[#070b14]/80 backdrop-blur-xs p-3.5 rounded-xl border border-slate-800/80">
            <span className="text-slate-400 block text-[11px] font-medium">Tổng số học sinh</span>
            <span className="text-xl font-bold text-white mt-0.5 block">{(students || []).length} Em</span>
          </div>
          <div className="bg-[#070b14]/80 backdrop-blur-xs p-3.5 rounded-xl border border-slate-800/80">
            <span className="text-slate-400 block text-[11px] font-medium">Học sinh cần hỗ trợ</span>
            <span className="text-xl font-bold text-amber-400 mt-0.5 block">{activeSupports.length} Kế hoạch</span>
          </div>
          <div className="bg-[#070b14]/80 backdrop-blur-xs p-3.5 rounded-xl border border-slate-800/80">
            <span className="text-slate-400 block text-[11px] font-medium">Việc đã hoàn thành</span>
            <span className="text-xl font-bold text-emerald-400 mt-0.5 block">{completedTasksCount} Việc</span>
          </div>
        </div>
      </div>

      {/* Main 2-Column Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Today's Tasks & Urgent Priorities */}
        <div className="lg:col-span-2 space-y-6">
          {/* Overdue Alert if any */}
          {overdueTasks.length > 0 && (
            <div className="bg-rose-950/40 border border-rose-800/60 rounded-2xl p-4 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div className="flex-1 text-xs">
                <span className="font-bold text-rose-300 block text-sm">Có {overdueTasks.length} công việc đã quá hạn:</span>
                <div className="mt-2 space-y-1.5">
                  {overdueTasks.map(t => (
                    <div key={t.id} className="flex items-center justify-between bg-slate-950/80 p-2 rounded-xl border border-rose-900/50">
                      <span className="font-medium text-slate-200">{t.title}</span>
                      <span className="text-rose-400 font-semibold text-[11px]">Hạn: {t.dueDate}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Today's Tasks Card */}
          <div className="bg-[#0e1320]/90 rounded-2xl border border-slate-800/80 p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Danh Sách Việc Cần Làm Hôm Nay</h3>
                  <p className="text-[11px] text-slate-400">Kế hoạch soạn bài, kiểm tra, chủ nhiệm và liên hệ phối hợp</p>
                </div>
              </div>
              <button
                onClick={() => navigate('planner')}
                className="text-xs font-semibold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
              >
                <span>Xem toàn bộ lịch</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {todayTasks.length === 0 ? (
              <div className="py-8 text-center text-slate-400 bg-[#080c14]/70 rounded-xl border border-dashed border-slate-800">
                <Smile className="w-8 h-8 mx-auto text-slate-500 mb-1.5" />
                <p className="text-xs font-medium text-slate-300">Thầy/Cô chưa có việc cần làm nào hôm nay!</p>
                <p className="text-[11px] text-slate-400 mt-0.5">Nhấn nút bên dưới để thêm công việc mới.</p>
                <button
                  onClick={handleOpenQuickAdd}
                  className="mt-3 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold inline-flex items-center gap-1 shadow-md shadow-indigo-500/20"
                >
                  <Plus className="w-3.5 h-3.5" /> Thêm Việc Mới
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {todayTasks.map((t) => {
                  const isDone = t.status === 'completed';
                  return (
                    <div
                      key={t.id}
                      className={`p-3 rounded-xl border transition flex items-center justify-between gap-3 ${
                        isDone 
                          ? 'bg-[#080c14]/40 border-slate-900 opacity-50' 
                          : 'bg-[#080c14]/80 hover:border-slate-700 border-slate-800/80 shadow-xs'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <button
                          onClick={() => handleToggleTask(t)}
                          className={`w-5 h-5 rounded-md border flex items-center justify-center transition shrink-0 ${
                            isDone 
                              ? 'bg-emerald-600 border-emerald-600 text-white' 
                              : 'border-slate-700 bg-slate-900/90 hover:border-indigo-500'
                          }`}
                        >
                          {isDone && <CheckCircle2 className="w-3.5 h-3.5" />}
                        </button>
                        <div className="min-w-0">
                          <span className={`text-xs font-semibold block truncate ${isDone ? 'line-through text-slate-500' : 'text-slate-200'}`}>
                            {t.title}
                          </span>
                          {t.description && (
                            <p className="text-[11px] text-slate-400 truncate">{t.description}</p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          t.priority === 'urgent' ? 'bg-rose-950/80 text-rose-300 border border-rose-800' :
                          t.priority === 'high' ? 'bg-amber-950/80 text-amber-300 border border-amber-800' :
                          t.priority === 'medium' ? 'bg-indigo-950/80 text-indigo-300 border border-indigo-800' : 'bg-slate-900 text-slate-400 border border-slate-800'
                        }`}>
                          {t.priority === 'urgent' ? 'Khẩn' : t.priority === 'high' ? 'Cao' : 'Bình thường'}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Active Support Plans Tracker */}
          <div className="bg-[#0e1320]/90 rounded-2xl border border-slate-800/80 p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-pink-600/20 text-pink-400 border border-pink-500/30 flex items-center justify-center">
                  <HeartHandshake className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Học Sinh Đang Có Kế Hoạch Đồng Hành & Hỗ Trợ</h3>
                  <p className="text-[11px] text-slate-400">Dữ liệu riêng tư sư phạm, không hiển thị trong chế độ trình chiếu</p>
                </div>
              </div>
              <button
                onClick={() => navigate('classroom')}
                className="text-xs font-semibold text-pink-400 hover:text-pink-300 flex items-center gap-1"
              >
                <span>Chi tiết</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {activeSupports.length === 0 ? (
              <div className="py-6 text-center text-slate-400 bg-[#080c14]/70 rounded-xl border border-dashed border-slate-800 text-xs">
                Hiện tại không có học sinh nào trong diện cần hỗ trợ đặc biệt.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeSupports.slice(0, 4).map((sp) => (
                  <div key={sp.id} className="p-3 bg-[#080c14]/80 rounded-xl border border-slate-800/80 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">{sp.studentName}</span>
                      <span className="text-[10px] text-indigo-300 bg-indigo-950/80 border border-indigo-800 font-semibold px-2 py-0.5 rounded-full">
                        Hạn: {sp.reviewDate}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 line-clamp-2">
                      <strong className="text-slate-400">Vướng mắc:</strong> {sp.issue}
                    </p>
                    <p className="text-[11px] text-indigo-300 line-clamp-1">
                      <strong className="text-slate-400">Hướng hỗ trợ:</strong> {sp.nextSupportMethod}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right 1 Column: Pedagogical Nuggets & Fast Links */}
        <div className="space-y-6">
          {/* Featured Teaching Idea */}
          <div className="bg-gradient-to-br from-amber-950/30 via-[#0e1320] to-[#080c14] rounded-2xl border border-amber-900/50 p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-amber-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-amber-300">Ý Tưởng Bài Dạy Hay</span>
              </div>
              <button
                onClick={() => navigate('journal')}
                className="text-[11px] font-semibold text-amber-400 hover:text-amber-300"
              >
                Kho ý tưởng →
              </button>
            </div>

            {featuredIdea ? (
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-white">{featuredIdea.title}</h4>
                <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed">
                  {featuredIdea.content}
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <span className="text-[10px] bg-amber-950/80 border border-amber-800 text-amber-300 font-semibold px-2 py-0.5 rounded-full">
                    {featuredIdea.durationMinutes} phút
                  </span>
                  <span className="text-[10px] bg-amber-950/80 border border-amber-800 text-amber-300 font-semibold px-2 py-0.5 rounded-full">
                    {featuredIdea.subject}
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400">Chưa có ý tưởng nào được lưu. Thầy/Cô hãy ghi nhanh một ý tưởng mới nhé!</p>
            )}
          </div>

          {/* Professional Case / Reflection */}
          <div className="bg-[#0e1320]/90 rounded-2xl border border-slate-800/80 p-5 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BookMarked className="w-5 h-5 text-indigo-400" />
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-300">Tình Huống Sư Phạm Đáng Nhớ</span>
              </div>
              <button
                onClick={() => navigate('journal')}
                className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300"
              >
                Xem tất cả →
              </button>
            </div>

            {featuredCase ? (
              <div className="space-y-2 text-xs">
                <h4 className="font-bold text-white text-xs sm:text-sm">{featuredCase.title}</h4>
                <p className="text-slate-300 line-clamp-2">
                  <strong className="text-slate-400">Cách xử lý:</strong> {featuredCase.teacherActions || featuredCase.happenedEvent}
                </p>
                <div className="p-2.5 bg-indigo-950/40 rounded-xl border border-indigo-800/60 text-indigo-200 text-[11px] font-medium leading-relaxed">
                  💡 <strong className="text-indigo-300">Bài học:</strong> {featuredCase.lessonLearned}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400">Lưu lại những tình huống sư phạm thực tế để làm vốn quý cho nhiều năm công tác.</p>
            )}
          </div>

          {/* Fast AI Tool Launcher */}
          <div className="bg-gradient-to-br from-purple-950/30 via-[#0e1320] to-[#080c14] rounded-2xl border border-purple-900/50 p-5 space-y-3 shadow-xl">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5 text-purple-400" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-purple-300">Trợ Lý AI Giáo Viên</h4>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Tạo prompt soạn bài, ma trận đề, phiếu học tập và mẫu nhận xét tích cực trong 30 giây (có khử danh tính an toàn).
            </p>
            <button
              onClick={() => navigate('ai_assistant')}
              className="w-full py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold text-xs shadow-lg shadow-purple-600/20 transition flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" />
              <span>Mở Trợ Lý AI</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

