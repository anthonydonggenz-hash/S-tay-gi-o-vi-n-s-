import React, { useState } from 'react';
import { 
  X, 
  Lightbulb, 
  CheckSquare, 
  MessageSquare, 
  Bot, 
  UserCheck, 
  Plus
} from 'lucide-react';
import { 
  ClassRoom, 
  Student, 
  TeachingIdea, 
  TaskItem, 
  ProfessionalCase, 
  PromptLibraryItem,
  ObservationRecord 
} from '../types';
import { putItem, STORES, logAudit } from '../services/db';

interface QuickAddModalProps {
  isOpen: boolean;
  onClose: () => void;
  classes: ClassRoom[];
  students: Student[];
  onDataSaved?: () => void;
  onSuccess?: () => void;
}

type QuickType = 'task' | 'idea' | 'case' | 'prompt' | 'observation';

export const QuickAddModal: React.FC<QuickAddModalProps> = ({
  isOpen,
  onClose,
  classes = [],
  students = [],
  onDataSaved,
  onSuccess,
}) => {
  const [selectedType, setSelectedType] = useState<QuickType>('task');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id || '');
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || '');
  const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium');
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const classStudents = (students || []).filter((s) => !selectedClassId || s.classId === selectedClassId);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    setIsSaving(true);
    try {
      const now = new Date().toISOString();

      if (selectedType === 'task') {
        const task: TaskItem = {
          id: `task-${Date.now()}`,
          title: title.trim(),
          description: content.trim(),
          dueDate,
          priority,
          status: 'todo',
          category: 'khac',
          classId: selectedClassId || undefined,
          createdAt: now,
        };
        await putItem(STORES.TASKS, task);
        await logAudit('Thêm việc cần làm', 'Task', task.id, task.title);
      } else if (selectedType === 'idea') {
        const idea: TeachingIdea = {
          id: `idea-${Date.now()}`,
          title: title.trim(),
          subject: 'Bộ môn',
          gradeLevel: 'Chung',
          topic: 'Ý tưởng nhanh',
          content: content.trim(),
          organizationMethod: 'Ghi chép nhanh',
          durationMinutes: 15,
          materialsNeeded: '',
          tags: ['ý tưởng mới'],
          isFavorite: false,
          createdAt: now,
          updatedAt: now,
        };
        await putItem(STORES.TEACHING_IDEAS, idea);
        await logAudit('Thêm ý tưởng bài dạy', 'TeachingIdea', idea.id, idea.title);
      } else if (selectedType === 'case') {
        const pCase: ProfessionalCase = {
          id: `case-${Date.now()}`,
          title: title.trim(),
          date: dueDate,
          context: 'Ghi chú tình huống nhanh',
          happenedEvent: content.trim(),
          involvedParties: 'Giáo viên, Học sinh',
          teacherActions: '',
          outcome: '',
          lessonLearned: '',
          futureSolution: '',
          privacyLevel: 'private',
          createdAt: now,
        };
        await putItem(STORES.PROFESSIONAL_CASES, pCase);
        await logAudit('Thêm tình huống sư phạm', 'ProfessionalCase', pCase.id, pCase.title);
      } else if (selectedType === 'prompt') {
        const promptItem: PromptLibraryItem = {
          id: `prompt-${Date.now()}`,
          title: title.trim(),
          category: 'khac',
          promptContent: content.trim(),
          placeholders: [],
          recommendedModel: 'Gemini 2.5 Flash',
          notesAndPrivacy: 'Prompt ghi nhanh.',
          isVerified: false,
          version: 1,
          isFavorite: false,
          createdAt: now,
          updatedAt: now,
        };
        await putItem(STORES.PROMPT_LIBRARY, promptItem);
        await logAudit('Lưu Prompt AI', 'PromptLibrary', promptItem.id, promptItem.title);
      } else if (selectedType === 'observation') {
        const obs: ObservationRecord = {
          id: `obs-${Date.now()}`,
          studentId: selectedStudentId || (classStudents[0]?.id || 'unknown'),
          classId: selectedClassId,
          date: dueDate,
          criteria: title.trim(),
          level: 'progressing',
          evidence: content.trim(),
          comments: content.trim(),
          isPrivate: true,
          createdAt: now,
        };
        await putItem(STORES.OBSERVATIONS, obs);
        await logAudit('Ghi nhận tiến bộ', 'Observation', obs.id, `Học sinh: ${obs.studentId}`);
      }

      // Reset form & Notify
      setTitle('');
      setContent('');
      if (onSuccess) onSuccess();
      if (onDataSaved) onDataSaved();
      onClose();
    } catch (err) {
      console.error('Error saving quick add:', err);
    } finally {
      setIsSaving(false);
    }
  };

  const types = [
    { id: 'task' as QuickType, label: 'Việc Cần Làm', icon: CheckSquare, color: 'text-indigo-400' },
    { id: 'idea' as QuickType, label: 'Ý Tưởng', icon: Lightbulb, color: 'text-amber-400' },
    { id: 'observation' as QuickType, label: 'Ghi Nhận HS', icon: UserCheck, color: 'text-emerald-400' },
    { id: 'case' as QuickType, label: 'Tình Huống', icon: MessageSquare, color: 'text-blue-400' },
    { id: 'prompt' as QuickType, label: 'Prompt AI', icon: Bot, color: 'text-purple-400' },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-[#0d0d12] rounded-2xl shadow-2xl max-w-lg w-full border border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150 text-slate-200">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 animate-ping" />
            <h3 className="text-sm font-bold text-white tracking-tight">+ Ghi Nhanh Trong 3 Bước</h3>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSave} className="p-5 space-y-4">
          {/* Step 1: Select Type */}
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1.5">1. Chọn loại ghi nhận:</label>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
              {types.map((t) => {
                const Icon = t.icon;
                const isSelected = selectedType === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedType(t.id)}
                    className={`p-2.5 rounded-xl border text-center transition flex flex-col items-center gap-1.5 ${
                      isSelected
                        ? 'border-indigo-500 bg-indigo-500/15 text-white font-semibold shadow-xs'
                        : 'border-slate-800/80 hover:bg-slate-900/60 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Icon className={`w-4 h-4 ${t.color}`} />
                    <span className="text-[11px] leading-tight line-clamp-1">{t.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Context Selection (if applicable) */}
          {selectedType === 'observation' && (
            <div className="grid grid-cols-2 gap-2 bg-slate-950 p-3 rounded-xl border border-slate-800">
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Lớp:</label>
                <select
                  value={selectedClassId}
                  onChange={(e) => setSelectedClassId(e.target.value)}
                  className="w-full text-xs px-2.5 py-1.5 border border-slate-800 rounded-lg bg-slate-900 text-slate-200 outline-hidden"
                >
                  {classes.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-400 mb-1">Học sinh:</label>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="w-full text-xs px-2.5 py-1.5 border border-slate-800 rounded-lg bg-slate-900 text-slate-200 outline-hidden"
                >
                  {classStudents.map((s) => (
                    <option key={s.id} value={s.id}>{s.name} ({s.code})</option>
                  ))}
                </select>
              </div>
            </div>
          )}

          {/* Step 3: Fields */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                {selectedType === 'task' ? 'Nội dung công việc *' : selectedType === 'observation' ? 'Tiêu chí / Năng lực ghi nhận *' : 'Tiêu đề *'}
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={
                  selectedType === 'task' 
                    ? 'Ví dụ: Chuẩn bị phiếu học tập bài 14' 
                    : selectedType === 'idea'
                    ? 'Ví dụ: Trò chơi tiếp sức ghép thẻ từ vựng'
                    : selectedType === 'observation'
                    ? 'Ví dụ: Tự giác hỗ trợ bạn trong giờ thực hành'
                    : 'Nhập tiêu đề tóm tắt...'
                }
                className="w-full px-3.5 py-2 text-xs sm:text-sm bg-slate-950 border border-slate-800 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 text-white placeholder-slate-600 outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                {selectedType === 'prompt' ? 'Nội dung Prompt chi tiết *' : 'Chi tiết / Ghi chú bổ sung'}
              </label>
              <textarea
                rows={3}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Ghi chú tóm tắt, minh chứng hoặc cách tổ chức..."
                className="w-full px-3.5 py-2 text-xs sm:text-sm bg-slate-950 border border-slate-800 rounded-xl focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 text-white placeholder-slate-600 outline-hidden resize-none"
              />
            </div>

            {selectedType === 'task' && (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Hạn hoàn thành:</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full text-xs px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">Mức ưu tiên:</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value as any)}
                    className="w-full text-xs px-2.5 py-1.5 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 outline-hidden"
                  >
                    <option value="low">Thấp</option>
                    <option value="medium">Trung bình</option>
                    <option value="high">Cao</option>
                    <option value="urgent">Khẩn cấp</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="pt-2 border-t border-slate-800 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-1.5 text-xs font-semibold text-slate-400 hover:text-slate-200 hover:bg-slate-900 rounded-xl border border-slate-800 transition"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSaving || !title.trim()}
              className="px-4 py-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 rounded-xl border border-indigo-500/50 shadow-lg shadow-indigo-500/20 transition disabled:opacity-50 flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isSaving ? 'Đang lưu...' : 'Lưu Ghi Nhận'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

