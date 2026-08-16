/**
 * Types & Data Models for Sổ Tay Giáo Viên Số - Dạy Tốt Mỗi Ngày
 */

export type EducationLevel = 'mam_non' | 'tieu_hoc' | 'thcs' | 'thpt';

export type TeacherRole = 
  | 'giao_vien'
  | 'chu_nhiem'
  | 'bo_mon'
  | 'to_truong'
  | 'to_pho'
  | 'tong_phu_trach'
  | 'phu_trach_clb'
  | 'boi_duong'
  | 'phu_dao'
  | 'khac';

export interface TeacherProfile {
  id: string;
  fullName: string;
  schoolName: string;
  educationLevel: EducationLevel;
  subjects: string[];
  roles: TeacherRole[];
  currentSchoolYear: string;
  startDateWeek1: string; // YYYY-MM-DD
  semester1End: string;
  semester2End: string;
  avatarUrl?: string;
  bio?: string;
  hasCompletedOnboarding?: boolean;
}

export interface Student {
  id: string;
  code: string; // Mã học sinh
  name: string;
  classId: string;
  groupId?: string;
  gender: 'nam' | 'nu' | 'khac';
  birthDate?: string;
  avatarIcon?: string;
  
  // Tiến độ & Động viên tích cực
  growthPoints: number; // Điểm phát triển (tích cực + phục hồi) -> Dùng cho Cây Tiến Bộ
  treeLevel: number; // 0: Hạt giống, 1: Nảy mầm, 2: Cây non, 3: Vươn cành, 4: Nở hoa, 5: Kết trái
  
  // Chỉ số thi đua (nếu bật thi đua)
  rewardPoints: number;
  penaltyPoints: number; // Điểm điều chỉnh trách nhiệm
  recoveryPoints: number; // Điểm phục hồi nhiệm vụ
  
  // Trạng thái & Ghi chú
  badges: string[]; // Danh sách ID huy hiệu đã nhận
  needsSupport?: boolean;
  supportSummary?: string;
  privateNotes?: string;
  
  // Mầm non
  growthJourney?: {
    habit: string;
    communication: string;
    motorSkills: string;
    selfCare: string;
    emotion: string;
  };
  
  createdAt: string;
  updatedAt: string;
}

export interface ClassGroup {
  id: string;
  classId: string;
  name: string; // Tổ 1, Nhóm A...
  leaderStudentId?: string;
  notes?: string;
}

export interface ClassRoom {
  id: string;
  name: string; // 6A1, 10 Lý, Lá 1, 3A...
  grade: string; // 1, 2, ..., 12, Mầm, Chồi, Lá
  subject: string;
  isHomeroom: boolean; // Lớp chủ nhiệm
  schoolYear: string;
  roomNumber?: string;
  rules?: string[];
  notes?: string;
  createdAt: string;
}

export interface LessonSession {
  id: string;
  classId: string;
  subject: string;
  date: string; // YYYY-MM-DD
  sessionNumber?: number; // Tiết 1, 2...
  lessonName: string;
  topic?: string;
  objectives?: string; // Mục tiêu bài dạy
  requiredAchievements?: string; // Yêu cầu cần đạt
  mainActivities?: string;
  materials?: string;
  preNotes?: string;
  postNotes?: string; // Ghi chú phản tư sau tiết
  isCompleted: boolean;
  attachedFileIds?: string[];
  createdAt: string;
}

export type AttendanceStatus = 'present' | 'absent_excused' | 'absent_unexcused' | 'late';

export interface AttendanceRecord {
  id: string;
  classId: string;
  lessonSessionId?: string;
  date: string;
  sessionNumber?: number;
  records: Record<string, AttendanceStatus>; // studentId -> status
  notes?: string;
  createdAt: string;
}

export type ProgressLevel = 
  | 'forming'       // Đang hình thành
  | 'progressing'   // Có tiến bộ
  | 'achieved'      // Đạt mục tiêu
  | 'exceeded'      // Vượt mục tiêu
  | 'needs_support';// Cần hỗ trợ tiếp

export interface ObservationRecord {
  id: string;
  studentId: string;
  classId: string;
  lessonSessionId?: string;
  date: string;
  criteria: string; // Tiêu chí quan sát / Năng lực / Phẩm chất
  level: ProgressLevel;
  evidence: string; // Minh chứng cụ thể
  comments: string; // Lời nhận xét
  strengths?: string; // Điểm làm tốt
  adjustments?: string; // Điểm cần điều chỉnh
  nextStep?: string; // Bước tiếp theo
  isPrivate: boolean; // Riêng tư, không chiếu lên màn hình
  attachedFileIds?: string[];
  createdAt: string;
}

export interface RewardEvent {
  id: string;
  studentId: string;
  classId: string;
  groupId?: string;
  lessonSessionId?: string;
  points: number; // +1 đến +5
  category: string; // Phát biểu, Hợp tác, Tự sửa lỗi, Sáng tạo, Chuẩn bị, Tự học...
  reason: string;
  date: string;
  createdAt: string;
}

export interface AdjustmentEvent {
  id: string;
  studentId: string;
  classId: string;
  lessonSessionId?: string;
  penaltyPoints: number; // Ví dụ: 1, 2 (điểm điều chỉnh)
  behavior: string; // Hành vi trách nhiệm cụ thể
  evidence: string;
  feedback: string;
  recoveryTaskId?: string;
  date: string;
  createdAt: string;
}

export interface RecoveryTask {
  id: string;
  studentId: string;
  adjustmentEventId: string;
  taskTitle: string; // Ví dụ: Hoàn thành bài tập bù, Chuẩn bị bài chu đáo tiết sau
  description: string;
  recoveryPoints: number; // Điểm phục hồi tương ứng (tối đa bằng điểm bị điều chỉnh)
  deadline?: string;
  status: 'pending' | 'completed';
  completedAt?: string;
  createdAt: string;
}

export interface SupportPlan {
  id: string;
  studentId: string;
  studentName: string;
  classId: string;
  issue: string; // Vấn đề học sinh đang vướng
  evidence: string;
  attemptedActions: string; // Điều giáo viên đã thử
  nextSupportMethod: string; // Hình thức hỗ trợ tiếp theo
  reviewDate: string; // Thời gian kiểm tra lại
  partner?: string; // Người phối hợp: Phụ huynh, GVBM, Cán sự
  result?: string;
  status: 'open' | 'resolved';
  resolvedAt?: string;
  createdAt: string;
}

export interface Badge {
  id: string;
  name: string;
  icon: string;
  category: string;
  description: string;
  criteria: string;
  color: string;
}

export interface TeachingIdea {
  id: string;
  title: string;
  subject: string;
  gradeLevel: string;
  topic: string;
  content: string; // Nội dung ý tưởng
  organizationMethod: string; // Cách tổ chức
  durationMinutes: number;
  materialsNeeded: string;
  testedExperience?: string; // Điều đã thử
  results?: string; // Kết quả
  improvementsNeeded?: string; // Điều cần chỉnh
  tags: string[];
  isFavorite: boolean;
  attachedFileIds?: string[];
  createdAt: string;
  updatedAt: string;
}

export type PromptCategory = 
  | 'giao_an'
  | 'slide'
  | 'phieu_hoc_tap'
  | 'tao_de_ma_tran'
  | 'tro_choi'
  | 'mo_phong'
  | 'nhan_xet'
  | 'chu_nhiem'
  | 'phu_huynh'
  | 'bao_cao'
  | 'sang_kien'
  | 'phan_tich_tai_lieu'
  | 'khac';

export interface PromptLibraryItem {
  id: string;
  title: string;
  category: PromptCategory;
  subject?: string;
  gradeLevel?: string;
  promptContent: string;
  placeholders: string[]; // Các biến cần thay, ví dụ: [MÔN], [LỚP], [BÀI HỌC]
  recommendedModel: string; // Gemini 2.5 Flash, ChatGPT...
  notesAndPrivacy: string; // Cảnh báo an toàn dữ liệu học sinh
  testedResult?: string;
  isVerified: boolean; // Đã kiểm chứng hiệu quả
  version: number;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export type FeedbackCategory =
  | 'tien_bo'
  | 'hoan_thanh_tot'
  | 'can_co_gang'
  | 'can_ho_tro'
  | 'hop_tac'
  | 'tu_hoc'
  | 'chu_dong'
  | 'tap_trung'
  | 'phoi_hop_gia_dinh'
  | 'mon_hoc_cu_the';

export interface FeedbackTemplate {
  id: string;
  title: string;
  category: FeedbackCategory;
  educationLevel: EducationLevel | 'all';
  subject?: string;
  templateText: string;
  behaviorDescription: string;
  nextStepRecommendation: string;
  tags: string[];
  isFavorite: boolean;
  createdAt: string;
}

export interface ProfessionalCase {
  id: string;
  title: string;
  date: string;
  context: string; // Bối cảnh
  happenedEvent: string; // Điều đã xảy ra
  involvedParties: string; // Các bên liên quan
  teacherActions: string; // Điều tôi đã làm
  outcome: string; // Kết quả
  lessonLearned: string; // Bài học rút ra
  futureSolution: string; // Nếu gặp lại sẽ làm gì khác
  reusablePhrases?: string; // Mẫu câu sư phạm có thể dùng lại
  privacyLevel: 'private' | 'shareable';
  attachedFileIds?: string[];
  createdAt: string;
}

export interface HomeroomExperience {
  id: string;
  title: string;
  category: 'ne_nep' | 'sinh_hoat' | 'ban_can_su' | 'phu_huynh' | 'ho_tro_hoc_sinh' | 'hoat_dong_tap_the' | 'tinh_huong';
  description: string;
  whatWorked: string; // Điều hiệu quả
  whatDidNotWork: string; // Điều không hiệu quả
  lessons: string; // Bài học kinh nghiệm
  schoolYear: string;
  createdAt: string;
}

export interface TeacherMistakeRecord {
  id: string;
  title: string;
  category: 'ho_so' | 'day_hoc' | 'giao_tiep' | 'kiem_tra_danh_gia' | 'quan_ly_thoi_gian' | 'chu_nhiem' | 'dung_ai' | 'bao_mat_du_lieu' | 'khac';
  whatHappened: string;
  rootCause: string;
  solution: string;
  goldenRuleToRemember: string; // Quy tắc muốn nhớ
  isOvercome: boolean; // Đã khắc phục hay chưa
  createdAt: string;
}

export type ReflectionType = 'post_lesson' | 'end_of_week' | 'end_of_month' | 'end_of_semester' | 'end_of_year';

export interface ReflectionRecord {
  id: string;
  type: ReflectionType;
  date: string;
  schoolYear: string;
  weekNumber?: number;
  monthNumber?: number;
  semester?: '1' | '2';
  
  // Nội dung phản tư phong phú
  whatWorkedWell?: string;
  whatNeedsImprovement?: string;
  studentReactions?: string;
  ideasToTryNext?: string;
  bestPromptOrLesson?: string;
  notableStudentProgress?: string;
  skillImproved?: string;
  majorLessonsLearned?: string[]; // 5 bài học lớn
  thingsToContinue?: string[];
  thingsToReduce?: string[];
  nextGoals?: string[];
  
  createdAt: string;
}

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in_progress' | 'waiting' | 'completed' | 'postponed';

export interface TaskItem {
  id: string;
  title: string;
  description?: string;
  dueDate?: string; // YYYY-MM-DD
  dueTime?: string; // HH:mm
  priority: TaskPriority;
  status: TaskStatus;
  category: 'soan_bai' | 'cham_bai' | 'chu_nhiem' | 'hop_to' | 'ho_so' | 'phu_huynh' | 'tap_huan' | 'khac';
  isRecurring?: boolean;
  recurringPattern?: 'daily' | 'weekly' | 'monthly';
  classId?: string;
  completedAt?: string;
  createdAt: string;
}

export interface CalendarEventItem {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  startTime?: string;
  endTime?: string;
  type: 'teaching' | 'meeting' | 'exam' | 'deadline' | 'homeroom' | 'training' | 'other';
  location?: string;
  classId?: string;
  notes?: string;
  createdAt: string;
}

export type DocumentCategory =
  | 'van_ban_phap_ly'
  | 'ke_hoach_bai_day'
  | 'slide'
  | 'phieu_hoc_tap'
  | 'de_kiem_tra'
  | 'dap_an_ma_tran'
  | 'hoc_lieu'
  | 'hinh_anh'
  | 'video_audio'
  | 'tai_lieu_tap_huan'
  | 'chung_nhan'
  | 'bien_ban'
  | 'chu_nhiem'
  | 'prompt_ai'
  | 'mau_bieu'
  | 'ca_nhan'
  | 'khac';

export interface DocumentItem {
  id: string;
  name: string;
  originalName: string;
  type: string; // MIME type or extension
  sizeBytes: number;
  category: DocumentCategory;
  subject?: string;
  classId?: string;
  topic?: string;
  week?: number;
  semester?: '1' | '2';
  schoolYear: string;
  description?: string;
  tags: string[];
  isFavorite: boolean;
  inTrash: boolean;
  version: number;
  dataUrl?: string; // Base64 / Local blob storage
  createdAt: string;
  updatedAt: string;
}

export interface LegalReference {
  id: string;
  title: string;
  documentNumber: string; // Ví dụ: 15/2026/TT-BGDĐT
  issuingAuthority: string; // Bộ GDĐT, Sở GDĐT, Nhà trường...
  issueDate: string;
  effectiveDate: string;
  applicableLevels: EducationLevel[];
  summary: string;
  status: 'active' | 'superseded' | 'under_review';
  teacherNotes?: string;
  attachedFileId?: string;
}

export interface LessonPlanItem {
  id: string;
  title: string;
  subject: string;
  grade: string;
  classId?: string;
  weekNumber: number;
  durationPeriods: number;
  objectives: string;
  activitiesPlan: string;
  materialsAndTools: string;
  postTeachingNotes?: string;
  isTaught: boolean;
  version: number;
  attachedFileIds?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface AssessmentItem {
  id: string;
  title: string;
  subject: string;
  grade: string;
  classId?: string;
  type: 'frequent' | 'mid_term' | 'end_term' | 'project' | 'rubric';
  assessmentDate: string;
  matrixAndSpecification?: string; // Ma trận & Bản đặc tả
  questionBankSummary?: string;
  rubricCriteria?: Array<{ name: string; maxScore: number; description: string }>;
  attachedFileIds?: string[];
  createdAt: string;
}

export interface ProfessionalDevelopment {
  id: string;
  schoolYear: string;
  annualGoals: string[];
  coreStrengths: string[];
  developmentNeeds: string[];
  digitalCompetencies: Array<{
    area: string; // Theo TT 18/2026/TT-BGDĐT
    level: 'basic' | 'intermediate' | 'advanced' | 'expert';
    evidenceNotes: string;
  }>;
  trainingActivities: Array<{
    title: string;
    organizedBy: string;
    date: string;
    hours: number;
    certificatesAttachedFileId?: string;
    keyTakeaway: string;
  }>;
  peerObservations: Array<{
    teacherName: string;
    subject: string;
    lessonTitle: string;
    date: string;
    goodIdeasLearned: string;
    suggestions: string;
  }>;
  initiativesAndResearch: Array<{
    title: string;
    description: string;
    appliedResults: string;
    status: 'draft' | 'applied' | 'approved';
  }>;
  selfReviewEndYear?: {
    achievements: string;
    challenges: string;
    lessonsCarriedForward: string;
  };
  updatedAt: string;
}

export interface AuditLogItem {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  details: string;
  timestamp: string;
  undoable: boolean;
  undoPayload?: any;
}

export interface AppSettings {
  id?: string;
  enableGamification: boolean; // Bật/tắt điểm thi đua
  safePresentationMode: boolean; // Chế độ trình chiếu an toàn
  treeThresholds: [number, number, number, number, number]; // Ngưỡng điểm cho cây tiến bộ
  pinCode?: string; // Khóa màn hình cục bộ
  isPinLocked?: boolean;
  requirePinOnOpen?: boolean;
  fontSizeScale: 'normal' | 'large' | 'extra_large';
  reduceMotion: boolean;
  anonymizeAiData: boolean;
  currentSchoolYear: string;
}
