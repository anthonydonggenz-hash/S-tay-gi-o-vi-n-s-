import { 
  TeacherProfile, 
  ClassRoom, 
  Student, 
  ClassGroup, 
  LessonSession, 
  AttendanceRecord, 
  ObservationRecord, 
  RewardEvent, 
  AdjustmentEvent, 
  RecoveryTask, 
  SupportPlan, 
  TeachingIdea, 
  PromptLibraryItem, 
  FeedbackTemplate, 
  ProfessionalCase, 
  HomeroomExperience, 
  TeacherMistakeRecord, 
  ReflectionRecord, 
  TaskItem, 
  CalendarEventItem, 
  DocumentItem, 
  LegalReference, 
  LessonPlanItem, 
  AssessmentItem, 
  ProfessionalDevelopment, 
  AuditLogItem, 
  AppSettings,
  EducationLevel
} from '../types';
import { 
  DEFAULT_APP_SETTINGS, 
  INITIAL_LEGAL_REFERENCES, 
  INITIAL_FEEDBACK_TEMPLATES, 
  INITIAL_PROMPT_LIBRARY 
} from './initialData';

const DB_NAME = 'SoTayGiaoVienSo_DB';
const DB_VERSION = 1;

export const STORES = {
  PROFILE: 'teacher_profile',
  TEACHER_PROFILE: 'teacher_profile',
  CLASSES: 'classes',
  STUDENTS: 'students',
  GROUPS: 'groups',
  LESSON_SESSIONS: 'lesson_sessions',
  ATTENDANCE: 'attendance',
  OBSERVATIONS: 'observations',
  REWARD_EVENTS: 'reward_events',
  ADJUSTMENT_EVENTS: 'adjustment_events',
  RECOVERY_TASKS: 'recovery_tasks',
  SUPPORT_PLANS: 'support_plans',
  TEACHING_IDEAS: 'teaching_ideas',
  PROMPT_LIBRARY: 'prompt_library',
  FEEDBACK_TEMPLATES: 'feedback_templates',
  PROFESSIONAL_CASES: 'professional_cases',
  HOMEROOM_EXPERIENCES: 'homeroom_experiences',
  MISTAKE_RECORDS: 'mistake_records',
  TEACHER_MISTAKES: 'mistake_records',
  REFLECTION_RECORDS: 'reflection_records',
  TASKS: 'tasks',
  CALENDAR_EVENTS: 'calendar_events',
  DOCUMENTS: 'documents',
  LEGAL_REFERENCES: 'legal_references',
  LESSON_PLANS: 'lesson_plans',
  ASSESSMENTS: 'assessments',
  PROFESSIONAL_DEV: 'professional_development',
  AUDIT_LOGS: 'audit_logs',
  SETTINGS: 'app_settings',
} as const;

type StoreName = typeof STORES[keyof typeof STORES];

let dbInstance: IDBDatabase | null = null;

export async function initDatabase(): Promise<void> {
  await getDB();
  await getAppSettings();
  await seedInitialSystemData();
}

export async function getDB(): Promise<IDBDatabase> {
  if (dbInstance) return dbInstance;

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      
      Object.values(STORES).forEach((store) => {
        if (!db.objectStoreNames.contains(store)) {
          db.createObjectStore(store, { keyPath: 'id' });
        }
      });
    };

    request.onsuccess = (event) => {
      dbInstance = (event.target as IDBOpenDBRequest).result;
      resolve(dbInstance);
    };

    request.onerror = (event) => {
      console.error('IndexedDB open error:', event);
      reject((event.target as IDBOpenDBRequest).error);
    };
  });
}

// Generic Operations
export async function getAllItems<T>(storeName: StoreName): Promise<T[]> {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.getAll();
      req.onsuccess = () => resolve((req.result as T[]) || []);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn(`Fallback for getAll on ${storeName}:`, err);
    const fallback = localStorage.getItem(`stgv_${storeName}`);
    return fallback ? JSON.parse(fallback) : [];
  }
}

export async function getItemById<T>(storeName: StoreName, id: string): Promise<T | null> {
  try {
    const db = await getDB();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const req = store.get(id);
      req.onsuccess = () => resolve((req.result as T) || null);
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    const items = await getAllItems<T & { id: string }>(storeName);
    return items.find((i) => i.id === id) || null;
  }
}

export async function putItem<T extends { id: string }>(storeName: StoreName, item: T): Promise<T> {
  try {
    const db = await getDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const req = store.put(item);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    console.warn(`Fallback put on ${storeName}:`, err);
    const current = await getAllItems<T>(storeName);
    const index = current.findIndex((i: any) => i.id === item.id);
    if (index >= 0) current[index] = item;
    else current.push(item);
    localStorage.setItem(`stgv_${storeName}`, JSON.stringify(current));
  }
  return item;
}

export async function bulkPutItems<T extends { id: string }>(storeName: StoreName, items: T[]): Promise<void> {
  try {
    const db = await getDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      items.forEach((item) => store.put(item));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch (err) {
    console.warn(`Fallback bulk put on ${storeName}:`, err);
    localStorage.setItem(`stgv_${storeName}`, JSON.stringify(items));
  }
}

export async function deleteItemById(storeName: StoreName, id: string): Promise<void> {
  try {
    const db = await getDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const req = store.delete(id);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    const current = await getAllItems<{ id: string }>(storeName);
    const filtered = current.filter((i) => i.id !== id);
    localStorage.setItem(`stgv_${storeName}`, JSON.stringify(filtered));
  }
}

export async function clearStore(storeName: StoreName): Promise<void> {
  try {
    const db = await getDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      const req = store.clear();
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch (err) {
    localStorage.removeItem(`stgv_${storeName}`);
  }
}

// Log an audit trail item
export async function logAudit(
  action: string, 
  entityType: string, 
  entityId: string, 
  details: string, 
  undoable: boolean = false, 
  undoPayload?: any
): Promise<void> {
  const log: AuditLogItem = {
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    action,
    entityType,
    entityId,
    details,
    timestamp: new Date().toISOString(),
    undoable,
    undoPayload,
  };
  await putItem(STORES.AUDIT_LOGS, log);
}

// App Settings & Profile helpers
export async function getAppSettings(): Promise<AppSettings> {
  const item = await getItemById<AppSettings & { id: string }>(STORES.SETTINGS, 'current_settings');
  if (!item) {
    const init = { ...DEFAULT_APP_SETTINGS, id: 'current_settings' };
    await putItem(STORES.SETTINGS, init);
    return init;
  }
  return item;
}

export async function saveAppSettings(settings: Partial<AppSettings>): Promise<AppSettings> {
  const current = await getAppSettings();
  const updated: AppSettings & { id: string } = {
    ...current,
    ...settings,
    id: 'current_settings',
  };
  await putItem(STORES.SETTINGS, updated);
  return updated;
}

export async function getTeacherProfile(): Promise<TeacherProfile | null> {
  const item = await getItemById<TeacherProfile & { id: string }>(STORES.PROFILE, 'current_teacher');
  return item;
}

export async function saveTeacherProfile(profile: TeacherProfile): Promise<TeacherProfile> {
  const item = { ...profile, id: 'current_teacher' };
  await putItem(STORES.PROFILE, item);
  await logAudit('Lưu hồ sơ giáo viên', 'TeacherProfile', profile.id, `Cập nhật thông tin: ${profile.fullName} (${profile.schoolName})`);
  return profile;
}

// Seed default reference data if missing
export async function seedInitialSystemData(): Promise<void> {
  const existingLegals = await getAllItems<LegalReference>(STORES.LEGAL_REFERENCES);
  if (existingLegals.length === 0) {
    await bulkPutItems(STORES.LEGAL_REFERENCES, INITIAL_LEGAL_REFERENCES);
  }

  const existingPrompts = await getAllItems<PromptLibraryItem>(STORES.PROMPT_LIBRARY);
  if (existingPrompts.length === 0) {
    await bulkPutItems(STORES.PROMPT_LIBRARY, INITIAL_PROMPT_LIBRARY);
  }

  const existingFeedbacks = await getAllItems<FeedbackTemplate>(STORES.FEEDBACK_TEMPLATES);
  if (existingFeedbacks.length === 0) {
    await bulkPutItems(STORES.FEEDBACK_TEMPLATES, INITIAL_FEEDBACK_TEMPLATES);
  }
}

// Backup & Restore Utilities
export interface BackupDataPackage {
  app: string;
  version: string;
  exportedAt: string;
  metadata: {
    teacherName: string;
    schoolName: string;
    schoolYear: string;
    classesCount: number;
    studentsCount: number;
    documentsCount: number;
    notesCount: number;
    promptsCount: number;
  };
  data: Record<string, any[]>;
}

export async function exportFullDatabase(): Promise<BackupDataPackage> {
  const profile = await getTeacherProfile();
  const classes = await getAllItems<ClassRoom>(STORES.CLASSES);
  const students = await getAllItems<Student>(STORES.STUDENTS);
  const documents = await getAllItems<DocumentItem>(STORES.DOCUMENTS);
  const ideas = await getAllItems<TeachingIdea>(STORES.TEACHING_IDEAS);
  const prompts = await getAllItems<PromptLibraryItem>(STORES.PROMPT_LIBRARY);

  const data: Record<string, any[]> = {};
  for (const storeName of Object.values(STORES)) {
    data[storeName] = await getAllItems(storeName);
  }

  const backupPackage: BackupDataPackage = {
    app: 'Sổ Tay Giáo Viên Số - Dạy Tốt Mỗi Ngày',
    version: '1.0.0',
    exportedAt: new Date().toISOString(),
    metadata: {
      teacherName: profile?.fullName || 'Chưa thiết lập',
      schoolName: profile?.schoolName || 'Chưa thiết lập',
      schoolYear: profile?.currentSchoolYear || '2025 - 2026',
      classesCount: classes.length,
      studentsCount: students.length,
      documentsCount: documents.length,
      notesCount: ideas.length,
      promptsCount: prompts.length,
    },
    data,
  };

  await logAudit('Sao lưu toàn bộ', 'Database', 'all', `Xuất file backup dữ liệu (${classes.length} lớp, ${students.length} học sinh)`);
  return backupPackage;
}

export async function restoreDatabaseFromBackup(backup: BackupDataPackage): Promise<boolean> {
  if (!backup || !backup.data || typeof backup.data !== 'object') {
    throw new Error('Định dạng tệp sao lưu không hợp lệ.');
  }

  for (const [storeName, items] of Object.entries(backup.data)) {
    if (Object.values(STORES).includes(storeName as StoreName) && Array.isArray(items)) {
      await clearStore(storeName as StoreName);
      if (items.length > 0) {
        await bulkPutItems(storeName as StoreName, items);
      }
    }
  }

  await logAudit('Khôi phục dữ liệu', 'Database', 'all', `Khôi phục từ bản sao lưu ngày ${backup.exportedAt}`);
  return true;
}

// Generate Realistic Sample Demo Data for Teachers wanting to explore
export async function seedSampleDemoData(level: EducationLevel): Promise<void> {
  const profile: TeacherProfile = {
    id: 'demo-teacher',
    fullName: level === 'mam_non' ? 'Cô Nguyễn Thu Thảo' : 'Thầy Trần Minh Hoàng',
    schoolName: level === 'mam_non' 
      ? 'Trường Mầm non Hoa Hướng Dương' 
      : level === 'tieu_hoc' 
      ? 'Trường Tiểu học Chu Văn An' 
      : level === 'thcs' 
      ? 'Trường THCS Lê Quý Đôn' 
      : 'Trường THPT Chuyên Nguyễn Huệ',
    educationLevel: level,
    subjects: level === 'mam_non' ? ['Chăm sóc & Giáo dục Trẻ'] : level === 'tieu_hoc' ? ['Toán', 'Tiếng Việt'] : ['Toán học', 'Tin học'],
    roles: ['giao_vien', 'chu_nhiem', 'to_truong'],
    currentSchoolYear: '2025 - 2026',
    startDateWeek1: '2025-09-05',
    semester1End: '2026-01-15',
    semester2End: '2026-05-25',
    bio: 'Giáo viên luôn tâm huyết với phương pháp dạy học phát triển phẩm chất và năng lực, ứng dụng công nghệ và AI vì sự tiến bộ của từng học sinh.',
  };
  await saveTeacherProfile(profile);

  // Class 1 (Homeroom)
  const class1Id = 'class-demo-1';
  const class1: ClassRoom = {
    id: class1Id,
    name: level === 'mam_non' ? 'Lớp Lá 1 (5-6 tuổi)' : level === 'tieu_hoc' ? 'Lớp 4A1' : level === 'thcs' ? 'Lớp 7A2' : 'Lớp 10A1',
    grade: level === 'mam_non' ? 'Lá' : level === 'tieu_hoc' ? '4' : level === 'thcs' ? '7' : '10',
    subject: level === 'mam_non' ? 'Phát triển toàn diện' : 'Toán học',
    isHomeroom: true,
    schoolYear: '2025 - 2026',
    roomNumber: 'Phòng 204',
    rules: [
      'Lắng nghe và tôn trọng ý kiến của Thầy Cô và các bạn',
      'Chủ động chuẩn bị bài và tích cực làm việc nhóm',
      'Dũng cảm nhận lỗi và kiên trì khắc phục',
      'Giữ gìn vệ sinh và bảo quản tài sản chung',
    ],
    notes: 'Lớp học sôi nổi, tinh thần đoàn kết tốt, nhiều học sinh có tư duy sáng tạo.',
    createdAt: new Date().toISOString(),
  };

  // Class 2 (Subject teaching)
  const class2Id = 'class-demo-2';
  const class2: ClassRoom = {
    id: class2Id,
    name: level === 'mam_non' ? 'Lớp Chồi 2 (4-5 tuổi)' : level === 'tieu_hoc' ? 'Lớp 4A3' : level === 'thcs' ? 'Lớp 7A4' : 'Lớp 10A3',
    grade: level === 'mam_non' ? 'Chồi' : level === 'tieu_hoc' ? '4' : level === 'thcs' ? '7' : '10',
    subject: level === 'mam_non' ? 'Khám phá khoa học' : 'Toán học',
    isHomeroom: false,
    schoolYear: '2025 - 2026',
    roomNumber: 'Phòng 206',
    rules: ['Trật tự, chú ý nghe giảng', 'Làm bài tập đầy đủ'],
    createdAt: new Date().toISOString(),
  };

  await bulkPutItems(STORES.CLASSES, [class1, class2]);

  // Groups for Class 1
  const groups: ClassGroup[] = [
    { id: 'group-1', classId: class1Id, name: 'Tổ 1 - Sáng Tạo', notes: 'Tổ trưởng gương mẫu, hoạt động sôi nổi' },
    { id: 'group-2', classId: class1Id, name: 'Tổ 2 - Đoàn Kết', notes: 'Các thành viên rất tích cực hỗ trợ nhau' },
    { id: 'group-3', classId: class1Id, name: 'Tổ 3 - Kiên Trì', notes: 'Chăm chỉ, hoàn thành bài tập nhóm nhanh' },
    { id: 'group-4', classId: class1Id, name: 'Tổ 4 - Tự Tin', notes: 'Kỹ năng thuyết trình và phản biện rất tốt' },
  ];
  await bulkPutItems(STORES.GROUPS, groups);

  // Sample Students for Class 1
  const sampleNames = [
    { name: 'Nguyễn Hải Đăng', gender: 'nam' as const, group: 'group-1', points: 18, level: 2, badges: ['badge-cham-chi', 'badge-sang-tao'] },
    { name: 'Lê Thùy Chi', gender: 'nu' as const, group: 'group-1', points: 26, level: 3, badges: ['badge-tien-bo', 'badge-trinh-bay-ro'] },
    { name: 'Phạm Minh Khôi', gender: 'nam' as const, group: 'group-2', points: 34, level: 4, badges: ['badge-ngoi-sao-tuan', 'badge-nguoi-ban-dong-hanh'] },
    { name: 'Trần Bảo Ngọc', gender: 'nu' as const, group: 'group-2', points: 12, level: 2, badges: ['badge-cham-chi'] },
    { name: 'Vũ Đức Duy', gender: 'nam' as const, group: 'group-3', points: 15, level: 2, badges: ['badge-tu-sua-loi'], needsSupport: true, supportText: 'Cần hướng dẫn thêm phần giải toán có lời văn dạng toán chuyển động.' },
    { name: 'Hoàng Mai Anh', gender: 'nu' as const, group: 'group-3', points: 22, level: 3, badges: ['badge-nguoi-ban-dong-hanh'] },
    { name: 'Đỗ Tuấn Kiệt', gender: 'nam' as const, group: 'group-4', points: 8, level: 1, badges: ['badge-cham-chi'] },
    { name: 'Bùi Phương Linh', gender: 'nu' as const, group: 'group-4', points: 31, level: 4, badges: ['badge-sang-tao', 'badge-trinh-bay-ro'] },
  ];

  const students: Student[] = sampleNames.map((s, idx) => ({
    id: `student-demo-${idx + 1}`,
    code: `HS-${1001 + idx}`,
    name: s.name,
    classId: class1Id,
    groupId: s.group,
    gender: s.gender,
    birthDate: '2012-05-15',
    growthPoints: s.points,
    treeLevel: s.level,
    rewardPoints: s.points + 2,
    penaltyPoints: s.needsSupport ? 2 : 0,
    recoveryPoints: s.needsSupport ? 2 : 0,
    badges: s.badges,
    needsSupport: s.needsSupport,
    supportSummary: s.supportText,
    privateNotes: s.needsSupport ? 'Học sinh tiếp thu nhanh nhưng đôi lúc hơi vội vàng khi đọc đề bài.' : 'Em rất hòa đồng, chăm chỉ.',
    growthJourney: level === 'mam_non' ? {
      habit: 'Ăn ngủ đúng giờ, biết cất đồ chơi',
      communication: 'Nói câu tròn vành, tự tin chào cô',
      motorSkills: 'Cắt dán khéo léo, chạy nhảy thăng bằng',
      selfCare: 'Tự rửa tay và xúc cơm gọn gàng',
      emotion: 'Vui vẻ, biết nhường đồ chơi cho bạn'
    } : undefined,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }));

  await bulkPutItems(STORES.STUDENTS, students);

  // Sample Tasks
  const tasks: TaskItem[] = [
    {
      id: 'task-1',
      title: 'Soạn Kế hoạch bài dạy Chủ đề Tuần 12 (Toán & Hoạt động trải nghiệm)',
      dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
      priority: 'high',
      status: 'in_progress',
      category: 'soan_bai',
      classId: class1Id,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task-2',
      title: 'Sinh hoạt chủ nhiệm: Đánh giá nề nếp tuần & Trao huy hiệu Ngôi Sao Tuần',
      dueDate: new Date(Date.now() + 86400000 * 4).toISOString().split('T')[0],
      priority: 'medium',
      status: 'todo',
      category: 'chu_nhiem',
      classId: class1Id,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'task-3',
      title: 'Kiểm tra và cập nhật Sổ phản tư nghề nghiệp cuối tuần',
      dueDate: new Date(Date.now() + 86400000 * 5).toISOString().split('T')[0],
      priority: 'low',
      status: 'todo',
      category: 'ho_so',
      isRecurring: true,
      recurringPattern: 'weekly',
      createdAt: new Date().toISOString(),
    },
  ];
  await bulkPutItems(STORES.TASKS, tasks);

  // Sample Teaching Idea
  const idea: TeachingIdea = {
    id: 'idea-1',
    title: 'Kỹ thuật "Trạm học tập & Thẻ thông hành kiến thức"',
    subject: 'Toán học / Hoạt động trải nghiệm',
    gradeLevel: class1.grade,
    topic: 'Vận dụng kiến thức vào thực tiễn',
    content: 'Chia lớp thành 4 trạm tương ứng 4 góc thử thách. Học sinh cầm Thẻ thông hành, qua mỗi trạm giải quyết 1 nhiệm vụ thực tế và đóng dấu kiểm tra.',
    organizationMethod: 'Học sinh làm việc theo cặp đôi hoặc nhóm 4 em. Thời gian mỗi trạm 7 phút, đổi trạm theo tiếng chuông nhạc nhẹ.',
    durationMinutes: 35,
    materialsNeeded: '4 bảng trạm, phiếu nhiệm vụ in màu, con dấu tích cực.',
    testedExperience: 'Học sinh hào hứng di chuyển, không khí lớp học rất sôi nổi và không em nào bị bỏ lại phía sau.',
    results: '100% học sinh hoàn thành ít nhất 3 trạm, khả năng ghi nhớ công thức tăng rõ rệt.',
    improvementsNeeded: 'Cần cử thêm 1 bạn làm trợ lý thời gian để nhắc nhở các nhóm di chuyển đúng nhịp.',
    tags: ['dạy học tích cực', 'trạm học tập', 'sôi nổi', 'vận dụng'],
    isFavorite: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  await putItem(STORES.TEACHING_IDEAS, idea);

  // Sample Professional Case
  const pCase: ProfessionalCase = {
    id: 'case-1',
    title: 'Xử lý tình huống học sinh rụt rè, không dám xung phong phát biểu',
    date: new Date().toISOString().split('T')[0],
    context: 'Trong tiết học mới, học sinh Duy còn rụt rè, sợ nói sai sẽ bị các bạn cười.',
    happenedEvent: 'Khi được gọi ngẫu nhiên, em đứng lên nhưng im lặng cúi đầu.',
    involvedParties: 'Giáo viên, Học sinh Duy, Các bạn cùng tổ',
    teacherActions: 'Tôi mỉm cười, đi lại gần em, nhẹ nhàng chia nhỏ câu hỏi thành gợi ý dễ nhất và đề nghị bạn tổ trưởng bên cạnh cùng giơ tay hỗ trợ em hoàn thành câu trả lời.',
    outcome: 'Em Duy đã tự tin phát biểu được ý chính và được cả lớp vỗ tay khích lệ nồng nhiệt.',
    lessonLearned: 'Tuyệt đối không tạo áp lực thời gian hay trách mắng khi học sinh ngập ngừng. Hãy dùng kỹ thuật "hỏi giàn giáo" (scaffolding) để nâng bước các em.',
    futureSolution: 'Cho phép học sinh thảo luận cặp đôi 30 giây trước khi yêu cầu phát biểu công khai trước lớp.',
    reusablePhrases: '"Thầy/Cô rất thích cách em đang suy nghĩ, em cứ thử nói ý đầu tiên nhé!"',
    privacyLevel: 'private',
    createdAt: new Date().toISOString(),
  };
  await putItem(STORES.PROFESSIONAL_CASES, pCase);

  // Seed reference data
  await seedInitialSystemData();

  await logAudit('Khởi tạo dữ liệu mẫu', 'System', 'demo', `Đã nạp bộ dữ liệu mẫu thực tế cho cấp học: ${level}`);
}
