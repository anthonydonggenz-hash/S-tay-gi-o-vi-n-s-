import React, { useState } from 'react';
import { 
  Bot, 
  Sparkles, 
  Send, 
  Copy, 
  Check, 
  RotateCcw, 
  ShieldCheck, 
  Lightbulb, 
  HelpCircle, 
  FileText, 
  CheckCircle2, 
  AlertTriangle 
} from 'lucide-react';
import { EducationLevel, PromptLibraryItem } from '../types';
import { putItem, STORES, logAudit } from '../services/db';

interface AIAssistantModuleProps {
  educationLevel: EducationLevel;
  prompts: PromptLibraryItem[];
  onDataRefresh: () => void;
}

export const AIAssistantModule: React.FC<AIAssistantModuleProps> = ({
  educationLevel,
  prompts = [],
  onDataRefresh = () => {},
}) => {
  const [selectedTask, setSelectedTask] = useState<'feedback' | 'lesson_plan' | 'quiz' | 'case_study' | 'free_chat'>('feedback');
  const [userPrompt, setUserPrompt] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Specific parameters for tasks
  const [subject, setSubject] = useState('Toán học');
  const [grade, setGrade] = useState('7');
  const [studentStrength, setStudentStrength] = useState('Chăm chỉ phát biểu, tính toán nhanh');
  const [studentAreaToImprove, setStudentAreaToImprove] = useState('Thỉnh thoảng còn ẩu khi trình bày bài giải');
  const [topicName, setTopicName] = useState('Hình lăng trụ đứng tam giác');

  const presetTemplates = [
    {
      id: 'feedback',
      title: 'Soạn nhận xét tích cực',
      desc: 'Theo TT 27/22, động viên và chỉ rõ cách khắc phục',
      prompt: `Hãy soạn 3 mẫu nhận xét đánh giá thường xuyên cho học sinh lớp ${grade} môn ${subject}.
Điểm tích cực: "${studentStrength}"
Điểm cần hỗ trợ rèn luyện: "${studentAreaToImprove}"
Yêu cầu: Lời văn ấm áp, tích cực, không dán nhãn tiêu cực, theo đúng tinh thần Thông tư đánh giá của Bộ GD&ĐT.`
    },
    {
      id: 'lesson_plan',
      title: 'Gợi ý hoạt động bài dạy 5512',
      desc: 'Thiết kế hoạt động khởi động & luyện tập sáng tạo',
      prompt: `Gợi ý 2 hoạt động Khởi động (Warm-up) và 1 trò chơi Luyện tập hấp dẫn cho bài dạy môn ${subject} lớp ${grade}, chủ đề: "${topicName}". Thời lượng: 10 phút. Đảm bảo phát triển phẩm chất và năng lực của học sinh.`
    },
    {
      id: 'quiz',
      title: 'Ma trận câu hỏi 4 mức độ',
      desc: 'Nhận biết, Thông hiểu, Vận dụng, Vận dụng cao',
      prompt: `Soạn 4 câu hỏi trắc nghiệm khách quan 4 lựa chọn (A, B, C, D) kèm đáp án và giải thích chi tiết cho môn ${subject} lớp ${grade}, chủ đề "${topicName}" theo 4 mức độ:
1. Nhận biết
2. Thông hiểu
3. Vận dụng
4. Vận dụng cao.`
    },
    {
      id: 'case_study',
      title: 'Tư vấn xử lý tình huống sư phạm',
      desc: 'Phương pháp kỷ luật tích cực và phối hợp phụ huynh',
      prompt: `Tôi là giáo viên. Tôi đang gặp tình huống sau trong lớp: "Học sinh thường xuyên không chuẩn bị bài tập về nhà và có dấu hiệu thu mình, ít tương tác với bạn bè".
Hãy tư vấn cho tôi:
1. Nguyên nhân tâm lý tiềm ẩn
2. Các bước xử lý theo hướng kỷ luật tích cực
3. Kịch bản tin nhắn trao đổi thiện chí với phụ huynh.`
    }
  ];

  const handleGenerate = async (customText?: string) => {
    const textToSend = customText || userPrompt;
    if (!textToSend.trim() || isLoading) return;

    setIsLoading(true);
    setAiResponse('');

    try {
      const res = await fetch('/api/gemini/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textToSend,
          educationLevel,
        }),
      });

      const data = await res.json();
      if (data.text) {
        setAiResponse(data.text);
        await logAudit('Sử dụng Trợ lý AI', 'AIAssistant', 'gemini-prompt', textToSend.slice(0, 40));
      } else {
        setAiResponse('Xin lỗi, không thể kết nối tới trợ lý AI vào lúc này. Thầy/Cô vui lòng thử lại sau giây lát!');
      }
    } catch (error) {
      console.error(error);
      setAiResponse('Đã có lỗi xảy ra khi kết nối tới máy chủ. Vui lòng kiểm tra lại kết nối mạng!');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyResponse = () => {
    navigator.clipboard.writeText(aiResponse);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSaveToIdeas = async () => {
    if (!aiResponse) return;
    await putItem(STORES.TEACHING_IDEAS, {
      id: `idea-ai-${Date.now()}`,
      title: `Gợi ý AI: ${topicName || 'Bài giảng'}`,
      subject,
      gradeLevel: grade,
      topic: topicName || 'Chuyên đề',
      content: aiResponse,
      organizationMethod: 'AI gợi ý',
      durationMinutes: 15,
      materialsNeeded: 'Tài liệu chuẩn bị',
      results: 'Ý tưởng phong phú',
      improvementsNeeded: '',
      tags: ['AI-generated', 'Sư phạm tích cực'],
      isFavorite: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    alert('Đã lưu nội dung vào Kho Ý Tưởng Bài Dạy thành công!');
    onDataRefresh();
  };

  return (
    <div className="space-y-6 pb-12 text-slate-200">
      {/* Banner */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-[#0d0d12] rounded-3xl p-6 sm:p-7 text-white border border-slate-800 shadow-2xl space-y-2 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-indigo-400">
            <Bot className="w-4 h-4 text-indigo-400" />
            <span>Trợ Lý Sư Phạm Tích Cực (Gemini AI)</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black mt-1 text-white">Người Bạn Đồng Hành Soạn Bài, Đánh Giá & Tư Vấn Sư Phạm</h2>
          <p className="text-xs text-slate-300 max-w-2xl leading-relaxed mt-1">
            Được tinh chỉnh theo chuẩn mực giáo dục Việt Nam (TT 27, TT 22, Công văn 5512). Giúp Thầy/Cô tiết kiệm thời gian chuẩn bị và nâng cao chất lượng dạy học.
          </p>
        </div>
      </div>

      {/* Privacy Caution Card */}
      <div className="p-4 bg-amber-950/40 rounded-2xl border border-amber-800/60 flex items-start gap-3 text-xs text-amber-200">
        <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <strong className="font-bold block text-sm">Lưu ý tuân thủ Luật Bảo vệ Dữ liệu Cá nhân (91/2025/QH15):</strong>
          <span className="text-amber-300/80">Khi nhập thông tin tạo câu hỏi hoặc nhận xét, Thầy/Cô tuyệt đối <strong>không đưa họ tên đầy đủ, địa chỉ, số định danh</strong> của học sinh vào câu lệnh để đảm bảo an toàn thông tin cá nhân.</span>
        </div>
      </div>

      {/* Presets Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {presetTemplates.map((item) => (
          <button
            key={item.id}
            onClick={() => {
              setSelectedTask(item.id as any);
              setUserPrompt(item.prompt);
              handleGenerate(item.prompt);
            }}
            className={`p-4 rounded-2xl border text-left transition space-y-1.5 ${
              selectedTask === item.id 
                ? 'bg-indigo-600/20 text-white border-indigo-500 shadow-md shadow-indigo-500/10' 
                : 'bg-[#0d0d12] hover:border-slate-700 border-slate-800 shadow-xl'
            }`}
          >
            <div className="flex items-center gap-2 font-bold text-xs">
              <Sparkles className={`w-3.5 h-3.5 ${selectedTask === item.id ? 'text-amber-400' : 'text-indigo-400'}`} />
              <span className="text-white">{item.title}</span>
            </div>
            <p className={`text-[11px] leading-snug ${selectedTask === item.id ? 'text-indigo-200' : 'text-slate-400'}`}>
              {item.desc}
            </p>
          </button>
        ))}
      </div>

      {/* Main Interactive AI Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Input & Prompt Customizer */}
        <div className="bg-[#0d0d12] rounded-3xl border border-slate-800 p-6 shadow-xl space-y-4 text-xs">
          <h3 className="font-bold text-sm text-white flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>Tùy Chỉnh Yêu Cầu Cho Trợ Lý AI</span>
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Môn học</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 text-slate-200 rounded-xl outline-hidden focus:border-indigo-500 font-medium"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Khối / Lớp</label>
              <input
                type="text"
                value={grade}
                onChange={(e) => setGrade(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 text-slate-200 rounded-xl outline-hidden focus:border-indigo-500 font-medium"
              />
            </div>
          </div>

          {selectedTask === 'feedback' && (
            <div className="space-y-3">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Điểm mạnh / tiến bộ của học sinh</label>
                <input
                  type="text"
                  value={studentStrength}
                  onChange={(e) => setStudentStrength(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 text-slate-200 rounded-xl outline-hidden focus:border-indigo-500 font-medium"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Điểm cần lưu ý rèn luyện thêm</label>
                <input
                  type="text"
                  value={studentAreaToImprove}
                  onChange={(e) => setStudentAreaToImprove(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 text-slate-200 rounded-xl outline-hidden focus:border-indigo-500 font-medium"
                />
              </div>
            </div>
          )}

          {(selectedTask === 'lesson_plan' || selectedTask === 'quiz') && (
            <div>
              <label className="block font-semibold text-slate-300 mb-1">Tên bài học / Chủ đề</label>
              <input
                type="text"
                value={topicName}
                onChange={(e) => setTopicName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-950 border border-slate-800 text-slate-200 rounded-xl outline-hidden focus:border-indigo-500 font-medium"
              />
            </div>
          )}

          <div>
            <label className="block font-semibold text-slate-300 mb-1">Nội dung câu lệnh (Prompt):</label>
            <textarea
              rows={5}
              value={userPrompt}
              onChange={(e) => setUserPrompt(e.target.value)}
              placeholder="Nhập câu hỏi hoặc yêu cầu cho AI..."
              className="w-full p-3 font-sans text-xs bg-slate-950 border border-slate-800 text-slate-200 rounded-2xl outline-hidden focus:border-indigo-500 placeholder:text-slate-600"
            />
          </div>

          <button
            onClick={() => handleGenerate()}
            disabled={isLoading || !userPrompt.trim()}
            className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl shadow-md shadow-indigo-500/20 transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <RotateCcw className="w-4 h-4 animate-spin" />
                <span>Trợ lý AI đang tư duy & soạn thảo...</span>
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                <span>Tạo Nội Dung Ngay</span>
              </span>
            )}
          </button>
        </div>

        {/* Right: AI Output Response */}
        <div className="bg-[#0d0d12] rounded-3xl border border-slate-800 p-6 shadow-xl space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-indigo-950/80 border border-indigo-800/80 text-indigo-400 flex items-center justify-center font-bold">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-sm">Kết Quả Gợi Ý Từ Trợ Lý AI</h4>
                  <p className="text-[11px] text-slate-400">Gemini 2.5 Flash • Tiêu chuẩn giáo dục Việt Nam</p>
                </div>
              </div>

              {aiResponse && (
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={handleCopyResponse}
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-semibold text-xs rounded-xl transition flex items-center gap-1"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Đã sao chép' : 'Sao chép'}</span>
                  </button>
                  <button
                    onClick={handleSaveToIdeas}
                    className="px-3 py-1.5 bg-indigo-950/80 hover:bg-indigo-900/80 border border-indigo-800/80 text-indigo-300 font-semibold text-xs rounded-xl transition flex items-center gap-1"
                  >
                    <Lightbulb className="w-3.5 h-3.5" />
                    <span>Lưu Ý Tưởng</span>
                  </button>
                </div>
              )}
            </div>

            {/* Output Display */}
            {isLoading ? (
              <div className="py-20 text-center space-y-3">
                <RotateCcw className="w-8 h-8 mx-auto text-indigo-400 animate-spin" />
                <p className="text-xs font-semibold text-slate-300">Đang soạn thảo câu trả lời phù hợp nhất...</p>
              </div>
            ) : aiResponse ? (
              <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 font-sans text-xs text-slate-200 leading-relaxed whitespace-pre-wrap max-h-[480px] overflow-y-auto">
                {aiResponse}
              </div>
            ) : (
              <div className="py-20 text-center text-slate-500 space-y-2">
                <Bot className="w-12 h-12 mx-auto text-slate-600 stroke-1" />
                <p className="text-xs font-semibold text-slate-400">Kết quả gợi ý từ AI sẽ hiển thị tại đây.</p>
                <p className="text-[11px] text-slate-500">Chọn 1 mẫu bên trên hoặc nhập yêu cầu để bắt đầu!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
