import React, { useState } from 'react';
import { 
  BookMarked, 
  Lightbulb, 
  Bot, 
  MessageSquare, 
  HelpCircle, 
  ShieldAlert, 
  Sparkles, 
  Plus, 
  Copy, 
  Check, 
  Star, 
  Search, 
  Trash2, 
  Edit3, 
  ArrowRight,
  Filter,
  CheckCircle2
} from 'lucide-react';
import { 
  TeachingIdea, 
  PromptLibraryItem, 
  FeedbackTemplate, 
  ProfessionalCase, 
  HomeroomExperience, 
  TeacherMistakeRecord, 
  ReflectionRecord, 
  EducationLevel 
} from '../types';
import { putItem, deleteItemById, STORES, logAudit } from '../services/db';

interface ProfessionalJournalModuleProps {
  educationLevel: EducationLevel;
  ideas: TeachingIdea[];
  prompts: PromptLibraryItem[];
  feedbacks: FeedbackTemplate[];
  cases: ProfessionalCase[];
  experiences: HomeroomExperience[];
  mistakes: TeacherMistakeRecord[];
  reflections: ReflectionRecord[];
  onDataRefresh: () => void;
  selectedEntityIdFromSearch?: string;
}

export const ProfessionalJournalModule: React.FC<ProfessionalJournalModuleProps> = ({
  educationLevel,
  ideas = [],
  prompts = [],
  feedbacks = [],
  cases = [],
  experiences = [],
  mistakes = [],
  reflections = [],
  onDataRefresh = () => {},
  selectedEntityIdFromSearch,
}) => {
  const [activeSection, setActiveSection] = useState<'ideas' | 'prompts' | 'feedbacks' | 'cases' | 'homeroom' | 'mistakes' | 'reflections'>('ideas');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Creation Modals
  const [isAddIdeaModalOpen, setIsAddIdeaModalOpen] = useState(false);
  const [isAddPromptModalOpen, setIsAddPromptModalOpen] = useState(false);
  const [isAddFeedbackModalOpen, setIsAddFeedbackModalOpen] = useState(false);
  const [isAddCaseModalOpen, setIsAddCaseModalOpen] = useState(false);
  const [isAddMistakeModalOpen, setIsAddMistakeModalOpen] = useState(false);
  const [isAddReflectionModalOpen, setIsAddReflectionModalOpen] = useState(false);

  // Form inputs for Idea
  const [ideaTitle, setIdeaTitle] = useState('');
  const [ideaSubject, setIdeaSubject] = useState('Toán học');
  const [ideaGrade, setIdeaGrade] = useState('Chung');
  const [ideaContent, setIdeaContent] = useState('');
  const [ideaOrg, setIdeaOrg] = useState('');
  const [ideaDuration, setIdeaDuration] = useState(15);
  const [ideaMaterials, setIdeaMaterials] = useState('');
  const [ideaResults, setIdeaResults] = useState('');
  const [ideaImprovements, setIdeaImprovements] = useState('');
  const [ideaTags, setIdeaTags] = useState('dạy học tích cực');

  // Form inputs for Prompt
  const [promptTitle, setPromptTitle] = useState('');
  const [promptCategory, setPromptCategory] = useState<any>('giao_an');
  const [promptContent, setPromptContent] = useState('');
  const [promptPlaceholders, setPromptPlaceholders] = useState('[MÔN HỌC], [LỚP], [BÀI HỌC]');
  const [promptNotes, setPromptNotes] = useState('Không đưa thông tin cá nhân học sinh.');

  // Form inputs for Case
  const [caseTitle, setCaseTitle] = useState('');
  const [caseContext, setCaseContext] = useState('');
  const [caseEvent, setCaseEvent] = useState('');
  const [caseActions, setCaseActions] = useState('');
  const [caseOutcome, setCaseOutcome] = useState('');
  const [caseLessons, setCaseLessons] = useState('');

  // Form inputs for Reflection
  const [refType, setRefType] = useState<any>('end_of_week');
  const [refWorkedWell, setRefWorkedWell] = useState('');
  const [refNeedsImprovement, setRefNeedsImprovement] = useState('');
  const [refStudentReactions, setRefStudentReactions] = useState('');

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSaveIdea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ideaTitle.trim()) return;

    const newIdea: TeachingIdea = {
      id: `idea-${Date.now()}`,
      title: ideaTitle.trim(),
      subject: ideaSubject.trim(),
      gradeLevel: ideaGrade.trim(),
      topic: 'Chuyên đề',
      content: ideaContent.trim(),
      organizationMethod: ideaOrg.trim(),
      durationMinutes: Number(ideaDuration) || 15,
      materialsNeeded: ideaMaterials.trim(),
      results: ideaResults.trim(),
      improvementsNeeded: ideaImprovements.trim(),
      tags: ideaTags.split(',').map((t) => t.trim()).filter(Boolean),
      isFavorite: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await putItem(STORES.TEACHING_IDEAS, newIdea);
    await logAudit('Thêm ý tưởng bài dạy', 'TeachingIdea', newIdea.id, newIdea.title);
    setIsAddIdeaModalOpen(false);
    onDataRefresh();
  };

  const handleSavePrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!promptTitle.trim() || !promptContent.trim()) return;

    const newPrompt: PromptLibraryItem = {
      id: `prompt-${Date.now()}`,
      title: promptTitle.trim(),
      category: promptCategory,
      promptContent: promptContent.trim(),
      placeholders: promptPlaceholders.split(',').map(p => p.trim()).filter(Boolean),
      recommendedModel: 'Gemini 2.5 Flash',
      notesAndPrivacy: promptNotes.trim(),
      isVerified: true,
      version: 1,
      isFavorite: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await putItem(STORES.PROMPT_LIBRARY, newPrompt);
    await logAudit('Thêm Prompt AI', 'PromptLibrary', newPrompt.id, newPrompt.title);
    setIsAddPromptModalOpen(false);
    onDataRefresh();
  };

  const handleSaveCase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!caseTitle.trim()) return;

    const newCase: ProfessionalCase = {
      id: `case-${Date.now()}`,
      title: caseTitle.trim(),
      date: new Date().toISOString().split('T')[0],
      context: caseContext.trim(),
      happenedEvent: caseEvent.trim(),
      involvedParties: 'Giáo viên, Học sinh',
      teacherActions: caseActions.trim(),
      outcome: caseOutcome.trim(),
      lessonLearned: caseLessons.trim(),
      futureSolution: '',
      privacyLevel: 'private',
      createdAt: new Date().toISOString(),
    };

    await putItem(STORES.PROFESSIONAL_CASES, newCase);
    await logAudit('Lưu tình huống sư phạm', 'ProfessionalCase', newCase.id, newCase.title);
    setIsAddCaseModalOpen(false);
    onDataRefresh();
  };

  const handleSaveReflection = async (e: React.FormEvent) => {
    e.preventDefault();

    const newRef: ReflectionRecord = {
      id: `ref-${Date.now()}`,
      type: refType,
      date: new Date().toISOString().split('T')[0],
      schoolYear: '2025 - 2026',
      whatWorkedWell: refWorkedWell.trim(),
      whatNeedsImprovement: refNeedsImprovement.trim(),
      studentReactions: refStudentReactions.trim(),
      createdAt: new Date().toISOString(),
    };

    await putItem(STORES.REFLECTION_RECORDS, newRef);
    await logAudit('Lưu nhật ký phản tư', 'Reflection', newRef.id, `Loại: ${refType}`);
    setIsAddReflectionModalOpen(false);
    onDataRefresh();
  };

  return (
    <div className="space-y-6 pb-12 text-slate-200">
      {/* Module Banner */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-[#0d0d12] rounded-3xl p-6 sm:p-7 text-white border border-slate-800 shadow-2xl space-y-2 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-indigo-400">
            <BookMarked className="w-4 h-4 text-indigo-400" />
            <span>Sổ Tay Nghề Nghiệp Cá Nhân (Tài Sản Riêng Của Giáo Viên)</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black mt-1 text-white">Kho Báu Kinh Nghiệm & Ý Tưởng Sư Phạm Dùng Nhiều Năm</h2>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed mt-1">
            Tách biệt hoàn toàn với hồ sơ hành chính bắt buộc. Nơi Thầy/Cô lưu lại những ý tưởng dạy học hay, kho prompt AI thực chiến, kinh nghiệm xử lý tình huống và bài học phản tư quý giá qua từng năm học.
          </p>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2 overflow-x-auto no-scrollbar gap-2">
        <div className="flex items-center gap-1.5">
          {[
            { id: 'ideas', label: `Ý Tưởng Bài Dạy (${ideas.length})`, icon: Lightbulb },
            { id: 'prompts', label: `Kho Prompt AI (${prompts.length})`, icon: Bot },
            { id: 'feedbacks', label: `Mẫu Nhận Xét (${feedbacks.length})`, icon: MessageSquare },
            { id: 'cases', label: `Tình Huống Sư Phạm (${cases.length})`, icon: Sparkles },
            { id: 'reflections', label: `Nhật Ký Phản Tư (${reflections.length})`, icon: BookMarked },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSection(tab.id as any)}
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

        {/* Top Action Button */}
        {activeSection === 'ideas' && (
          <button
            onClick={() => setIsAddIdeaModalOpen(true)}
            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shrink-0 transition flex items-center gap-1 shadow-md shadow-indigo-500/20"
          >
            <Plus className="w-3.5 h-3.5" /> + Thêm Ý Tưởng
          </button>
        )}
        {activeSection === 'prompts' && (
          <button
            onClick={() => setIsAddPromptModalOpen(true)}
            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shrink-0 transition flex items-center gap-1 shadow-md shadow-indigo-500/20"
          >
            <Plus className="w-3.5 h-3.5" /> + Lưu Prompt Mới
          </button>
        )}
        {activeSection === 'cases' && (
          <button
            onClick={() => setIsAddCaseModalOpen(true)}
            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shrink-0 transition flex items-center gap-1 shadow-md shadow-indigo-500/20"
          >
            <Plus className="w-3.5 h-3.5" /> + Ghi Tình Huống
          </button>
        )}
        {activeSection === 'reflections' && (
          <button
            onClick={() => setIsAddReflectionModalOpen(true)}
            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shrink-0 transition flex items-center gap-1 shadow-md shadow-indigo-500/20"
          >
            <Plus className="w-3.5 h-3.5" /> + Viết Phản Tư
          </button>
        )}
      </div>

      {/* ============================================================ */}
      {/* SECTION 1: TEACHING IDEAS */}
      {/* ============================================================ */}
      {activeSection === 'ideas' && (
        <div className="space-y-4">
          {ideas.length === 0 ? (
            <div className="py-16 text-center text-slate-500 bg-[#0d0d12] rounded-2xl border border-dashed border-slate-800">
              <Lightbulb className="w-12 h-12 mx-auto text-slate-600 mb-2 stroke-1" />
              <p className="text-sm font-bold text-slate-300">Chưa có ý tưởng bài dạy nào được lưu</p>
              <p className="text-xs text-slate-500 mt-1">Lưu lại các trò chơi, kỹ thuật dạy học tích cực hoặc đồ dùng sáng tạo.</p>
              <button
                onClick={() => setIsAddIdeaModalOpen(true)}
                className="mt-3 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-md shadow-indigo-500/20"
              >
                + Thêm Ý Tưởng Đầu Tiên
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {ideas.map((idea) => (
                <div key={idea.id} className="bg-[#0d0d12] rounded-2xl border border-slate-800 p-5 shadow-xl hover:border-indigo-500/60 transition space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-white text-sm">{idea.title}</h4>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5">
                        <span>{idea.subject}</span>
                        <span>•</span>
                        <span>{idea.durationMinutes} phút</span>
                      </div>
                    </div>
                    <span className="text-[10px] bg-amber-950/80 border border-amber-800 text-amber-300 font-bold px-2 py-0.5 rounded-full">
                      Ý tưởng
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">{idea.content}</p>

                  {idea.organizationMethod && (
                    <div className="p-2.5 bg-slate-950/80 rounded-xl border border-slate-800 text-xs">
                      <strong className="text-slate-300">Cách tổ chức:</strong> <span className="text-slate-400">{idea.organizationMethod}</span>
                    </div>
                  )}

                  {idea.results && (
                    <div className="p-2.5 bg-emerald-950/40 rounded-xl border border-emerald-800/60 text-xs text-emerald-300">
                      <strong>Kết quả đạt được:</strong> {idea.results}
                    </div>
                  )}

                  {idea.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-1">
                      {idea.tags.map((t) => (
                        <span key={t} className="text-[10px] px-2 py-0.5 bg-slate-950 border border-slate-800 text-slate-400 rounded-md">
                          #{t}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* SECTION 2: PROMPT LIBRARY */}
      {/* ============================================================ */}
      {activeSection === 'prompts' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {prompts.map((p) => (
              <div key={p.id} className="bg-[#0d0d12] rounded-2xl border border-slate-800 p-5 shadow-xl hover:border-indigo-500/60 transition space-y-3 flex flex-col justify-between">
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-bold text-white text-sm leading-snug">{p.title}</h4>
                    <span className="text-[10px] bg-indigo-950/80 border border-indigo-800 text-indigo-300 font-bold px-2 py-0.5 rounded-full shrink-0">
                      {p.category}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-950 text-indigo-300 border border-slate-800 rounded-xl font-mono text-[11px] leading-relaxed max-h-48 overflow-y-auto whitespace-pre-wrap select-all">
                    {p.promptContent}
                  </div>

                  {p.placeholders.length > 0 && (
                    <div className="text-[11px] text-slate-400">
                      <strong className="text-slate-300">Biến cần thay:</strong> {p.placeholders.join(', ')}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">Tối ưu cho: {p.recommendedModel}</span>
                  <button
                    onClick={() => copyToClipboard(p.promptContent, p.id)}
                    className="px-3 py-1.5 bg-indigo-950/80 hover:bg-indigo-900/80 border border-indigo-800/80 text-indigo-300 font-bold text-xs rounded-xl transition flex items-center gap-1.5"
                  >
                    {copiedId === p.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === p.id ? 'Đã sao chép!' : 'Sao chép Prompt'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* SECTION 3: FEEDBACK TEMPLATES */}
      {/* ============================================================ */}
      {activeSection === 'feedbacks' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {feedbacks.map((fb) => (
              <div key={fb.id} className="bg-[#0d0d12] rounded-2xl border border-slate-800 p-5 shadow-xl hover:border-indigo-500/60 transition space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-white text-sm">{fb.title}</h4>
                    <span className="text-[10px] bg-indigo-950/80 border border-indigo-800 text-indigo-300 font-bold px-2 py-0.5 rounded-full">
                      {fb.category}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-200 leading-relaxed font-medium">
                    "{fb.templateText}"
                  </div>

                  <p className="text-[11px] text-slate-400">
                    <strong className="text-slate-300">Gợi ý tiếp theo:</strong> {fb.nextStepRecommendation}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-end">
                  <button
                    onClick={() => copyToClipboard(fb.templateText, fb.id)}
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-bold text-xs rounded-xl transition flex items-center gap-1.5"
                  >
                    {copiedId === fb.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === fb.id ? 'Đã chép' : 'Sao chép mẫu'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* SECTION 4: PROFESSIONAL CASES */}
      {/* ============================================================ */}
      {activeSection === 'cases' && (
        <div className="space-y-4">
          {cases.length === 0 ? (
            <div className="py-16 text-center text-slate-500 bg-[#0d0d12] rounded-2xl border border-dashed border-slate-800">
              <Sparkles className="w-12 h-12 mx-auto text-slate-600 mb-2 stroke-1" />
              <p className="text-sm font-bold text-slate-300">Chưa có tình huống sư phạm nào</p>
              <button
                onClick={() => setIsAddCaseModalOpen(true)}
                className="mt-3 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-md shadow-indigo-500/20"
              >
                + Ghi Tình Huống Mới
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {cases.map((c) => (
                <div key={c.id} className="bg-[#0d0d12] rounded-2xl border border-slate-800 p-5 shadow-xl space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="font-bold text-white text-base">{c.title}</h4>
                      <span className="text-[11px] text-slate-400">Ngày ghi: {c.date}</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300"><strong className="text-white">Bối cảnh:</strong> {c.context}</p>
                  <p className="text-xs text-slate-300"><strong className="text-white">Cách đã xử lý:</strong> {c.teacherActions}</p>
                  
                  <div className="p-3 bg-indigo-950/60 rounded-xl border border-indigo-800/80 text-xs text-indigo-200">
                    <strong className="text-indigo-300">💡 Bài học rút ra:</strong> {c.lessonLearned}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* SECTION 5: REFLECTIONS */}
      {/* ============================================================ */}
      {activeSection === 'reflections' && (
        <div className="space-y-4">
          {reflections.length === 0 ? (
            <div className="py-16 text-center text-slate-500 bg-[#0d0d12] rounded-2xl border border-dashed border-slate-800">
              <BookMarked className="w-12 h-12 mx-auto text-slate-600 mb-2 stroke-1" />
              <p className="text-sm font-bold text-slate-300">Chưa có bản ghi phản tư nào</p>
              <p className="text-xs text-slate-500 mt-1">Dành 3 phút cuối tuần để nhìn lại những điều làm tốt và cần cải thiện.</p>
              <button
                onClick={() => setIsAddReflectionModalOpen(true)}
                className="mt-3 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-md shadow-indigo-500/20"
              >
                + Viết Phản Tư Đầu Tiên
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {reflections.map((r) => (
                <div key={r.id} className="bg-[#0d0d12] rounded-2xl border border-slate-800 p-5 shadow-xl space-y-2.5 text-xs">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                    <span className="font-bold text-white">Phản tư: {r.type === 'end_of_week' ? 'Cuối tuần' : r.type === 'end_of_month' ? 'Cuối tháng' : 'Sau tiết học'}</span>
                    <span className="text-slate-500 text-[11px]">{r.date}</span>
                  </div>

                  {r.whatWorkedWell && (
                    <div className="p-2.5 bg-emerald-950/40 border border-emerald-800/60 rounded-xl text-emerald-300">
                      <strong className="text-emerald-200">Điều làm tốt:</strong> {r.whatWorkedWell}
                    </div>
                  )}

                  {r.whatNeedsImprovement && (
                    <div className="p-2.5 bg-amber-950/40 border border-amber-800/60 rounded-xl text-amber-300">
                      <strong className="text-amber-200">Điều cần chỉnh:</strong> {r.whatNeedsImprovement}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: ADD IDEA */}
      {/* ============================================================ */}
      {isAddIdeaModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d0d12] rounded-2xl shadow-2xl max-w-lg w-full border border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-indigo-950/50 to-[#0d0d12]">
              <h3 className="font-bold text-sm text-indigo-300">+ Thêm Ý Tưởng Bài Dạy Mới</h3>
              <button onClick={() => setIsAddIdeaModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <form onSubmit={handleSaveIdea} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Tiêu đề ý tưởng *</label>
                <input
                  type="text"
                  required
                  value={ideaTitle}
                  onChange={(e) => setIdeaTitle(e.target.value)}
                  placeholder="Ví dụ: Kỹ thuật Bể cá vàng tranh biện"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-sm text-slate-200 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Nội dung chi tiết *</label>
                <textarea
                  rows={3}
                  required
                  value={ideaContent}
                  onChange={(e) => setIdeaContent(e.target.value)}
                  placeholder="Mô tả ý tưởng bài dạy..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-slate-200 focus:border-indigo-500 placeholder:text-slate-600"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
                <button type="button" onClick={() => setIsAddIdeaModalOpen(false)} className="px-4 py-2 font-semibold text-slate-400 hover:text-white rounded-xl">Hủy</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-md shadow-indigo-500/20">Lưu Ý Tưởng</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: ADD PROMPT */}
      {/* ============================================================ */}
      {isAddPromptModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d0d12] rounded-2xl shadow-2xl max-w-lg w-full border border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-indigo-950/50 to-[#0d0d12]">
              <h3 className="font-bold text-sm text-indigo-300">+ Lưu Prompt AI Mới</h3>
              <button onClick={() => setIsAddPromptModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <form onSubmit={handleSavePrompt} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Tên Prompt *</label>
                <input
                  type="text"
                  required
                  value={promptTitle}
                  onChange={(e) => setPromptTitle(e.target.value)}
                  placeholder="Ví dụ: Tạo 10 câu hỏi tư duy phản biện"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-sm text-slate-200 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Nội dung Prompt *</label>
                <textarea
                  rows={5}
                  required
                  value={promptContent}
                  onChange={(e) => setPromptContent(e.target.value)}
                  placeholder="Nội dung prompt kèm các biến [MÔN], [LỚP]..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden font-mono text-slate-200 focus:border-indigo-500 placeholder:text-slate-600"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
                <button type="button" onClick={() => setIsAddPromptModalOpen(false)} className="px-4 py-2 font-semibold text-slate-400 hover:text-white rounded-xl">Hủy</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-md shadow-indigo-500/20">Lưu Prompt</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: ADD CASE */}
      {/* ============================================================ */}
      {isAddCaseModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d0d12] rounded-2xl shadow-2xl max-w-lg w-full border border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-indigo-950/50 to-[#0d0d12]">
              <h3 className="font-bold text-sm text-indigo-300">+ Ghi Tình Huống Sư Phạm Mới</h3>
              <button onClick={() => setIsAddCaseModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <form onSubmit={handleSaveCase} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Tiêu đề tình huống *</label>
                <input
                  type="text"
                  required
                  value={caseTitle}
                  onChange={(e) => setCaseTitle(e.target.value)}
                  placeholder="Ví dụ: Xử lý khi học sinh quên làm bài nhiều lần"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-sm text-slate-200 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Điều tôi đã làm</label>
                <textarea
                  rows={2}
                  value={caseActions}
                  onChange={(e) => setCaseActions(e.target.value)}
                  placeholder="Cách Thầy/Cô tiếp cận và xử lý..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-slate-200 focus:border-indigo-500 placeholder:text-slate-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Bài học rút ra</label>
                <textarea
                  rows={2}
                  value={caseLessons}
                  onChange={(e) => setCaseLessons(e.target.value)}
                  placeholder="Bài học để lần sau áp dụng hiệu quả hơn..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-slate-200 focus:border-indigo-500 placeholder:text-slate-600"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
                <button type="button" onClick={() => setIsAddCaseModalOpen(false)} className="px-4 py-2 font-semibold text-slate-400 hover:text-white rounded-xl">Hủy</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-md shadow-indigo-500/20">Lưu Tình Huống</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: ADD REFLECTION */}
      {/* ============================================================ */}
      {isAddReflectionModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d0d12] rounded-2xl shadow-2xl max-w-lg w-full border border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-indigo-950/50 to-[#0d0d12]">
              <h3 className="font-bold text-sm text-indigo-300">+ Viết Phản Tư Sư Phạm</h3>
              <button onClick={() => setIsAddReflectionModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <form onSubmit={handleSaveReflection} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Loại phản tư</label>
                <select
                  value={refType}
                  onChange={(e) => setRefType(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-slate-200 focus:border-indigo-500"
                >
                  <option value="end_of_week">Cuối tuần</option>
                  <option value="end_of_month">Cuối tháng</option>
                  <option value="post_lesson">Sau tiết học</option>
                  <option value="end_of_semester">Cuối học kỳ</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Điều gì làm tốt tuần này?</label>
                <textarea
                  rows={2}
                  value={refWorkedWell}
                  onChange={(e) => setRefWorkedWell(e.target.value)}
                  placeholder="Ví dụ: Học sinh hào hứng với hoạt động nhóm..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-slate-200 focus:border-indigo-500 placeholder:text-slate-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Điều gì cần cải thiện?</label>
                <textarea
                  rows={2}
                  value={refNeedsImprovement}
                  onChange={(e) => setRefNeedsImprovement(e.target.value)}
                  placeholder="Ví dụ: Cần phân bổ thời gian hợp lý hơn..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-slate-200 focus:border-indigo-500 placeholder:text-slate-600"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
                <button type="button" onClick={() => setIsAddReflectionModalOpen(false)} className="px-4 py-2 font-semibold text-slate-400 hover:text-white rounded-xl">Hủy</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-md shadow-indigo-500/20">Lưu Phản Tư</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
