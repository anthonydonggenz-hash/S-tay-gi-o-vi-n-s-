import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { 
  Users, 
  Plus, 
  UserPlus, 
  Check, 
  Sparkles, 
  Trophy, 
  HeartHandshake, 
  ShieldCheck, 
  ShieldAlert, 
  Star, 
  TreePine, 
  Award, 
  ChevronRight, 
  Eye, 
  EyeOff, 
  ArrowUpDown, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  HelpCircle, 
  Trash2, 
  Edit3, 
  FileText,
  Search,
  RotateCcw,
  Presentation
} from 'lucide-react';
import { 
  ClassRoom, 
  Student, 
  ClassGroup, 
  AttendanceRecord, 
  ObservationRecord, 
  RewardEvent, 
  AdjustmentEvent, 
  RecoveryTask, 
  SupportPlan, 
  Badge, 
  AppSettings,
  EducationLevel
} from '../types';
import { 
  putItem, 
  bulkPutItems, 
  deleteItemById, 
  STORES, 
  logAudit 
} from '../services/db';
import { INITIAL_BADGES } from '../services/initialData';

interface ClassroomModuleProps {
  educationLevel: EducationLevel;
  settings: AppSettings;
  classes: ClassRoom[];
  students: Student[];
  groups: ClassGroup[];
  observations: ObservationRecord[];
  supportPlans: SupportPlan[];
  recoveryTasks: RecoveryTask[];
  onDataRefresh: () => void;
  selectedStudentIdFromSearch?: string;
}

export const ClassroomModule: React.FC<ClassroomModuleProps> = ({
  educationLevel,
  settings,
  classes = [],
  students = [],
  groups = [],
  observations = [],
  supportPlans = [],
  recoveryTasks = [],
  onDataRefresh = () => {},
  selectedStudentIdFromSearch,
}) => {
  const [selectedClassId, setSelectedClassId] = useState<string>(classes[0]?.id || '');
  const [activeSubTab, setActiveSubTab] = useState<'roster' | 'attendance' | 'garden' | 'groups' | 'supports'>('roster');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudentForDetail, setSelectedStudentForDetail] = useState<Student | null>(
    selectedStudentIdFromSearch ? students.find(s => s.id === selectedStudentIdFromSearch) || null : null
  );

  // Modals
  const [isAddClassModalOpen, setIsAddClassModalOpen] = useState(false);
  const [isAddStudentModalOpen, setIsAddStudentModalOpen] = useState(false);
  const [isPasteBatchModalOpen, setIsPasteBatchModalOpen] = useState(false);
  const [isRewardModalOpen, setIsRewardModalOpen] = useState<Student | null>(null);
  const [isAdjustmentModalOpen, setIsAdjustmentModalOpen] = useState<Student | null>(null);
  const [isObservationModalOpen, setIsObservationModalOpen] = useState<Student | null>(null);
  const [isBadgeModalOpen, setIsBadgeModalOpen] = useState<Student | null>(null);
  const [isRecoveryModalOpen, setIsRecoveryModalOpen] = useState<RecoveryTask | null>(null);

  // Form states
  const [newClassName, setNewClassName] = useState('');
  const [newClassGrade, setNewClassGrade] = useState('7');
  const [newClassSubject, setNewClassSubject] = useState('Toán học');
  const [isNewClassHomeroom, setIsNewClassHomeroom] = useState(false);

  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentCode, setNewStudentCode] = useState('');
  const [newStudentGender, setNewStudentGender] = useState<'nam' | 'nu' | 'khac'>('nam');
  const [newStudentGroup, setNewStudentGroup] = useState('');

  const [batchPastedText, setBatchPastedText] = useState('');

  // Active Class Data
  const currentClass = classes.find((c) => c.id === selectedClassId) || classes[0];
  const currentClassId = currentClass?.id || '';

  const classStudents = students.filter((s) => s.classId === currentClassId);
  const classGroups = groups.filter((g) => g.classId === currentClassId);

  const filteredStudents = classStudents.filter((s) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return s.name.toLowerCase().includes(q) || s.code.toLowerCase().includes(q);
  });

  // Calculate Group Stats
  const groupStats = classGroups.map((g) => {
    const mems = classStudents.filter((s) => s.groupId === g.id);
    const totalGrowth = mems.reduce((acc, s) => acc + s.growthPoints, 0);
    const avgGrowth = mems.length > 0 ? (totalGrowth / mems.length).toFixed(1) : '0';
    return { ...g, memberCount: mems.length, totalGrowth, avgGrowth };
  });

  // Tree Level Details
  const getTreeDetails = (level: number) => {
    switch (level) {
      case 0: return { icon: '🌰', name: 'Hạt giống', desc: 'Sẵn sàng phát triển' };
      case 1: return { icon: '🌱', name: 'Nảy mầm', desc: 'Khởi đầu tích cực' };
      case 2: return { icon: '🌿', name: 'Cây non', desc: 'Chăm chỉ nỗ lực' };
      case 3: return { icon: '🌳', name: 'Vươn cành', desc: 'Vững vàng kiến thức' };
      case 4: return { icon: '🌸', name: 'Nở hoa', desc: 'Tiến bộ vượt trội' };
      case 5: return { icon: '🍎', name: 'Kết trái', desc: 'Tỏa sáng rạng rỡ' };
      default: return { icon: '🌱', name: 'Nảy mầm', desc: 'Đang tiến bộ' };
    }
  };

  // REWARD POINT ACTION (+1..+5)
  const handleGiveReward = async (student: Student, points: number, category: string, reason: string) => {
    const newGrowth = student.growthPoints + points;
    const newReward = student.rewardPoints + points;
    
    // Check tree level thresholds
    const thresholds = settings.treeThresholds || [5, 12, 20, 30, 45];
    let newLevel = 0;
    for (let i = thresholds.length - 1; i >= 0; i--) {
      if (newGrowth >= thresholds[i]) {
        newLevel = i + 1;
        break;
      }
    }

    const updatedStudent: Student = {
      ...student,
      growthPoints: newGrowth,
      rewardPoints: newReward,
      treeLevel: Math.max(student.treeLevel, newLevel),
      updatedAt: new Date().toISOString(),
    };

    const event: RewardEvent = {
      id: `reward-${Date.now()}`,
      studentId: student.id,
      classId: student.classId,
      groupId: student.groupId,
      points,
      category,
      reason,
      date: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
    };

    await putItem(STORES.STUDENTS, updatedStudent);
    await putItem(STORES.REWARD_EVENTS, event);
    await logAudit('Khen thưởng điểm tích cực', 'Student', student.id, `+${points} điểm (${category}) cho ${student.name}`);

    // Trigger celebration confetti!
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.7 },
      colors: ['#22c55e', '#3b82f6', '#f59e0b', '#ec4899'],
    });

    setIsRewardModalOpen(null);
    onDataRefresh();
  };

  // ADJUSTMENT POINT ACTION (-1..-3) with RECOVERY TASK CREATION
  const handleGiveAdjustment = async (
    student: Student, 
    penaltyPoints: number, 
    behavior: string, 
    feedback: string, 
    taskTitle: string, 
    taskDesc: string
  ) => {
    const updatedStudent: Student = {
      ...student,
      penaltyPoints: student.penaltyPoints + penaltyPoints,
      updatedAt: new Date().toISOString(),
    };

    const eventId = `adj-${Date.now()}`;
    const adjEvent: AdjustmentEvent = {
      id: eventId,
      studentId: student.id,
      classId: student.classId,
      penaltyPoints,
      behavior,
      evidence: feedback,
      feedback,
      date: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
    };

    // Auto-create recovery task so student can redeem points!
    const recoveryTaskId = `rec-${Date.now()}`;
    const recoveryTask: RecoveryTask = {
      id: recoveryTaskId,
      studentId: student.id,
      adjustmentEventId: eventId,
      taskTitle: taskTitle.trim() || `Hoàn thành bù nhiệm vụ: ${behavior}`,
      description: taskDesc.trim() || `Cơ hội sửa chữa và phục hồi ${penaltyPoints} điểm trách nhiệm`,
      recoveryPoints: penaltyPoints,
      deadline: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    await putItem(STORES.STUDENTS, updatedStudent);
    await putItem(STORES.ADJUSTMENT_EVENTS, adjEvent);
    await putItem(STORES.RECOVERY_TASKS, recoveryTask);
    await logAudit('Ghi nhận điểm trách nhiệm & tạo nhiệm vụ phục hồi', 'Student', student.id, `-${penaltyPoints} điểm (${behavior}), tạo nhiệm vụ: ${recoveryTask.taskTitle}`);

    setIsAdjustmentModalOpen(null);
    onDataRefresh();
  };

  // COMPLETE RECOVERY TASK
  const handleCompleteRecovery = async (task: RecoveryTask) => {
    const targetStudent = students.find((s) => s.id === task.studentId);
    if (!targetStudent) return;

    const newRecovery = targetStudent.recoveryPoints + task.recoveryPoints;
    const newGrowth = targetStudent.growthPoints + task.recoveryPoints;

    const thresholds = settings.treeThresholds || [5, 12, 20, 30, 45];
    let newLevel = targetStudent.treeLevel;
    for (let i = thresholds.length - 1; i >= 0; i--) {
      if (newGrowth >= thresholds[i]) {
        newLevel = Math.max(newLevel, i + 1);
        break;
      }
    }

    const updatedStudent: Student = {
      ...targetStudent,
      recoveryPoints: newRecovery,
      growthPoints: newGrowth,
      treeLevel: newLevel,
      updatedAt: new Date().toISOString(),
    };

    const updatedTask: RecoveryTask = {
      ...task,
      status: 'completed',
      completedAt: new Date().toISOString(),
    };

    await putItem(STORES.STUDENTS, updatedStudent);
    await putItem(STORES.RECOVERY_TASKS, updatedTask);
    await logAudit('Hoàn thành nhiệm vụ phục hồi', 'RecoveryTask', task.id, `Học sinh ${targetStudent.name} phục hồi +${task.recoveryPoints} điểm`);

    confetti({
      particleCount: 40,
      spread: 50,
      origin: { y: 0.6 },
      colors: ['#9333ea', '#3b82f6', '#10b981'],
    });

    setIsRecoveryModalOpen(null);
    onDataRefresh();
  };

  // ADD BADGE ACTION
  const handleAwardBadge = async (student: Student, badgeId: string) => {
    if (student.badges.includes(badgeId)) return;

    const updated: Student = {
      ...student,
      badges: [...student.badges, badgeId],
      updatedAt: new Date().toISOString(),
    };
    await putItem(STORES.STUDENTS, updated);
    await logAudit('Trao tặng huy hiệu tích cực', 'Student', student.id, `Huy hiệu ID: ${badgeId}`);

    confetti({
      particleCount: 60,
      spread: 70,
      origin: { y: 0.6 },
    });

    setIsBadgeModalOpen(null);
    onDataRefresh();
  };

  // ADD SINGLE STUDENT
  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim()) return;

    const newStudent: Student = {
      id: `student-${Date.now()}`,
      code: newStudentCode.trim() || `HS-${1000 + classStudents.length + 1}`,
      name: newStudentName.trim(),
      classId: currentClassId,
      groupId: newStudentGroup || undefined,
      gender: newStudentGender,
      growthPoints: 0,
      treeLevel: 0,
      rewardPoints: 0,
      penaltyPoints: 0,
      recoveryPoints: 0,
      badges: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await putItem(STORES.STUDENTS, newStudent);
    await logAudit('Thêm học sinh mới', 'Student', newStudent.id, `${newStudent.name} (${currentClass?.name})`);

    setNewStudentName('');
    setNewStudentCode('');
    setIsAddStudentModalOpen(false);
    onDataRefresh();
  };

  // BATCH PASTE STUDENTS
  const handleBatchPasteStudents = async () => {
    if (!batchPastedText.trim()) return;
    const lines = batchPastedText.split('\n').map((l) => l.trim()).filter(Boolean);

    const newStudents: Student[] = lines.map((line, idx) => {
      // Check if line contains tabs or commas (CSV style)
      const parts = line.split(/[,\t]/).map((p) => p.trim());
      const name = parts[0] || line;
      const code = parts[1] || `HS-${1000 + classStudents.length + idx + 1}`;
      const gender = (parts[2]?.toLowerCase() === 'nữ' || parts[2]?.toLowerCase() === 'nu') ? 'nu' : 'nam';

      return {
        id: `student-${Date.now()}-${idx}`,
        code,
        name,
        classId: currentClassId,
        gender,
        growthPoints: 0,
        treeLevel: 0,
        rewardPoints: 0,
        penaltyPoints: 0,
        recoveryPoints: 0,
        badges: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
    });

    await bulkPutItems(STORES.STUDENTS, newStudents);
    await logAudit('Nhập nhanh danh sách học sinh', 'ClassRoom', currentClassId, `Nhập ${newStudents.length} học sinh`);

    setBatchPastedText('');
    setIsPasteBatchModalOpen(false);
    onDataRefresh();
  };

  // CREATE CLASS
  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim()) return;

    const newClass: ClassRoom = {
      id: `class-${Date.now()}`,
      name: newClassName.trim(),
      grade: newClassGrade,
      subject: newClassSubject.trim() || 'Bộ môn',
      isHomeroom: isNewClassHomeroom,
      schoolYear: settings.currentSchoolYear,
      createdAt: new Date().toISOString(),
    };

    await putItem(STORES.CLASSES, newClass);
    await logAudit('Tạo lớp học mới', 'ClassRoom', newClass.id, newClass.name);

    // Auto-create 4 standard groups for this class
    const defaultGroups: ClassGroup[] = [
      { id: `grp-${Date.now()}-1`, classId: newClass.id, name: 'Tổ 1' },
      { id: `grp-${Date.now()}-2`, classId: newClass.id, name: 'Tổ 2' },
      { id: `grp-${Date.now()}-3`, classId: newClass.id, name: 'Tổ 3' },
      { id: `grp-${Date.now()}-4`, classId: newClass.id, name: 'Tổ 4' },
    ];
    await bulkPutItems(STORES.GROUPS, defaultGroups);

    setSelectedClassId(newClass.id);
    setNewClassName('');
    setIsAddClassModalOpen(false);
    onDataRefresh();
  };

  return (
    <div className="space-y-6 pb-12 text-slate-200">
      {/* Class Selector Strip & Actions */}
      <div className="bg-[#0d0d12] rounded-2xl border border-slate-800 p-4 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Class Selection Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-1">
          <div className="flex items-center gap-1.5 font-bold text-xs text-slate-400 uppercase tracking-wider shrink-0 mr-1">
            <Users className="w-4 h-4 text-indigo-400" />
            <span>Lớp:</span>
          </div>

          {classes.map((cls) => {
            const isSelected = cls.id === currentClassId;
            return (
              <button
                key={cls.id}
                onClick={() => setSelectedClassId(cls.id)}
                className={`px-3.5 py-1.5 rounded-xl font-bold text-xs transition shrink-0 flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20 border border-indigo-500/50'
                    : 'bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800'
                }`}
              >
                <span>{cls.name}</span>
                {cls.isHomeroom && (
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-semibold ${isSelected ? 'bg-indigo-500 text-white' : 'bg-amber-950/80 border border-amber-800 text-amber-300'}`}>
                    CN
                  </span>
                )}
              </button>
            );
          })}

          <button
            onClick={() => setIsAddClassModalOpen(true)}
            className="px-2.5 py-1.5 rounded-xl border border-dashed border-slate-700 hover:border-indigo-500 text-slate-400 hover:text-indigo-400 text-xs font-semibold shrink-0 transition flex items-center gap-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>+ Tạo Lớp</span>
          </button>
        </div>

        {/* Right Toolbar Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setIsAddStudentModalOpen(true)}
            className="px-3 py-1.5 bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 font-semibold text-xs rounded-xl border border-indigo-500/30 transition flex items-center gap-1.5"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>+ Thêm Học Sinh</span>
          </button>
          <button
            onClick={() => setIsPasteBatchModalOpen(true)}
            className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold text-xs rounded-xl border border-slate-800 transition flex items-center gap-1.5"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Dán DS / CSV</span>
          </button>
        </div>
      </div>

      {/* Classroom Sub-Navigation */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-2 overflow-x-auto no-scrollbar gap-4">
        <div className="flex items-center gap-2">
          {[
            { id: 'roster', label: `Danh Sách Học Sinh (${classStudents.length})`, icon: Users },
            { id: 'garden', label: 'Khu Vườn Tiến Bộ 🌳', icon: TreePine },
            { id: 'groups', label: `Quản Lý Tổ / Nhóm (${classGroups.length})`, icon: Trophy },
            { id: 'attendance', label: 'Điểm Danh Tiết Học', icon: Clock },
            { id: 'supports', label: `Kế Hoạch Đồng Hành (${supportPlans.filter(sp => sp.classId === currentClassId && sp.status === 'open').length})`, icon: HeartHandshake },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as any)}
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

        {/* Search in class */}
        <div className="relative w-48 shrink-0">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm tên/mã học sinh..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-950 border border-slate-800 text-slate-200 rounded-xl outline-hidden focus:border-indigo-500 placeholder:text-slate-600"
          />
        </div>
      </div>

      {/* ============================================================ */}
      {/* SUBTAB 1: ROSTER & ACTION GRID */}
      {/* ============================================================ */}
      {activeSubTab === 'roster' && (
        <div className="space-y-4">
          {filteredStudents.length === 0 ? (
            <div className="py-16 text-center text-slate-400 bg-[#0d0d12] rounded-2xl border border-dashed border-slate-800">
              <Users className="w-12 h-12 mx-auto text-slate-600 mb-2 stroke-1" />
              <p className="text-sm font-bold text-slate-200">Chưa có học sinh nào trong lớp này</p>
              <p className="text-xs text-slate-400 mt-1">Thầy/Cô hãy thêm từng học sinh hoặc Dán danh sách cả lớp bằng CSV/Excel.</p>
              <div className="flex items-center justify-center gap-2 mt-4">
                <button
                  onClick={() => setIsAddStudentModalOpen(true)}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-md shadow-indigo-500/20"
                >
                  + Thêm Học Sinh
                </button>
                <button
                  onClick={() => setIsPasteBatchModalOpen(true)}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 text-xs font-bold rounded-xl"
                >
                  Dán Danh Sách Nhanh
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {filteredStudents.map((student) => {
                const group = classGroups.find((g) => g.id === student.groupId);
                const treeInfo = getTreeDetails(student.treeLevel);

                return (
                  <div
                    key={student.id}
                    className="bg-[#0d0d12] rounded-2xl border border-slate-800 hover:border-slate-700 p-4 shadow-xl transition space-y-3 relative group"
                  >
                    {/* Student Card Header */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div 
                          onClick={() => setSelectedStudentForDetail(student)}
                          className="w-10 h-10 rounded-xl bg-slate-900 text-indigo-300 flex items-center justify-center font-black text-sm shrink-0 border border-slate-800 cursor-pointer hover:border-indigo-500/50 transition"
                        >
                          {treeInfo.icon}
                        </div>
                        <div className="min-w-0 cursor-pointer" onClick={() => setSelectedStudentForDetail(student)}>
                          <div className="flex items-center gap-1.5">
                            <h4 className="text-sm font-bold text-white truncate">{student.name}</h4>
                            {student.needsSupport && !settings.safePresentationMode && (
                              <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" title="Đang có kế hoạch hỗ trợ" />
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-[11px] text-slate-400">
                            <span>Mã: {student.code}</span>
                            {group && <span>• {group.name}</span>}
                          </div>
                        </div>
                      </div>

                      {/* Tree Badge */}
                      <div className="text-right shrink-0">
                        <span className="text-[11px] font-bold text-emerald-300 bg-emerald-950/60 border border-emerald-800/80 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                          <span>{treeInfo.name}</span>
                        </span>
                        {settings.enableGamification && !settings.safePresentationMode && (
                          <div className="text-[10px] text-slate-500 font-semibold mt-0.5">
                            +{student.growthPoints} điểm
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Badges Strip */}
                    {student.badges.length > 0 && (
                      <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-0.5">
                        {student.badges.map((bId) => {
                          const badge = INITIAL_BADGES.find((b) => b.id === bId);
                          return (
                            <span
                              key={bId}
                              className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-950/80 text-amber-300 border border-amber-800 shrink-0 flex items-center gap-1"
                              title={badge?.description}
                            >
                              <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
                              <span>{badge?.name}</span>
                            </span>
                          );
                        })}
                      </div>
                    )}

                    {/* Action Buttons Row */}
                    <div className="pt-2 border-t border-slate-800 grid grid-cols-4 gap-1 text-center">
                      {/* Reward Button */}
                      <button
                        onClick={() => setIsRewardModalOpen(student)}
                        className="py-1.5 px-1 bg-emerald-950/40 hover:bg-emerald-900/50 text-emerald-300 font-bold text-[11px] rounded-lg border border-emerald-800/60 transition flex items-center justify-center gap-1"
                        title="Khen thưởng điểm tích cực (+1..+5)"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Khen</span>
                      </button>

                      {/* Observation Button */}
                      <button
                        onClick={() => setIsObservationModalOpen(student)}
                        className="py-1.5 px-1 bg-indigo-950/40 hover:bg-indigo-900/50 text-indigo-300 font-bold text-[11px] rounded-lg border border-indigo-800/60 transition flex items-center justify-center gap-1"
                        title="Ghi nhận sự tiến bộ theo năng lực/phẩm chất"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Nhận Xét</span>
                      </button>

                      {/* Badge Award Button */}
                      <button
                        onClick={() => setIsBadgeModalOpen(student)}
                        className="py-1.5 px-1 bg-amber-950/40 hover:bg-amber-900/50 text-amber-300 font-bold text-[11px] rounded-lg border border-amber-800/60 transition flex items-center justify-center gap-1"
                        title="Trao tặng huy hiệu"
                      >
                        <Award className="w-3.5 h-3.5" />
                        <span>Huy Hiệu</span>
                      </button>

                      {/* Responsibility Adjustment (Hidden in Safe Presentation Mode) */}
                      {!settings.safePresentationMode ? (
                        <button
                          onClick={() => setIsAdjustmentModalOpen(student)}
                          className="py-1.5 px-1 bg-slate-900 hover:bg-rose-950/60 text-slate-400 hover:text-rose-300 font-bold text-[11px] rounded-lg border border-slate-800 hover:border-rose-800 transition flex items-center justify-center gap-1"
                          title="Điểm điều chỉnh trách nhiệm & tạo cơ hội phục hồi"
                        >
                          <ShieldAlert className="w-3.5 h-3.5" />
                          <span>Trách Nhiệm</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => setSelectedStudentForDetail(student)}
                          className="py-1.5 px-1 bg-slate-900 text-slate-300 font-bold text-[11px] rounded-lg border border-slate-800 transition flex items-center justify-center gap-1"
                        >
                          <span>Xem Hồ Sơ</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ============================================================ */}
      {/* SUBTAB 2: PROGRESS GARDEN (KHU VƯỜN TIẾN BỘ) */}
      {/* ============================================================ */}
      {activeSubTab === 'garden' && (
        <div className="space-y-4">
          <div className="bg-gradient-to-r from-emerald-950 via-slate-900 to-[#0d0d12] rounded-3xl p-6 text-white border border-slate-800 shadow-2xl space-y-2 relative overflow-hidden">
            <div className="absolute right-0 top-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
            <div className="relative z-10">
              <div className="flex items-center gap-2 font-bold text-emerald-400 text-xs uppercase tracking-wider">
                <TreePine className="w-4 h-4 text-emerald-400" />
                <span>Khu Vườn Tiến Bộ - {currentClass?.name}</span>
              </div>
              <h3 className="text-xl font-black mt-1 text-white">Cùng Nuôi Dưỡng Mầm Xanh Tri Thức</h3>
              <p className="text-xs text-slate-300 max-w-2xl leading-relaxed mt-1">
                Mỗi điểm khen thưởng và nhiệm vụ tự sửa lỗi đều giúp cây lớn lên. Điểm điều chỉnh trách nhiệm <strong>KHÔNG</strong> làm cây lùi cấp. Hãy kiên trì tưới nước mỗi ngày!
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
            {classStudents.map((s) => {
              const tree = getTreeDetails(s.treeLevel);
              return (
                <div
                  key={s.id}
                  onClick={() => setSelectedStudentForDetail(s)}
                  className="bg-[#0d0d12] rounded-2xl border border-slate-800 hover:border-emerald-600/50 p-4 text-center shadow-xl transition cursor-pointer flex flex-col items-center justify-between h-44"
                >
                  <span className="text-3xl sm:text-4xl my-auto animate-bounce duration-1000">{tree.icon}</span>
                  <div>
                    <h5 className="font-bold text-white text-xs truncate max-w-[120px]">{s.name}</h5>
                    <span className="text-[10px] text-emerald-300 font-bold bg-emerald-950/80 px-2 py-0.5 rounded-full border border-emerald-800 mt-1 inline-block">
                      {tree.name}
                    </span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">+{s.growthPoints} điểm</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* SUBTAB 3: GROUPS MANAGEMENT */}
      {/* ============================================================ */}
      {activeSubTab === 'groups' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {groupStats.map((group) => {
              const mems = classStudents.filter((s) => s.groupId === group.id);
              return (
                <div key={group.id} className="bg-[#0d0d12] rounded-2xl border border-slate-800 p-5 shadow-xl space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div>
                      <h4 className="font-bold text-white text-sm">{group.name}</h4>
                      <p className="text-xs text-slate-400">{group.memberCount} Học sinh • Điểm TB: {group.avgGrowth}</p>
                    </div>
                    <span className="text-xs font-bold px-2.5 py-1 bg-amber-950/80 text-amber-300 border border-amber-800 rounded-full">
                      Tổng: +{group.totalGrowth} điểm
                    </span>
                  </div>

                  {mems.length === 0 ? (
                    <p className="text-xs text-slate-500 py-3 italic text-center">Chưa có học sinh nào trong tổ này</p>
                  ) : (
                    <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                      {mems.map((m) => (
                        <div key={m.id} className="p-2 rounded-xl bg-slate-950/80 border border-slate-800/80 flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-200">{m.name}</span>
                          <span className="text-[11px] text-slate-400">+{m.growthPoints} đ</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* SUBTAB 4: ATTENDANCE */}
      {/* ============================================================ */}
      {activeSubTab === 'attendance' && (
        <div className="bg-[#0d0d12] rounded-2xl border border-slate-800 p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-white text-sm">Điểm Danh Tiết Học Hôm Nay ({new Date().toLocaleDateString('vi-VN')})</h3>
              <p className="text-xs text-slate-400">Điểm danh ghi nhận chuyên cần, tuyệt đối không quy đổi thành điểm học tập.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
            {classStudents.map((s) => (
              <div key={s.id} className="p-3 bg-slate-950/80 rounded-xl border border-slate-800 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-200 truncate">{s.name}</span>
                <div className="flex items-center gap-1">
                  <span className="px-2 py-0.5 bg-emerald-950/80 border border-emerald-800 text-emerald-300 font-bold rounded-md text-[10px]">
                    Có mặt
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* SUBTAB 5: PENDING RECOVERIES & SUPPORTS */}
      {/* ============================================================ */}
      {activeSubTab === 'supports' && (
        <div className="space-y-4">
          {/* Recovery Tasks List */}
          <div className="bg-[#0d0d12] rounded-2xl border border-slate-800 p-5 shadow-xl space-y-3">
            <div className="flex items-center gap-2">
              <RotateCcw className="w-5 h-5 text-indigo-400" />
              <div>
                <h4 className="font-bold text-white text-sm">Nhiệm Vụ Phục Hồi Điểm & Cơ Hội Tự Sửa Lỗi</h4>
                <p className="text-xs text-slate-400">Học sinh hoàn thành nhiệm vụ để phục hồi điểm và rèn luyện tính trách nhiệm.</p>
              </div>
            </div>

            {recoveryTasks.filter(rt => rt.status === 'pending').length === 0 ? (
              <p className="text-xs text-slate-500 py-6 text-center">Không có nhiệm vụ phục hồi nào đang chờ xử lý.</p>
            ) : (
              <div className="space-y-2">
                {recoveryTasks.filter(rt => rt.status === 'pending').map((task) => {
                  const student = students.find(s => s.id === task.studentId);
                  return (
                    <div key={task.id} className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 flex items-center justify-between gap-3 text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white">{student?.name}</span>
                          <span className="text-[10px] bg-indigo-950/80 border border-indigo-800 text-indigo-300 px-2 py-0.2 rounded-full font-semibold">
                            +{task.recoveryPoints} Điểm phục hồi
                          </span>
                        </div>
                        <p className="text-slate-300 font-medium mt-0.5">{task.taskTitle}</p>
                        <p className="text-[11px] text-slate-500">{task.description}</p>
                      </div>
                      <button
                        onClick={() => handleCompleteRecovery(task)}
                        className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg shrink-0 transition shadow-md shadow-indigo-500/20"
                      >
                        Xác Nhận Hoàn Thành
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: REWARD STUDENT (+1..+5) */}
      {/* ============================================================ */}
      {isRewardModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d0d12] rounded-2xl shadow-2xl max-w-md w-full border border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-emerald-950/50 to-[#0d0d12]">
              <div className="flex items-center gap-2 text-emerald-300">
                <Sparkles className="w-5 h-5 text-emerald-400" />
                <h3 className="font-bold text-sm">Ghi Nhận Động Viên Tích Cực: {isRewardModalOpen.name}</h3>
              </div>
              <button onClick={() => setIsRewardModalOpen(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1.5">Chọn nhóm hành vi biểu dương:</label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { cat: 'Phát biểu', pts: 1, desc: 'Xung phong phát biểu xây dựng bài' },
                    { cat: 'Hợp tác nhóm', pts: 2, desc: 'Tích cực hỗ trợ bạn bè hoàn thành mục tiêu' },
                    { cat: 'Sáng tạo', pts: 2, desc: 'Đưa ra ý tưởng mới, góc nhìn độc đáo' },
                    { cat: 'Tự sửa lỗi', pts: 3, desc: 'Lắng nghe góp ý, hoàn thành bài bổ sung' },
                    { cat: 'Chuẩn bị bài', pts: 1, desc: 'Đọc trước bài chu đáo, mang đủ đồ dùng' },
                    { cat: 'Tiến bộ vượt bậc', pts: 3, desc: 'Nỗ lực bứt phá so với tuần trước' },
                  ].map((item) => (
                    <button
                      key={item.cat}
                      type="button"
                      onClick={() => handleGiveReward(isRewardModalOpen, item.pts, item.cat, item.desc)}
                      className="p-2.5 rounded-xl border border-slate-800 hover:border-emerald-500 bg-slate-950/80 hover:bg-emerald-950/30 text-left transition"
                    >
                      <div className="flex items-center justify-between font-bold text-white">
                        <span>{item.cat}</span>
                        <span className="text-emerald-400 font-extrabold">+{item.pts}đ</span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-0.5">{item.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: RESPONSIBILITY ADJUSTMENT & RECOVERY TASK */}
      {/* ============================================================ */}
      {isAdjustmentModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d0d12] rounded-2xl shadow-2xl max-w-md w-full border border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-amber-950/50 to-[#0d0d12]">
              <div className="flex items-center gap-2 text-amber-300">
                <ShieldAlert className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-sm">Điểm Trách Nhiệm & Cơ Hội Phục Hồi</h3>
              </div>
              <button onClick={() => setIsAdjustmentModalOpen(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <div className="p-3 bg-amber-950/40 border border-amber-800/60 rounded-xl text-[11px] text-amber-200">
                <strong>Nguyên tắc sư phạm:</strong> Tuyệt đối không trừ điểm vì làm bài sai hay tiếp thu chậm. Sau mỗi điều chỉnh trách nhiệm, hệ thống tự động tạo <strong>Nhiệm vụ phục hồi</strong> để học sinh sửa sai!
              </div>

              <div className="space-y-2">
                {[
                  { beh: 'Chưa chuẩn bị bài', pts: 1, task: 'Chuẩn bị bài đầy đủ vào tiết sau' },
                  { beh: 'Thiếu bài tập về nhà', pts: 2, task: 'Hoàn thành bài tập bù trước thứ 6' },
                  { beh: 'Mất tập trung / Làm việc riêng', pts: 1, task: 'Ghi chép đầy đủ nội dung bài học' },
                  { beh: 'Giao tiếp thiếu chuẩn mực', pts: 2, task: 'Chia sẻ lời cảm ơn và hợp tác tích cực trong nhóm' },
                ].map((item) => (
                  <button
                    key={item.beh}
                    type="button"
                    onClick={() => handleGiveAdjustment(
                      isAdjustmentModalOpen, 
                      item.pts, 
                      item.beh, 
                      `Cần khắc phục: ${item.beh}`, 
                      item.task, 
                      'Hoàn thành để phục hồi điểm trách nhiệm'
                    )}
                    className="w-full p-2.5 rounded-xl border border-slate-800 hover:border-amber-500 bg-slate-950/80 hover:bg-amber-950/30 text-left transition flex items-center justify-between"
                  >
                    <div>
                      <span className="font-bold text-white block">{item.beh}</span>
                      <span className="text-[10px] text-indigo-400 font-semibold">Nhiệm vụ: {item.task}</span>
                    </div>
                    <span className="font-bold text-amber-400 text-xs shrink-0">-{item.pts}đ</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: AWARD BADGE */}
      {/* ============================================================ */}
      {isBadgeModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d0d12] rounded-2xl shadow-2xl max-w-lg w-full border border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-amber-950/50 to-[#0d0d12]">
              <div className="flex items-center gap-2 text-amber-300">
                <Award className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-sm">Trao Tặng Huy Hiệu Cho: {isBadgeModalOpen.name}</h3>
              </div>
              <button onClick={() => setIsBadgeModalOpen(null)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <div className="p-5 space-y-3 max-h-96 overflow-y-auto text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {INITIAL_BADGES.map((b) => {
                  const hasBadge = isBadgeModalOpen.badges.includes(b.id);
                  return (
                    <button
                      key={b.id}
                      disabled={hasBadge}
                      onClick={() => handleAwardBadge(isBadgeModalOpen, b.id)}
                      className={`p-3 rounded-xl border text-left transition flex items-start gap-2.5 ${
                        hasBadge 
                          ? 'bg-slate-950/40 border-slate-900 opacity-40 cursor-not-allowed' 
                          : 'bg-slate-950/80 hover:border-amber-500/60 hover:bg-amber-950/20 border-slate-800 shadow-xs'
                      }`}
                    >
                      <Star className={`w-4 h-4 shrink-0 mt-0.5 ${hasBadge ? 'text-slate-600' : 'text-amber-400 fill-amber-400'}`} />
                      <div>
                        <span className="font-bold text-white block text-xs">{b.name}</span>
                        <p className="text-[10px] text-slate-400 mt-0.5">{b.description}</p>
                        {hasBadge && <span className="text-[9px] text-slate-500 font-bold block mt-1">ĐÃ NHẬN</span>}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: ADD SINGLE STUDENT */}
      {/* ============================================================ */}
      {isAddStudentModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d0d12] rounded-2xl shadow-2xl max-w-md w-full border border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-indigo-950/50 to-[#0d0d12]">
              <div className="flex items-center gap-2 text-indigo-300">
                <UserPlus className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-sm">Thêm Học Sinh Mới vào {currentClass?.name}</h3>
              </div>
              <button onClick={() => setIsAddStudentModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleAddStudent} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Họ và tên học sinh *</label>
                <input
                  type="text"
                  required
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                  placeholder="Ví dụ: Nguyễn Gia Huy"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-sm text-slate-200 focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Mã học sinh (Tự sinh)</label>
                  <input
                    type="text"
                    value={newStudentCode}
                    onChange={(e) => setNewStudentCode(e.target.value)}
                    placeholder={`HS-${1000 + classStudents.length + 1}`}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-slate-200 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Giới tính</label>
                  <select
                    value={newStudentGender}
                    onChange={(e) => setNewStudentGender(e.target.value as any)}
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-slate-200 focus:border-indigo-500"
                  >
                    <option value="nam">Nam</option>
                    <option value="nu">Nữ</option>
                    <option value="khac">Khác</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-300 mb-1">Phân tổ / nhóm</label>
                <select
                  value={newStudentGroup}
                  onChange={(e) => setNewStudentGroup(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-slate-200 focus:border-indigo-500"
                >
                  <option value="">-- Chưa phân tổ --</option>
                  {classGroups.map((g) => (
                    <option key={g.id} value={g.id}>{g.name}</option>
                  ))}
                </select>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddStudentModalOpen(false)}
                  className="px-3.5 py-2 text-slate-400 hover:text-white hover:bg-slate-900 font-semibold rounded-xl"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-md shadow-indigo-500/20"
                >
                  Thêm Học Sinh
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: BATCH PASTE STUDENTS */}
      {/* ============================================================ */}
      {isPasteBatchModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d0d12] rounded-2xl shadow-2xl max-w-lg w-full border border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-slate-900 to-[#0d0d12]">
              <div className="flex items-center gap-2 text-indigo-300">
                <FileText className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-sm">Dán Danh Sách Học Sinh (CSV / Excel)</h3>
              </div>
              <button onClick={() => setIsPasteBatchModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <p className="text-slate-400">
                Thầy/Cô chỉ cần copy danh sách từ Excel/Word và dán vào đây (Mỗi học sinh một dòng):
              </p>
              <textarea
                rows={6}
                value={batchPastedText}
                onChange={(e) => setBatchPastedText(e.target.value)}
                placeholder="Nguyễn Văn A&#10;Trần Thị B, HS-102, Nữ&#10;Lê Văn C"
                className="w-full p-3 font-mono text-xs bg-slate-950 border border-slate-800 text-slate-200 rounded-xl outline-hidden focus:border-indigo-500 placeholder:text-slate-600"
              />

              <div className="pt-2 border-t border-slate-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsPasteBatchModalOpen(false)}
                  className="px-4 py-2 text-slate-400 hover:text-white hover:bg-slate-900 font-semibold rounded-xl"
                >
                  Hủy
                </button>
                <button
                  type="button"
                  disabled={!batchPastedText.trim()}
                  onClick={handleBatchPasteStudents}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-md shadow-indigo-500/20 disabled:opacity-50"
                >
                  Nạp Danh Sách
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL: CREATE CLASS */}
      {/* ============================================================ */}
      {isAddClassModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d0d12] rounded-2xl shadow-2xl max-w-md w-full border border-slate-800 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-indigo-950/50 to-[#0d0d12]">
              <div className="flex items-center gap-2 text-indigo-300">
                <Users className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-sm">Tạo Lớp Học Mới</h3>
              </div>
              <button onClick={() => setIsAddClassModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleCreateClass} className="p-5 space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-300 mb-1">Tên lớp *</label>
                <input
                  type="text"
                  required
                  value={newClassName}
                  onChange={(e) => setNewClassName(e.target.value)}
                  placeholder="Ví dụ: 7A3 hoặc Lớp Chồi 1"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-sm text-slate-200 focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Khối lớp</label>
                  <input
                    type="text"
                    value={newClassGrade}
                    onChange={(e) => setNewClassGrade(e.target.value)}
                    placeholder="7, 10, Lá..."
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-slate-200 focus:border-indigo-500"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-300 mb-1">Môn giảng dạy</label>
                  <input
                    type="text"
                    value={newClassSubject}
                    onChange={(e) => setNewClassSubject(e.target.value)}
                    placeholder="Toán học..."
                    className="w-full px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl outline-hidden text-slate-200 focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isHomeroomCheck"
                  checked={isNewClassHomeroom}
                  onChange={(e) => setIsNewClassHomeroom(e.target.checked)}
                  className="w-4 h-4 text-indigo-600 rounded bg-slate-950 border-slate-800"
                />
                <label htmlFor="isHomeroomCheck" className="font-semibold text-slate-300 cursor-pointer">
                  Đây là lớp Thầy/Cô làm Giáo viên Chủ nhiệm (GVCN)
                </label>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddClassModalOpen(false)}
                  className="px-3.5 py-2 text-slate-400 hover:text-white hover:bg-slate-900 font-semibold rounded-xl"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl shadow-md shadow-indigo-500/20"
                >
                  Tạo Lớp Học
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MODAL / DRAWER: STUDENT DETAIL PROFILE */}
      {/* ============================================================ */}
      {selectedStudentForDetail && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d0d12] rounded-3xl shadow-2xl max-w-xl w-full border border-slate-800 overflow-hidden flex flex-col max-h-[85vh] animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="p-6 bg-gradient-to-br from-indigo-950 via-slate-900 to-[#0d0d12] text-white border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-slate-900 border border-slate-700 flex items-center justify-center text-2xl">
                  {getTreeDetails(selectedStudentForDetail.treeLevel).icon}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">{selectedStudentForDetail.name}</h3>
                  <p className="text-xs text-indigo-300">
                    Mã số: {selectedStudentForDetail.code} • Cây tiến bộ: {getTreeDetails(selectedStudentForDetail.treeLevel).name}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedStudentForDetail(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                ✕
              </button>
            </div>

            {/* Body Details */}
            <div className="p-6 overflow-y-auto space-y-4 text-xs flex-1">
              {/* Point Metrics */}
              <div className="grid grid-cols-4 gap-2 text-center">
                <div className="bg-emerald-950/40 p-2.5 rounded-xl border border-emerald-800/60">
                  <span className="text-emerald-400 font-extrabold text-base">+{selectedStudentForDetail.rewardPoints}</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Khen thưởng</span>
                </div>
                <div className="bg-indigo-950/40 p-2.5 rounded-xl border border-indigo-800/60">
                  <span className="text-indigo-300 font-extrabold text-base">+{selectedStudentForDetail.recoveryPoints}</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Phục hồi</span>
                </div>
                <div className="bg-amber-950/40 p-2.5 rounded-xl border border-amber-800/60">
                  <span className="text-amber-400 font-extrabold text-base">-{selectedStudentForDetail.penaltyPoints}</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Trách nhiệm</span>
                </div>
                <div className="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                  <span className="text-white font-extrabold text-base">+{selectedStudentForDetail.growthPoints}</span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">Phát triển</span>
                </div>
              </div>

              {/* Private Notes (hidden in Safe Presentation Mode) */}
              {!settings.safePresentationMode && selectedStudentForDetail.privateNotes && (
                <div className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 space-y-1">
                  <span className="font-bold text-slate-300 block">Ghi chú riêng tư của giáo viên:</span>
                  <p className="text-slate-400">{selectedStudentForDetail.privateNotes}</p>
                </div>
              )}

              {/* Badges */}
              <div>
                <span className="font-bold text-slate-300 block mb-1.5">Huy hiệu đã đạt được:</span>
                {selectedStudentForDetail.badges.length === 0 ? (
                  <p className="text-slate-500 italic">Chưa nhận huy hiệu nào.</p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedStudentForDetail.badges.map((bId) => {
                      const badge = INITIAL_BADGES.find((b) => b.id === bId);
                      return (
                        <div key={bId} className="px-3 py-1 bg-amber-950/80 border border-amber-800 rounded-lg flex items-center gap-1.5 text-amber-300 font-bold">
                          <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                          <span>{badge?.name}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 bg-slate-950 border-t border-slate-800 text-right">
              <button
                onClick={() => setSelectedStudentForDetail(null)}
                className="px-5 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-700 font-bold text-slate-200 rounded-xl text-xs"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
