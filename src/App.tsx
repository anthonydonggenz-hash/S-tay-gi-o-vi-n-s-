import React, { useEffect, useState, useCallback } from 'react';
import { 
  initDatabase, 
  getAllItems, 
  putItem, 
  STORES, 
  logAudit 
} from './services/db';
import { 
  TeacherProfile, 
  AppSettings, 
  ClassRoom, 
  Student, 
  ClassGroup, 
  AttendanceRecord, 
  ObservationRecord, 
  SupportPlan, 
  RecoveryTask, 
  TeachingIdea, 
  PromptLibraryItem, 
  FeedbackTemplate, 
  ProfessionalCase, 
  HomeroomExperience, 
  TeacherMistakeRecord, 
  ReflectionRecord, 
  TaskItem, 
  LessonPlanItem, 
  AssessmentItem, 
  DocumentItem, 
  LegalReference 
} from './types';
import { Header } from './components/Header';
import { OnboardingModal } from './components/OnboardingModal';
import { PinLockScreen } from './components/PinLockScreen';
import { QuickAddModal } from './components/QuickAddModal';
import { GlobalSearchModal } from './components/GlobalSearchModal';
import { SettingsModal } from './components/SettingsModal';
import { Footer } from './components/Footer';

import { TodayDashboard } from './modules/TodayDashboard';
import { ClassroomModule } from './modules/ClassroomModule';
import { ProfessionalJournalModule } from './modules/ProfessionalJournalModule';
import { PlannerAndTasksModule } from './modules/PlannerAndTasksModule';
import { DocumentHubModule } from './modules/DocumentHubModule';
import { AIAssistantModule } from './modules/AIAssistantModule';

export default function App() {
  // App Core States
  const [isDbReady, setIsDbReady] = useState(false);
  const [activeTab, setActiveTab] = useState<string>('today');
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);
  const [isLocked, setIsLocked] = useState(false);
  const [isQuickAddOpen, setIsQuickAddOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Entities Data States
  const [teacherProfile, setTeacherProfile] = useState<TeacherProfile | null>(null);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [classes, setClasses] = useState<ClassRoom[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [groups, setGroups] = useState<ClassGroup[]>([]);
  const [observations, setObservations] = useState<ObservationRecord[]>([]);
  const [supportPlans, setSupportPlans] = useState<SupportPlan[]>([]);
  const [recoveryTasks, setRecoveryTasks] = useState<RecoveryTask[]>([]);
  const [ideas, setIdeas] = useState<TeachingIdea[]>([]);
  const [prompts, setPrompts] = useState<PromptLibraryItem[]>([]);
  const [feedbacks, setFeedbacks] = useState<FeedbackTemplate[]>([]);
  const [cases, setCases] = useState<ProfessionalCase[]>([]);
  const [experiences, setExperiences] = useState<HomeroomExperience[]>([]);
  const [mistakes, setMistakes] = useState<TeacherMistakeRecord[]>([]);
  const [reflections, setReflections] = useState<ReflectionRecord[]>([]);
  const [tasks, setTasks] = useState<TaskItem[]>([]);
  const [lessonPlans, setLessonPlans] = useState<LessonPlanItem[]>([]);
  const [assessments, setAssessments] = useState<AssessmentItem[]>([]);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [legalRefs, setLegalRefs] = useState<LegalReference[]>([]);

  // Navigation from Global Search
  const [selectedStudentIdFromSearch, setSelectedStudentIdFromSearch] = useState<string | undefined>();
  const [selectedDocIdFromSearch, setSelectedDocIdFromSearch] = useState<string | undefined>();

  // Fetch all data from IndexedDB
  const refreshAllData = useCallback(async () => {
    try {
      const [
        pList,
        sList,
        cList,
        stuList,
        grpList,
        obsList,
        supList,
        recList,
        ideaList,
        prmList,
        fbList,
        casList,
        expList,
        misList,
        refList,
        tskList,
        lpList,
        asList,
        docList,
        legList,
      ] = await Promise.all([
        getAllItems<TeacherProfile>(STORES.TEACHER_PROFILE),
        getAllItems<AppSettings>(STORES.SETTINGS),
        getAllItems<ClassRoom>(STORES.CLASSES),
        getAllItems<Student>(STORES.STUDENTS),
        getAllItems<ClassGroup>(STORES.GROUPS),
        getAllItems<ObservationRecord>(STORES.OBSERVATIONS),
        getAllItems<SupportPlan>(STORES.SUPPORT_PLANS),
        getAllItems<RecoveryTask>(STORES.RECOVERY_TASKS),
        getAllItems<TeachingIdea>(STORES.TEACHING_IDEAS),
        getAllItems<PromptLibraryItem>(STORES.PROMPT_LIBRARY),
        getAllItems<FeedbackTemplate>(STORES.FEEDBACK_TEMPLATES),
        getAllItems<ProfessionalCase>(STORES.PROFESSIONAL_CASES),
        getAllItems<HomeroomExperience>(STORES.HOMEROOM_EXPERIENCES),
        getAllItems<TeacherMistakeRecord>(STORES.TEACHER_MISTAKES),
        getAllItems<ReflectionRecord>(STORES.REFLECTION_RECORDS),
        getAllItems<TaskItem>(STORES.TASKS),
        getAllItems<LessonPlanItem>(STORES.LESSON_PLANS),
        getAllItems<AssessmentItem>(STORES.ASSESSMENTS),
        getAllItems<DocumentItem>(STORES.DOCUMENTS),
        getAllItems<LegalReference>(STORES.LEGAL_REFERENCES),
      ]);

      const prof = pList[0] || null;
      const sett = sList[0] || null;

      setTeacherProfile(prof);
      setSettings(sett);
      setClasses(cList);
      setStudents(stuList);
      setGroups(grpList);
      setObservations(obsList);
      setSupportPlans(supList);
      setRecoveryTasks(recList);
      setIdeas(ideaList);
      setPrompts(prmList);
      setFeedbacks(fbList);
      setCases(casList);
      setExperiences(expList);
      setMistakes(misList);
      setReflections(refList);
      setTasks(tskList);
      setLessonPlans(lpList);
      setAssessments(asList);
      setDocuments(docList);
      setLegalRefs(legList);

      // Check onboarding & pin lock
      if (!prof || !prof.hasCompletedOnboarding) {
        setIsOnboardingOpen(true);
      } else if (sett && sett.requirePinOnOpen && sett.pinCode) {
        setIsLocked(true);
      }
    } catch (err) {
      console.error('Error refreshing data from IndexedDB:', err);
    }
  }, []);

  // Initialize DB on mount
  useEffect(() => {
    const bootstrap = async () => {
      await initDatabase();
      setIsDbReady(true);
      await refreshAllData();
    };
    bootstrap();

    // Global keyboard shortcut: Ctrl+K or Cmd+K to open search
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [refreshAllData]);

  // Toggle Presentation Mode
  const handleTogglePresentation = async () => {
    if (!settings) return;
    const updated: AppSettings & { id: string } = {
      ...settings,
      id: settings.id || 'current_settings',
      safePresentationMode: !settings.safePresentationMode,
    };
    setSettings(updated);
    await putItem(STORES.SETTINGS, updated);
    await logAudit(
      'Chuyển chế độ trình chiếu',
      'Settings',
      'safePresentationMode',
      updated.safePresentationMode ? 'Bật chế độ an toàn' : 'Tắt chế độ an toàn'
    );
  };

  // Quick navigation from Search Modal
  const handleSelectFromSearch = (type: string, id: string) => {
    if (type === 'student') {
      setSelectedStudentIdFromSearch(id);
      setActiveTab('classroom');
    } else if (type === 'document') {
      setSelectedDocIdFromSearch(id);
      setActiveTab('documents');
    } else if (type === 'idea' || type === 'prompt' || type === 'case') {
      setActiveTab('journal');
    } else if (type === 'task' || type === 'plan') {
      setActiveTab('planner');
    }
  };

  if (!isDbReady || !settings) {
    return (
      <div className="min-h-screen bg-[#07090e] flex flex-col items-center justify-center text-slate-200 space-y-4 p-4">
        <div className="w-14 h-14 rounded-2xl bg-indigo-600 border border-indigo-500/40 shadow-2xl shadow-indigo-600/30 animate-pulse flex items-center justify-center text-white text-2xl">
          📖
        </div>
        <div className="text-center space-y-1.5">
          <h1 className="text-lg font-bold text-white tracking-tight">Sổ Tay Giáo Viên Số</h1>
          <p className="text-xs text-slate-400">Đang khởi tạo cơ sở dữ liệu an toàn trên thiết bị...</p>
        </div>
      </div>
    );
  }

  // If locked by PIN
  if (isLocked && settings?.pinCode) {
    return <PinLockScreen pinCode={settings.pinCode} onUnlock={() => setIsLocked(false)} />;
  }

  const currentLevel = teacherProfile?.educationLevel || 'thcs';
  const currentRoles = teacherProfile?.roles || ['bo_mon'];

  return (
    <div className="min-h-screen bg-[#07090e] text-slate-200 font-sans flex flex-col antialiased selection:bg-indigo-500/30 selection:text-indigo-200">
      {/* Top Application Header */}
      <Header
        profile={teacherProfile}
        settings={settings}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onTogglePresentationMode={handleTogglePresentation}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenQuickAdd={() => setIsQuickAddOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onLockPin={() => setIsLocked(true)}
      />

      {/* Main Content Workspace Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-16">
        {activeTab === 'today' && (
          <TodayDashboard
            educationLevel={currentLevel}
            teacherProfile={teacherProfile}
            profile={teacherProfile}
            settings={settings}
            classes={classes}
            students={students}
            tasks={tasks}
            ideas={ideas}
            prompts={prompts}
            cases={cases}
            supportPlans={supportPlans}
            recoveryTasks={recoveryTasks}
            onNavigateTab={(tab) => setActiveTab(tab)}
            onNavigate={(tab) => setActiveTab(tab)}
            onOpenQuickAdd={() => setIsQuickAddOpen(true)}
            onDataRefresh={refreshAllData}
          />
        )}

        {activeTab === 'classroom' && (
          <ClassroomModule
            educationLevel={currentLevel}
            settings={settings}
            classes={classes}
            students={students}
            groups={groups}
            observations={observations}
            supportPlans={supportPlans}
            recoveryTasks={recoveryTasks}
            onDataRefresh={refreshAllData}
            selectedStudentIdFromSearch={selectedStudentIdFromSearch}
          />
        )}

        {activeTab === 'journal' && (
          <ProfessionalJournalModule
            educationLevel={currentLevel}
            ideas={ideas}
            prompts={prompts}
            feedbacks={feedbacks}
            cases={cases}
            experiences={experiences}
            mistakes={mistakes}
            reflections={reflections}
            onDataRefresh={refreshAllData}
          />
        )}

        {activeTab === 'planner' && (
          <PlannerAndTasksModule
            roles={currentRoles}
            classes={classes}
            tasks={tasks}
            lessonPlans={lessonPlans}
            assessments={assessments}
            onDataRefresh={refreshAllData}
          />
        )}

        {activeTab === 'documents' && (
          <DocumentHubModule
            educationLevel={currentLevel}
            documents={documents}
            legalRefs={legalRefs}
            onDataRefresh={refreshAllData}
            selectedDocIdFromSearch={selectedDocIdFromSearch}
          />
        )}

        {activeTab === 'ai_assistant' && (
          <AIAssistantModule
            educationLevel={currentLevel}
            prompts={prompts}
            onDataRefresh={refreshAllData}
          />
        )}
      </main>

      {/* Global Application Footer & Copyright */}
      <Footer onOpenSettings={() => setIsSettingsOpen(true)} />

      {/* Modals */}
      <OnboardingModal
        isOpen={isOnboardingOpen}
        onComplete={() => {
          setIsOnboardingOpen(false);
          refreshAllData();
        }}
      />

      <QuickAddModal
        isOpen={isQuickAddOpen}
        onClose={() => setIsQuickAddOpen(false)}
        classes={classes}
        students={students}
        onSuccess={() => {
          setIsQuickAddOpen(false);
          refreshAllData();
        }}
      />

      <GlobalSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        students={students}
        classes={classes}
        documents={documents}
        legalRefs={legalRefs}
        ideas={ideas}
        prompts={prompts}
        cases={cases}
        tasks={tasks}
        lessonPlans={lessonPlans}
        onSelectResult={handleSelectFromSearch}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        teacherProfile={teacherProfile}
        onSave={() => {
          setIsSettingsOpen(false);
          refreshAllData();
        }}
      />
    </div>
  );
}
