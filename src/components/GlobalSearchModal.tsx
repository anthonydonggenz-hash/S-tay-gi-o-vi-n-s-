import React, { useState, useEffect } from 'react';
import { 
  Search, 
  X, 
  Users, 
  Lightbulb, 
  CheckSquare, 
  Bot, 
  Scale, 
  FileText,
  ArrowRight
} from 'lucide-react';
import { 
  Student, 
  ClassRoom, 
  TeachingIdea, 
  PromptLibraryItem, 
  TaskItem, 
  ProfessionalCase, 
  DocumentItem, 
  LegalReference 
} from '../types';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  students?: Student[];
  classes?: ClassRoom[];
  ideas?: TeachingIdea[];
  prompts?: PromptLibraryItem[];
  tasks?: TaskItem[];
  cases?: ProfessionalCase[];
  documents?: DocumentItem[];
  legalRefs?: LegalReference[];
  lessonPlans?: any[];
  onNavigate?: (tab: string, entityId?: string) => void;
  onSelectResult?: (tab: string, entityId?: string) => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  onClose,
  students = [],
  classes = [],
  ideas = [],
  prompts = [],
  tasks = [],
  cases = [],
  documents = [],
  legalRefs = [],
  onNavigate,
  onSelectResult,
}) => {
  const [query, setQuery] = useState('');

  const handleSelect = (tab: string, entityId?: string) => {
    if (onSelectResult) onSelectResult(tab, entityId);
    else if (onNavigate) onNavigate(tab, entityId);
    onClose();
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const q = query.toLowerCase().trim();

  const filteredStudents = q ? students.filter(s => s.name?.toLowerCase().includes(q) || s.code?.toLowerCase().includes(q)) : [];
  const filteredClasses = q ? classes.filter(c => c.name?.toLowerCase().includes(q)) : [];
  const filteredIdeas = q ? ideas.filter(i => i.title?.toLowerCase().includes(q) || i.content?.toLowerCase().includes(q) || i.tags?.some(t => t.toLowerCase().includes(q))) : [];
  const filteredPrompts = q ? prompts.filter(p => p.title?.toLowerCase().includes(q) || p.promptContent?.toLowerCase().includes(q)) : [];
  const filteredTasks = q ? tasks.filter(t => t.title?.toLowerCase().includes(q)) : [];
  const filteredCases = q ? cases.filter(c => c.title?.toLowerCase().includes(q) || c.lessonLearned?.toLowerCase().includes(q)) : [];
  const filteredDocs = q ? documents.filter(d => d.name?.toLowerCase().includes(q) || d.tags?.some(t => t.toLowerCase().includes(q))) : [];
  const filteredLegals = q ? legalRefs.filter(l => l.title?.toLowerCase().includes(q) || l.documentNumber?.toLowerCase().includes(q) || l.summary?.toLowerCase().includes(q)) : [];

  const totalResults = 
    filteredStudents.length +
    filteredClasses.length +
    filteredIdeas.length +
    filteredPrompts.length +
    filteredTasks.length +
    filteredCases.length +
    filteredDocs.length +
    filteredLegals.length;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-start justify-center pt-16 sm:pt-24 p-4">
      <div className="bg-[#0d0d12] rounded-2xl shadow-2xl max-w-2xl w-full border border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150 flex flex-col max-h-[80vh] text-slate-200">
        {/* Search Bar */}
        <div className="px-4 py-3.5 border-b border-slate-800 flex items-center gap-3 bg-slate-900/60">
          <Search className="w-5 h-5 text-indigo-400 shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm học sinh, lớp học, prompt AI, tài liệu, văn bản pháp luật, ý tưởng..."
            className="w-full text-sm bg-transparent outline-hidden placeholder:text-slate-500 text-white"
          />
          {query && (
            <button onClick={() => setQuery('')} className="text-xs text-slate-400 hover:text-white px-1">
              Xóa
            </button>
          )}
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results Container */}
        <div className="overflow-y-auto p-4 space-y-4 flex-1">
          {!q ? (
            <div className="py-12 text-center text-slate-400">
              <Search className="w-10 h-10 mx-auto text-slate-600 mb-2 stroke-1" />
              <p className="text-xs text-slate-400">Gõ từ khóa để tìm kiếm nhanh mọi nội dung trong sổ tay giáo viên</p>
              <div className="flex flex-wrap items-center justify-center gap-1.5 mt-3">
                {['Thông tư 15', 'Học sinh', 'Khởi động', 'Đề kiểm tra', 'Khen ngợi', 'Kế hoạch'].map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setQuery(tag)}
                    className="text-[11px] px-3 py-1 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 rounded-full transition"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          ) : totalResults === 0 ? (
            <div className="py-12 text-center text-slate-400">
              <p className="text-sm font-semibold text-slate-300">Không tìm thấy kết quả phù hợp</p>
              <p className="text-xs mt-1 text-slate-500">Thử tìm kiếm với từ khóa khác ngắn gọn hơn.</p>
            </div>
          ) : (
            <div className="space-y-4 text-xs">
              {/* Students */}
              {filteredStudents.length > 0 && (
                <div>
                  <h4 className="font-bold text-slate-400 uppercase tracking-wider text-[10px] mb-1.5 flex items-center gap-1">
                    <Users className="w-3 h-3 text-indigo-400" /> Học Sinh ({filteredStudents.length})
                  </h4>
                  <div className="space-y-1">
                    {filteredStudents.map((s) => (
                      <div
                        key={s.id}
                        onClick={() => handleSelect('classroom', s.id)}
                        className="p-2.5 rounded-xl hover:bg-slate-900/80 border border-slate-800/80 bg-slate-950 flex items-center justify-between cursor-pointer transition text-slate-200"
                      >
                        <div>
                          <span className="font-semibold text-white">{s.name}</span>
                          <span className="text-slate-400 ml-2">Mã: {s.code}</span>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-indigo-400" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Ideas */}
              {filteredIdeas.length > 0 && (
                <div>
                  <h4 className="font-bold text-slate-400 uppercase tracking-wider text-[10px] mb-1.5 flex items-center gap-1">
                    <Lightbulb className="w-3 h-3 text-amber-400" /> Ý Tưởng Bài Dạy ({filteredIdeas.length})
                  </h4>
                  <div className="space-y-1">
                    {filteredIdeas.map((i) => (
                      <div
                        key={i.id}
                        onClick={() => handleSelect('journal', i.id)}
                        className="p-2.5 rounded-xl hover:bg-slate-900/80 border border-slate-800/80 bg-slate-950 flex items-center justify-between cursor-pointer transition text-slate-200"
                      >
                        <span className="font-medium text-slate-200">{i.title}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Prompts */}
              {filteredPrompts.length > 0 && (
                <div>
                  <h4 className="font-bold text-slate-400 uppercase tracking-wider text-[10px] mb-1.5 flex items-center gap-1">
                    <Bot className="w-3 h-3 text-purple-400" /> Kho Prompt AI ({filteredPrompts.length})
                  </h4>
                  <div className="space-y-1">
                    {filteredPrompts.map((p) => (
                      <div
                        key={p.id}
                        onClick={() => handleSelect('ai-assistant', p.id)}
                        className="p-2.5 rounded-xl hover:bg-slate-900/80 border border-slate-800/80 bg-slate-950 flex items-center justify-between cursor-pointer transition text-slate-200"
                      >
                        <span className="font-medium text-slate-200">{p.title}</span>
                        <ArrowRight className="w-3.5 h-3.5 text-purple-400" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Legal Reference */}
              {filteredLegals.length > 0 && (
                <div>
                  <h4 className="font-bold text-slate-400 uppercase tracking-wider text-[10px] mb-1.5 flex items-center gap-1">
                    <Scale className="w-3 h-3 text-emerald-400" /> Căn Cứ & Quy Định ({filteredLegals.length})
                  </h4>
                  <div className="space-y-1">
                    {filteredLegals.map((l) => (
                      <div
                        key={l.id}
                        onClick={() => handleSelect('documents', l.id)}
                        className="p-2.5 rounded-xl hover:bg-slate-900/80 border border-slate-800/80 bg-slate-950 flex items-center justify-between cursor-pointer transition text-slate-200"
                      >
                        <div>
                          <span className="font-bold text-indigo-300">{l.documentNumber}: </span>
                          <span className="text-slate-300">{l.title}</span>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 border-t border-slate-800 bg-slate-950 flex items-center justify-between text-[11px] text-slate-400">
          <span>Tìm thấy {totalResults} mục phù hợp</span>
          <span>Nhấn <strong className="text-slate-300">ESC</strong> để đóng</span>
        </div>
      </div>
    </div>
  );
};

