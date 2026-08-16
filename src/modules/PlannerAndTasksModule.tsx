import React, { useState } from 'react';
import { 
  Calendar, 
  CheckSquare, 
  BookOpen, 
  FileSpreadsheet, 
  Plus, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Trash2, 
  HeartHandshake, 
  Layers, 
  FileText 
} from 'lucide-react';
import { 
  TaskItem, 
  LessonPlanItem, 
  AssessmentItem, 
  ClassRoom, 
  TeacherRole 
} from '../types';
import { putItem, deleteItemById, STORES, logAudit } from '../services/db';

interface PlannerAndTasksModuleProps {
  roles: TeacherRole[];
  classes: ClassRoom[];
  tasks: TaskItem[];
  lessonPlans: LessonPlanItem[];
  assessments: AssessmentItem[];
  onDataRefresh: () => void;
}

export const PlannerAndTasksModule: React.FC<PlannerAndTasksModuleProps> = ({
  roles = [],
  classes = [],
  tasks = [],
  lessonPlans = [],
  assessments = [],
  onDataRefresh = () => {},
}) => {
  const [activeTab, setActiveTab] = useState<'tasks' | 'lesson_plans' | 'homeroom' | 'assessments'>('tasks');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  // Modals
  const [isAddTaskModalOpen, setIsAddTaskModalOpen] = useState(false);
  const [isAddPlanModalOpen, setIsAddPlanModalOpen] = useState(false);

  // Form Task
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskDate, setTaskDate] = useState(new Date().toISOString().split('T')[0]);
  const [taskPriority, setTaskPriority] = useState<any>('medium');
  const [taskCategory, setTaskCategory] = useState<any>('soan_bai');

  // Form Lesson Plan
  const [planTitle, setPlanTitle] = useState('');
  const [planSubject, setPlanSubject] = useState('Toán học');
  const [planGrade, setPlanGrade] = useState('7');
  const [planWeek, setPlanWeek] = useState(12);
  const [planObjectives, setPlanObjectives] = useState('');
  const [planActivities, setPlanActivities] = useState('');

  const isHomeroomTeacher = roles.includes('chu_nhiem');

  const filteredTasks = tasks.filter(t => {
    if (filterStatus === 'completed') return t.status === 'completed';
    if (filterStatus === 'pending') return t.status !== 'completed';
    return true;
  });

  const handleToggleTask = async (task: TaskItem) => {
    const newStatus = task.status === 'completed' ? 'todo' : 'completed';
    const updated: TaskItem = {
      ...task,
      status: newStatus,
      completedAt: newStatus === 'completed' ? new Date().toISOString() : undefined,
    };
    await putItem(STORES.TASKS, updated);
    await logAudit('Đổi trạng thái việc', 'Task', task.id, `Chuyển: ${newStatus}`);
    onDataRefresh();
  };

  const handleDeleteTask = async (id: string) => {
    if (window.confirm('Xóa công việc này?')) {
      await deleteItemById(STORES.TASKS, id);
      onDataRefresh();
    }
  };

  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;

    const newTask: TaskItem = {
      id: `task-${Date.now()}`,
      title: taskTitle.trim(),
      description: taskDesc.trim(),
      dueDate: taskDate,
      priority: taskPriority,
      status: 'todo',
      category: taskCategory,
      createdAt: new Date().toISOString(),
    };

    await putItem(STORES.TASKS, newTask);
    await logAudit('Thêm công việc', 'Task', newTask.id, newTask.title);
    setIsAddTaskModalOpen(false);
    setTaskTitle('');
    setTaskDesc('');
    onDataRefresh();
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!planTitle.trim()) return;

    const newPlan: LessonPlanItem = {
      id: `plan-${Date.now()}`,
      title: planTitle.trim(),
      subject: planSubject.trim(),
      grade: planGrade.trim(),
      weekNumber: Number(planWeek) || 1,
      durationPeriods: 2,
      objectives: planObjectives.trim(),
      activitiesPlan: planActivities.trim(),
      materialsAndTools: '',
      isTaught: false,
      version: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await putItem(STORES.LESSON_PLANS, newPlan);
    await logAudit('Lưu kế hoạch bài dạy', 'LessonPlan', newPlan.id, newPlan.title);
    setIsAddPlanModalOpen(false);
    onDataRefresh();
  };

  return (
    <div className="space-y-6 pb-12 text-slate-200">
      {/* Banner */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-[#0d0d12] rounded-3xl p-6 text-white border border-slate-800 shadow-2xl space-y-2 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-indigo-400">
            <Calendar className="w-4 h-4 text-indigo-400" />
            <span>Kế Hoạch & Trợ Lý Công Việc Giáo Viên</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black mt-1 text-white">Quản Lý Việc Hôm Nay, Kế Hoạch Bài Dạy & Hồ Sơ Chủ Nhiệm</h2>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2 overflow-x-auto no-scrollbar gap-2">
        <div className="flex items-center gap-1.5">
          {[
            { id: 'tasks', label: `Việc Cần Làm (${tasks.length})`, icon: CheckSquare },
            { id: 'lesson_plans', label: `Kế Hoạch Bài Dạy (${lessonPlans.length})`, icon: BookOpen },
            ...(isHomeroomTeacher ? [{ id: 'homeroom', label: 'Sổ Chủ Nhiệm Số 📋', icon: HeartHandshake }] : []),
            { id: 'assessments', label: `Kiểm Tra & Rubric (${assessments.length})`, icon: FileSpreadsheet },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition flex items-center gap-1.5 whitespace-nowrap ${
                  isActive
                    ? 'bg-slate-900 text-white border border-slate-800 shadow-xs'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
                }`}
              >
                <Icon className="w-3.5 h-3.5 text-indigo-400" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {activeTab === 'tasks' && (
          <button
            onClick={() => setIsAddTaskModalOpen(true)}
            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shrink-0 transition flex items-center gap-1 shadow-md shadow-indigo-500/20"
          >
            <Plus className="w-3.5 h-3.5" /> + Thêm Việc
          </button>
        )}
        {activeTab === 'lesson_plans' && (
          <button
            onClick={() => setIsAddPlanModalOpen(true)}
            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shrink-0 transition flex items-center gap-1 shadow-md shadow-indigo-500/20"
          >
            <Plus className="w-3.5 h-3.5" /> + Thêm Kế Hoạch Bài Dạy
          </button>
        )}
      </div>

      {/* ============================================================ */}
      {/* TAB 1: TASKS & CHECKLIST */}
      {/* ============================================================ */}
      {activeTab === 'tasks' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-slate-400">Lọc:</span>
            {['all', 'pending', 'completed'].map((f) => (
              <button
                key={f}
                onClick={() => setFilterStatus(f)}
                className={`px-3 py-1 rounded-xl font-bold transition ${
                  filterStatus === f ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/20' : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {f === 'all' ? 'Tất cả' : f === 'pending' ? 'Chưa xong' : 'Đã hoàn thành'}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            {filteredTasks.map((t) => {
              const isDone = t.status === 'completed';
              return (
                <div
                  key={t.id}
                  className={`p-3.5 rounded-2xl border transition flex items-center justify-between gap-3 ${
                    isDone ? 'bg-slate-950/40 border-slate-900 opacity-50' : 'bg-[#0d0d12] border-slate-800 shadow-xl'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      onClick={() => handleToggleTask(t)}
                      className={`w-5 h-5 rounded-md border flex items-center justify-center transition shrink-0 ${
                        isDone ? 'bg-emerald-600 border-emerald-600 text-white' : 'border-slate-700 bg-slate-950 hover:border-indigo-500'
                      }`}
                    >
                      {isDone && <CheckCircle2 className="w-3.5 h-3.5" />}
                    </button>
                    <div className="min-w-0">
                      <span className={`text-xs font-bold block ${isDone ? 'line-through text-slate-500' : 'text-white'}`}>
                        {t.title}
                      </span>
                      {t.description && <p className="text-[11px] text-slate-400 truncate">{t.description}</p>}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 shrink-0 text-xs">
                    <span className="text-[11px] text-slate-400 font-medium">{t.dueDate}</span>
                    <button
                      onClick={() => handleDeleteTask(t.id)}
                      className="p-1 text-slate-500 hover:text-rose-400 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 2: LESSON PLANS */}
      {/* ============================================================ */}
      {activeTab === 'lesson_plans' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {lessonPlans.map((lp) => (
              <div key={lp.id} className="bg-[#0d0d12] rounded-2xl border border-slate-800 p-5 shadow-xl space-y-2.5">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] bg-indigo-950/80 border border-indigo-800 text-indigo-300 font-bold px-2 py-0.5 rounded-full">
                      Tuần {lp.weekNumber} • {lp.subject} {lp.grade}
                    </span>
                    <h4 className="font-bold text-white text-sm mt-1">{lp.title}</h4>
                  </div>
                </div>

                <div className="p-3 bg-slate-950/80 border border-slate-800/80 rounded-xl text-xs space-y-1">
                  <strong className="text-slate-300">Mục tiêu:</strong>
                  <p className="text-slate-400">{lp.objectives}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* TAB 3: HOMEROOM (GVCN) */}
      {/* ============================================================ */}
      {activeTab === 'homeroom' && (
        <div className="bg-[#0d0d12] rounded-2xl border border-slate-800 p-6 shadow-xl space-y-4 text-xs">
          <div className="p-4 bg-amber-950/40 rounded-xl border border-amber-800/60 text-amber-200 leading-relaxed">
            <h4 className="font-bold text-sm mb-1 text-amber-300">Sổ Chủ Nhiệm Số Tối Giản</h4>
            <p className="text-slate-300">
              Hỗ trợ theo dõi nề nếp sinh hoạt lớp, cơ cấu ban cán sự, chuyên cần và các trường hợp cần phối hợp với phụ huynh.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800">
              <span className="font-bold text-white block mb-1">Kế hoạch sinh hoạt tuần 12</span>
              <p className="text-slate-400 text-[11px]">Tập trung chủ đề: "Tình bạn diệu kỳ & Văn hóa ứng xử trên mạng xã hội".</p>
            </div>
            <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800">
              <span className="font-bold text-white block mb-1">Liên hệ phụ huynh</span>
              <p className="text-slate-400 text-[11px]">Đã gửi thư khen tuần cho 5 em học sinh có tiến bộ vượt trội.</p>
            </div>
            <div className="p-4 bg-slate-950/80 rounded-xl border border-slate-800">
              <span className="font-bold text-white block mb-1">Nề nếp & Phong trào</span>
              <p className="text-slate-400 text-[11px]">Xếp thứ 2 toàn trường về phong trào thi đua hoa điểm tốt.</p>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: ADD TASK */}
      {/* ============================================================ */}
      {isAddTaskModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d0d12] rounded-2xl shadow-2xl max-w-md w-full border border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-indigo-950/50 to-[#0d0d12]">
              <h3 className="font-bold text-sm text-indigo-300">+ Thêm Công Việc Mới</h3>
              <button onClick={() => setIsAddTaskModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <form onSubmit={handleSaveTask} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Tên công việc *</label>
                <input
                  type="text"
                  required
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="Ví dụ: Chấm bài kiểm tra giữa kỳ 7A1"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-sm text-slate-200 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Chi tiết</label>
                <textarea
                  rows={2}
                  value={taskDesc}
                  onChange={(e) => setTaskDesc(e.target.value)}
                  placeholder="Ghi chú thêm..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-slate-200 focus:border-indigo-500 placeholder:text-slate-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Hạn hoàn thành</label>
                  <input
                    type="date"
                    value={taskDate}
                    onChange={(e) => setTaskDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-slate-200 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Mức ưu tiên</label>
                  <select
                    value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-slate-200 focus:border-indigo-500"
                  >
                    <option value="low">Thấp</option>
                    <option value="medium">Trung bình</option>
                    <option value="high">Cao</option>
                    <option value="urgent">Khẩn cấp</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
                <button type="button" onClick={() => setIsAddTaskModalOpen(false)} className="px-4 py-2 font-semibold text-slate-400 hover:text-white rounded-xl">Hủy</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-md shadow-indigo-500/20">Lưu Việc</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: ADD LESSON PLAN */}
      {/* ============================================================ */}
      {isAddPlanModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d0d12] rounded-2xl shadow-2xl max-w-md w-full border border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-indigo-950/50 to-[#0d0d12]">
              <h3 className="font-bold text-sm text-indigo-300">+ Thêm Kế Hoạch Bài Dạy Mới</h3>
              <button onClick={() => setIsAddPlanModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <form onSubmit={handleSavePlan} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Tên bài dạy / Chủ đề *</label>
                <input
                  type="text"
                  required
                  value={planTitle}
                  onChange={(e) => setPlanTitle(e.target.value)}
                  placeholder="Ví dụ: Hình lăng trụ đứng tam giác"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-sm text-slate-200 focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Môn học</label>
                  <input
                    type="text"
                    value={planSubject}
                    onChange={(e) => setPlanSubject(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-slate-200 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Khối / Lớp</label>
                  <input
                    type="text"
                    value={planGrade}
                    onChange={(e) => setPlanGrade(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-slate-200 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Tuần</label>
                  <input
                    type="number"
                    value={planWeek}
                    onChange={(e) => setPlanWeek(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-slate-200 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Mục tiêu bài dạy (YCCĐ)</label>
                <textarea
                  rows={2}
                  value={planObjectives}
                  onChange={(e) => setPlanObjectives(e.target.value)}
                  placeholder="Kiến thức, năng lực và phẩm chất cần đạt..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-slate-200 focus:border-indigo-500 placeholder:text-slate-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Tiến trình hoạt động cốt lõi</label>
                <textarea
                  rows={3}
                  value={planActivities}
                  onChange={(e) => setPlanActivities(e.target.value)}
                  placeholder="Khởi động, Khám phá, Luyện tập, Vận dụng..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-slate-200 focus:border-indigo-500 placeholder:text-slate-600"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
                <button type="button" onClick={() => setIsAddPlanModalOpen(false)} className="px-4 py-2 font-semibold text-slate-400 hover:text-white rounded-xl">Hủy</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-md shadow-indigo-500/20">Lưu Kế Hoạch</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
