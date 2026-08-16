import React, { useState } from 'react';
import { 
  FolderArchive, 
  Upload, 
  FileText, 
  Scale, 
  Search, 
  Plus, 
  Download, 
  Trash2, 
  Eye, 
  Tag, 
  Sparkles, 
  CheckCircle2, 
  AlertCircle,
  FileCode,
  FileCheck
} from 'lucide-react';
import { DocumentItem, LegalReference, DocumentCategory, EducationLevel } from '../types';
import { putItem, deleteItemById, STORES, logAudit } from '../services/db';

interface DocumentHubModuleProps {
  educationLevel: EducationLevel;
  documents: DocumentItem[];
  legalRefs: LegalReference[];
  onDataRefresh: () => void;
  selectedDocIdFromSearch?: string;
}

export const DocumentHubModule: React.FC<DocumentHubModuleProps> = ({
  educationLevel,
  documents = [],
  legalRefs = [],
  onDataRefresh = () => {},
  selectedDocIdFromSearch,
}) => {
  const [activeTab, setActiveTab] = useState<'documents' | 'legal'>('documents');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isAddLegalModalOpen, setIsAddLegalModalOpen] = useState(false);

  // Form Upload
  const [uploadName, setUploadName] = useState('');
  const [uploadCategory, setUploadCategory] = useState<DocumentCategory>('ke_hoach_bai_day');
  const [uploadSubject, setUploadSubject] = useState('Toán học');
  const [uploadTags, setUploadTags] = useState('học liệu');
  const [fileDataUrl, setFileDataUrl] = useState<string | undefined>();
  const [fileSize, setFileSize] = useState(0);
  const [fileNameOrig, setFileNameOrig] = useState('');

  // Form Legal
  const [legalTitle, setLegalTitle] = useState('');
  const [legalNumber, setLegalNumber] = useState('');
  const [legalAuth, setLegalAuth] = useState('Bộ Giáo dục và Đào tạo');
  const [legalDate, setLegalDate] = useState(new Date().toISOString().split('T')[0]);
  const [legalSummary, setLegalSummary] = useState('');
  const [legalNotes, setLegalNotes] = useState('');

  const filteredDocs = documents.filter((d) => {
    if (d.inTrash) return false;
    if (selectedCategory !== 'all' && d.category !== selectedCategory) return false;
    if (!searchQuery) return true;
    return d.name.toLowerCase().includes(searchQuery.toLowerCase()) || d.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
  });

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileNameOrig(file.name);
    setUploadName(file.name.replace(/\.[^/.]+$/, ''));
    setFileSize(file.size);

    const reader = new FileReader();
    reader.onload = (event) => {
      setFileDataUrl(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadName.trim()) return;

    const newDoc: DocumentItem = {
      id: `doc-${Date.now()}`,
      name: uploadName.trim(),
      originalName: fileNameOrig || `${uploadName}.pdf`,
      type: fileNameOrig.split('.').pop() || 'pdf',
      sizeBytes: fileSize || 1024 * 50,
      category: uploadCategory,
      subject: uploadSubject,
      schoolYear: '2025 - 2026',
      tags: uploadTags.split(',').map((t) => t.trim()).filter(Boolean),
      isFavorite: false,
      inTrash: false,
      version: 1,
      dataUrl: fileDataUrl,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await putItem(STORES.DOCUMENTS, newDoc);
    await logAudit('Tải tài liệu lên', 'Document', newDoc.id, newDoc.name);

    setIsUploadModalOpen(false);
    setUploadName('');
    setFileDataUrl(undefined);
    onDataRefresh();
  };

  const handleSaveLegal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!legalTitle.trim() || !legalNumber.trim()) return;

    const newLegal: LegalReference = {
      id: `legal-${Date.now()}`,
      title: legalTitle.trim(),
      documentNumber: legalNumber.trim(),
      issuingAuthority: legalAuth.trim(),
      issueDate: legalDate,
      effectiveDate: legalDate,
      applicableLevels: [educationLevel],
      summary: legalSummary.trim(),
      status: 'active',
      teacherNotes: legalNotes.trim(),
    };

    await putItem(STORES.LEGAL_REFERENCES, newLegal);
    await logAudit('Thêm văn bản căn cứ quy định', 'LegalReference', newLegal.id, newLegal.documentNumber);

    setIsAddLegalModalOpen(false);
    setLegalTitle('');
    setLegalNumber('');
    setLegalSummary('');
    onDataRefresh();
  };

  return (
    <div className="space-y-6 pb-12 text-slate-200">
      {/* Banner */}
      <div className="bg-gradient-to-r from-indigo-950 via-slate-900 to-[#0d0d12] rounded-3xl p-6 text-white border border-slate-800 shadow-2xl space-y-2 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider text-indigo-400">
            <FolderArchive className="w-4 h-4 text-indigo-400" />
            <span>Kho Học Liệu Số & Căn Cứ Quy Định Pháp Lý</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black mt-1 text-white">Lưu Trữ An Toàn Giáo Án, Đề Kiểm Tra & Văn Bản Quy Định</h2>
          <p className="text-xs text-slate-300 max-w-2xl mt-1">
            Lưu trữ nội bộ trên trình duyệt (Local-first). Kéo thả file tiện lợi, phân loại theo danh mục chuẩn mực.
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2 overflow-x-auto no-scrollbar gap-2">
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => setActiveTab('documents')}
            className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'documents'
                ? 'bg-slate-900 text-white border border-slate-800 shadow-xs'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
          >
            <FolderArchive className="w-3.5 h-3.5 text-indigo-400" />
            <span>Kho Tài Liệu ({documents.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('legal')}
            className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'legal'
                ? 'bg-slate-900 text-white border border-slate-800 shadow-xs'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/50'
            }`}
          >
            <Scale className="w-3.5 h-3.5 text-indigo-400" />
            <span>CĂN CỨ VÀ CẤU HÌNH QUY ĐỊNH ({legalRefs.length})</span>
          </button>
        </div>

        {activeTab === 'documents' ? (
          <button
            onClick={() => setIsUploadModalOpen(true)}
            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shrink-0 transition flex items-center gap-1 shadow-md shadow-indigo-500/20"
          >
            <Upload className="w-3.5 h-3.5" /> + Tải File Lên
          </button>
        ) : (
          <button
            onClick={() => setIsAddLegalModalOpen(true)}
            className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold shrink-0 transition flex items-center gap-1 shadow-md shadow-indigo-500/20"
          >
            <Plus className="w-3.5 h-3.5" /> + Thêm Văn Bản Quy Định
          </button>
        )}
      </div>

      {/* ============================================================ */}
      {/* SECTION 1: DOCUMENTS */}
      {/* ============================================================ */}
      {activeTab === 'documents' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
            {[
              { id: 'all', label: 'Tất cả' },
              { id: 'ke_hoach_bai_day', label: 'Giáo án' },
              { id: 'slide', label: 'Slide' },
              { id: 'phieu_hoc_tap', label: 'Phiếu học tập' },
              { id: 'de_kiem_tra', label: 'Đề kiểm tra' },
              { id: 'tai_lieu_tap_huan', label: 'Tập huấn' },
            ].map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCategory(c.id)}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                  selectedCategory === c.id
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/20'
                    : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {filteredDocs.length === 0 ? (
            <div className="py-16 text-center text-slate-500 bg-[#0d0d12] rounded-2xl border border-dashed border-slate-800">
              <FolderArchive className="w-12 h-12 mx-auto text-slate-600 mb-2 stroke-1" />
              <p className="text-sm font-bold text-slate-300">Chưa có tài liệu nào trong danh mục này</p>
              <button
                onClick={() => setIsUploadModalOpen(true)}
                className="mt-3 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-md shadow-indigo-500/20"
              >
                + Tải Tài Liệu Lên
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {filteredDocs.map((doc) => (
                <div key={doc.id} className="bg-[#0d0d12] rounded-2xl border border-slate-800 p-4 shadow-xl hover:border-indigo-500/60 transition space-y-2.5 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="w-8 h-8 rounded-lg bg-indigo-950/80 border border-indigo-800/80 text-indigo-400 flex items-center justify-center font-bold text-xs uppercase shrink-0">
                        {doc.type.slice(0, 3)}
                      </div>
                      <span className="text-[10px] bg-slate-950 border border-slate-800 text-slate-400 font-semibold px-2 py-0.5 rounded-full">
                        {doc.category}
                      </span>
                    </div>

                    <h4 className="font-bold text-white text-xs truncate" title={doc.name}>
                      {doc.name}
                    </h4>
                    <p className="text-[11px] text-slate-400">
                      {(doc.sizeBytes / 1024).toFixed(1)} KB • {new Date(doc.createdAt).toLocaleDateString('vi-VN')}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
                    {doc.dataUrl ? (
                      <a
                        href={doc.dataUrl}
                        download={doc.originalName}
                        className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1"
                      >
                        <Download className="w-3.5 h-3.5" /> Tải về
                      </a>
                    ) : (
                      <span className="text-[11px] text-slate-500">File đã lưu</span>
                    )}

                    <button
                      onClick={async () => {
                        if (window.confirm('Xóa tài liệu này?')) {
                          await deleteItemById(STORES.DOCUMENTS, doc.id);
                          onDataRefresh();
                        }
                      }}
                      className="p-1 text-slate-500 hover:text-rose-400 transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* SECTION 2: LEGAL & OFFICIAL POLICIES */}
      {/* ============================================================ */}
      {activeTab === 'legal' && (
        <div className="space-y-4">
          <div className="p-4 bg-emerald-950/40 rounded-2xl border border-emerald-800/60 text-emerald-200 text-xs space-y-1">
            <h4 className="font-bold text-sm text-emerald-300">Hệ Thống Văn Bản Pháp Lý & Căn Cứ Hoạt Động Sư Phạm</h4>
            <p className="text-slate-300">
              Đối chiếu trực tiếp với các Thông tư hiện hành: Thông tư 15/2026/TT-BGDĐT về Điều lệ trường học, Thông tư 27/2020 (Tiểu học), Thông tư 22/2021 (THCS & THPT), Khung năng lực số giáo viên TT 18/2026 và Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15.
            </p>
          </div>

          <div className="space-y-3">
            {legalRefs.map((leg) => (
              <div key={leg.id} className="bg-[#0d0d12] rounded-2xl border border-slate-800 p-5 shadow-xl space-y-2.5 text-xs">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-emerald-300 bg-emerald-950/80 border border-emerald-800/80 px-2 py-0.5 rounded-md">
                        {leg.documentNumber}
                      </span>
                      <span className="text-[11px] text-slate-400">{leg.issuingAuthority} • Hiệu lực: {leg.effectiveDate}</span>
                    </div>
                    <h4 className="font-bold text-white text-sm mt-1.5">{leg.title}</h4>
                  </div>
                  <span className="text-[10px] bg-indigo-950/80 border border-indigo-800 text-indigo-300 font-bold px-2.5 py-1 rounded-full shrink-0">
                    Đang áp dụng
                  </span>
                </div>

                <p className="text-slate-300 leading-relaxed">{leg.summary}</p>

                {leg.teacherNotes && (
                  <div className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 text-slate-300">
                    <strong className="text-slate-200">Ghi chú chuyên môn:</strong> {leg.teacherNotes}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: UPLOAD FILE */}
      {/* ============================================================ */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d0d12] rounded-2xl shadow-2xl max-w-md w-full border border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-indigo-950/50 to-[#0d0d12]">
              <h3 className="font-bold text-sm text-indigo-300">+ Tải Tài Liệu Lên Kho Học Liệu</h3>
              <button onClick={() => setIsUploadModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <form onSubmit={handleSaveDocument} className="p-5 space-y-3 text-xs">
              <div className="border-2 border-dashed border-indigo-800/80 rounded-xl p-4 text-center bg-indigo-950/20">
                <input
                  type="file"
                  id="fileInputModal"
                  onChange={handleFileSelected}
                  className="hidden"
                />
                <label htmlFor="fileInputModal" className="cursor-pointer block">
                  <Upload className="w-8 h-8 mx-auto text-indigo-400 mb-1" />
                  <span className="font-bold text-indigo-300 block">{fileNameOrig || 'Nhấn để chọn file (PDF, Word, PPT, Ảnh...)'}</span>
                  <span className="text-[10px] text-slate-400">Hỗ trợ lưu trữ trực tiếp trên thiết bị</span>
                </label>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Tên tài liệu *</label>
                <input
                  type="text"
                  required
                  value={uploadName}
                  onChange={(e) => setUploadName(e.target.value)}
                  placeholder="Ví dụ: Phiếu bài tập tuần 12 Toán 7"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-sm text-slate-200 focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Danh mục</label>
                  <select
                    value={uploadCategory}
                    onChange={(e) => setUploadCategory(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-slate-200 focus:border-indigo-500"
                  >
                    <option value="ke_hoach_bai_day">Giáo án / Kế hoạch bài dạy</option>
                    <option value="slide">Slide bài giảng</option>
                    <option value="phieu_hoc_tap">Phiếu học tập</option>
                    <option value="de_kiem_tra">Đề kiểm tra & Ma trận</option>
                    <option value="tai_lieu_tap_huan">Tài liệu tập huấn</option>
                    <option value="mau_bieu">Biểu mẫu</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Môn học</label>
                  <input
                    type="text"
                    value={uploadSubject}
                    onChange={(e) => setUploadSubject(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-slate-200 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
                <button type="button" onClick={() => setIsUploadModalOpen(false)} className="px-4 py-2 font-semibold text-slate-400 hover:text-white rounded-xl">Hủy</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-md shadow-indigo-500/20">Lưu Tài Liệu</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: ADD LEGAL REFERENCE */}
      {/* ============================================================ */}
      {isAddLegalModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d0d12] rounded-2xl shadow-2xl max-w-md w-full border border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-indigo-950/50 to-[#0d0d12]">
              <h3 className="font-bold text-sm text-indigo-300">+ Thêm Văn Bản Pháp Lý Mới</h3>
              <button onClick={() => setIsAddLegalModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <form onSubmit={handleSaveLegal} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Số / Ký hiệu văn bản *</label>
                <input
                  type="text"
                  required
                  value={legalNumber}
                  onChange={(e) => setLegalNumber(e.target.value)}
                  placeholder="Ví dụ: 15/2026/TT-BGDĐT"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-sm text-slate-200 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Tên văn bản / Trích yếu *</label>
                <input
                  type="text"
                  required
                  value={legalTitle}
                  onChange={(e) => setLegalTitle(e.target.value)}
                  placeholder="Ví dụ: Ban hành Điều lệ trường Tiểu học..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-sm text-slate-200 focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Cơ quan ban hành</label>
                  <input
                    type="text"
                    value={legalAuth}
                    onChange={(e) => setLegalAuth(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-slate-200 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Ngày ban hành / Hiệu lực</label>
                  <input
                    type="date"
                    value={legalDate}
                    onChange={(e) => setLegalDate(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-slate-200 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Tóm tắt nội dung cốt lõi</label>
                <textarea
                  rows={3}
                  value={legalSummary}
                  onChange={(e) => setLegalSummary(e.target.value)}
                  placeholder="Điểm mới, quy định nổi bật..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-slate-200 focus:border-indigo-500 placeholder:text-slate-600"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Ghi chú chuyên môn áp dụng</label>
                <textarea
                  rows={2}
                  value={legalNotes}
                  onChange={(e) => setLegalNotes(e.target.value)}
                  placeholder="Áp dụng cho tổ chuyên môn, hồ sơ sổ sách..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-slate-200 focus:border-indigo-500 placeholder:text-slate-600"
                />
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
                <button type="button" onClick={() => setIsAddLegalModalOpen(false)} className="px-4 py-2 font-semibold text-slate-400 hover:text-white rounded-xl">Hủy</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-md shadow-indigo-500/20">Lưu Văn Bản</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
