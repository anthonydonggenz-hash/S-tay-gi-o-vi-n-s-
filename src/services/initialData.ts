import { 
  Badge, 
  FeedbackTemplate, 
  LegalReference, 
  PromptLibraryItem, 
  AppSettings 
} from '../types';

export const DEFAULT_APP_SETTINGS: AppSettings = {
  enableGamification: true,
  safePresentationMode: false,
  treeThresholds: [5, 12, 20, 30, 45], // Điểm để lên level cây: Mầm, Cây non, Cành lá, Nở hoa, Kết trái
  pinCode: '',
  isPinLocked: false,
  fontSizeScale: 'normal',
  reduceMotion: false,
  anonymizeAiData: true,
  currentSchoolYear: '2025 - 2026',
};

export const INITIAL_LEGAL_REFERENCES: LegalReference[] = [
  {
    id: 'legal-tt15-2026',
    title: 'Thông tư 15/2026/TT-BGDĐT về Điều lệ trường tiểu học, THCS, THPT và trường phổ thông nhiều cấp',
    documentNumber: '15/2026/TT-BGDĐT',
    issuingAuthority: 'Bộ Giáo dục và Đào tạo',
    issueDate: '2026-01-15',
    effectiveDate: '2026-03-01',
    applicableLevels: ['tieu_hoc', 'thcs', 'thpt'],
    summary: 'Quy định về tổ chức hoạt động, vai trò, quyền hạn, nhiệm vụ của giáo viên bộ môn, giáo viên chủ nhiệm, tổ trưởng chuyên môn và hồ sơ sổ sách theo quy định tối giản hoá.',
    status: 'active',
    teacherNotes: 'Lưu ý: Chỉ thực hiện các loại hồ sơ số theo quy định chuẩn, giảm thiểu thủ tục giấy tờ hành chính không cần thiết.',
  },
  {
    id: 'legal-tt27-2020',
    title: 'Thông tư 27/2020/TT-BGDĐT ban hành Quy định đánh giá học sinh tiểu học',
    documentNumber: '27/2020/TT-BGDĐT',
    issuingAuthority: 'Bộ Giáo dục và Đào tạo',
    issueDate: '2020-09-04',
    effectiveDate: '2020-10-20',
    applicableLevels: ['tieu_hoc'],
    summary: 'Đánh giá vì sự tiến bộ của học sinh; coi trọng việc động viên, khuyến khích sự cố gắng trong học tập, rèn luyện; không so sánh học sinh này với học sinh khác.',
    status: 'active',
    teacherNotes: 'Đánh giá thường xuyên bằng nhận xét, theo dõi sự hình thành và phát triển phẩm chất, năng lực của học sinh.',
  },
  {
    id: 'legal-tt22-2021',
    title: 'Thông tư 22/2021/TT-BGDĐT quy định về đánh giá học sinh THCS và học sinh THPT',
    documentNumber: '22/2021/TT-BGDĐT',
    issuingAuthority: 'Bộ Giáo dục và Đào tạo',
    issueDate: '2021-07-20',
    effectiveDate: '2021-09-05',
    applicableLevels: ['thcs', 'thpt'],
    summary: 'Quy định phương pháp đánh giá thường xuyên và định kỳ bằng nhận xét kết hợp điểm số, đánh giá kết quả rèn luyện và học tập theo Chương trình GDPT 2018.',
    status: 'active',
    teacherNotes: 'Phân tách rõ ràng giữa đánh giá quá trình và điểm số kiểm tra định kỳ.',
  },
  {
    id: 'legal-tt51-2026',
    title: 'Thông tư 51/2026/TT-BGDĐT & VBHN 09/2026/VBHN-BGDĐT về Điều lệ & Chương trình GD Mầm non',
    documentNumber: '51/2026/TT-BGDĐT',
    issuingAuthority: 'Bộ Giáo dục và Đào tạo',
    issueDate: '2026-02-10',
    effectiveDate: '2026-04-01',
    applicableLevels: ['mam_non'],
    summary: 'Quy định về chăm sóc, nuôi dưỡng và giáo dục trẻ mầm non, tôn trọng sự phát triển tự nhiên của trẻ, tuyệt đối không chấm điểm hay xếp hạng trẻ.',
    status: 'active',
    teacherNotes: 'Theo dõi sự phát triển của trẻ qua các lĩnh vực: Thể chất, Nhận thức, Ngôn ngữ, Tình cảm - Kỹ năng xã hội, Thẩm mỹ.',
  },
  {
    id: 'legal-tt18-2026',
    title: 'Thông tư 18/2026/TT-BGDĐT về Khung năng lực số đối với giáo viên và cán bộ quản lý giáo dục',
    documentNumber: '18/2026/TT-BGDĐT',
    issuingAuthority: 'Bộ Giáo dục và Đào tạo',
    issueDate: '2026-01-20',
    effectiveDate: '2026-03-15',
    applicableLevels: ['mam_non', 'tieu_hoc', 'thcs', 'thpt'],
    summary: 'Khung năng lực số bao gồm 6 miền: Vận hành thiết bị số; Tìm kiếm và đánh giá học liệu số; Thiết kế dạy học và kiểm tra số; Tương tác và bảo vệ dữ liệu; Đổi mới sáng tạo & ứng dụng AI; Phát triển chuyên môn liên tục.',
    status: 'active',
    teacherNotes: 'Cơ sở tự đánh giá và nâng cao năng lực ứng dụng công nghệ và AI an toàn trong giảng dạy.',
  },
  {
    id: 'legal-tt30-2026',
    title: 'Thông tư 30/2026/TT-BGDĐT về Chuẩn nghề nghiệp giáo viên cơ sở giáo dục phổ thông',
    documentNumber: '30/2026/TT-BGDĐT',
    issuingAuthority: 'Bộ Giáo dục và Đào tạo',
    issueDate: '2026-02-01',
    effectiveDate: '2026-03-20',
    applicableLevels: ['tieu_hoc', 'thcs', 'thpt'],
    summary: 'Hệ thống tiêu chuẩn, tiêu chí đánh giá năng lực nghề nghiệp giáo viên phổ thông định hướng phát triển phẩm chất và năng lực sư phạm hiện đại.',
    status: 'active',
    teacherNotes: 'Dùng làm căn cứ tự soi chiếu và lập kế hoạch bồi dưỡng cá nhân hàng năm.',
  },
  {
    id: 'legal-luat-91-2025',
    title: 'Luật Bảo vệ dữ liệu cá nhân số 91/2025/QH15 & Nghị định hướng dẫn',
    documentNumber: '91/2025/QH15',
    issuingAuthority: 'Quốc hội nước CHXHCN Việt Nam',
    issueDate: '2025-11-28',
    effectiveDate: '2026-01-01',
    applicableLevels: ['mam_non', 'tieu_hoc', 'thcs', 'thpt'],
    summary: 'Bảo vệ quyền riêng tư và dữ liệu cá nhân, đặc biệt là dữ liệu trẻ em và học sinh; nghiêm cấm tiết lộ thông tin nhạy cảm, điểm số cá nhân công khai gây áp lực.',
    status: 'active',
    teacherNotes: 'Ứng dụng tuân thủ nguyên tắc lưu trữ nội bộ (Local-first) và khử danh tính trước khi xử lý AI.',
  },
];

export const INITIAL_BADGES: Badge[] = [
  {
    id: 'badge-cham-chi',
    name: 'Chăm Chỉ & Tích Cực',
    icon: 'Sparkles',
    category: 'Thái độ',
    description: 'Chủ động tham gia các hoạt động và hoàn thành tốt nhiệm vụ được giao.',
    criteria: 'Tích cực xung phong và có tinh thần trách nhiệm trong 3 tiết học liên tiếp.',
    color: '#0284c7',
  },
  {
    id: 'badge-tien-bo',
    name: 'Bước Tiến Vượt Bậc',
    icon: 'TrendingUp',
    category: 'Tiến bộ',
    description: 'Ghi nhận sự nỗ lực vượt qua khó khăn và có tiến bộ rõ rệt.',
    criteria: 'Cải thiện rõ nét về kỹ năng hoặc thái độ học tập so với tuần trước.',
    color: '#16a34a',
  },
  {
    id: 'badge-tu-sua-loi',
    name: 'Dũng Cảm Tự Sửa Lỗi',
    icon: 'ShieldCheck',
    category: 'Trách nhiệm',
    description: 'Biết lắng nghe góp ý, chủ động nhận lỗi và hoàn thành xuất sắc nhiệm vụ phục hồi.',
    criteria: 'Tự giác khắc phục sơ suất và có thái độ cầu tiến tích cực.',
    color: '#9333ea',
  },
  {
    id: 'badge-nguoi-ban-dong-hanh',
    name: 'Người Bạn Đồng Hành',
    icon: 'HeartHandshake',
    category: 'Hợp tác',
    description: 'Nhiệt tình giúp đỡ bạn cùng tiến và hỗ trợ nhóm hoàn thành mục tiêu.',
    criteria: 'Kiên nhẫn hướng dẫn bạn cùng nhóm hoặc hỗ trợ công việc chung của lớp.',
    color: '#ea580c',
  },
  {
    id: 'badge-sang-tao',
    name: 'Tư Duy Sáng Tạo',
    icon: 'Lightbulb',
    category: 'Năng lực',
    description: 'Đưa ra ý tưởng mới mẻ, cách giải độc đáo hoặc sản phẩm ấn tượng.',
    criteria: 'Có góc nhìn độc đáo, sáng kiến hay trong bài học hoặc dự án học tập.',
    color: '#eab308',
  },
  {
    id: 'badge-trinh-bay-ro',
    name: 'Thuyết Trình Ấn Tượng',
    icon: 'Mic',
    category: 'Giao tiếp',
    description: 'Tự tin, diễn đạt mạch lạc, lập luận chặt chẽ khi phát biểu hoặc báo cáo.',
    criteria: 'Trình bày ý kiến rõ ràng, thuyết phục trước nhóm hoặc cả lớp.',
    color: '#0d9488',
  },
  {
    id: 'badge-ngoi-sao-tuan',
    name: 'Ngôi Sao Tuần Này',
    icon: 'Star',
    category: 'Gương mẫu',
    description: 'Toàn diện về nề nếp, tinh thần học tập và lan tỏa năng lượng tích cực.',
    criteria: 'Được cả lớp và giáo viên bình chọn ghi nhận trong tuần.',
    color: '#d97706',
  },
];

export const INITIAL_FEEDBACK_TEMPLATES: FeedbackTemplate[] = [
  {
    id: 'fb-1',
    title: 'Ghi nhận tiến bộ - Nỗ lực vượt khó',
    category: 'tien_bo',
    educationLevel: 'all',
    templateText: 'Em đã có sự chuyển biến rất tích cực trong cách chuẩn bị và hoàn thành nhiệm vụ. Thầy/Cô rất trân trọng tinh thần tự giác này của em.',
    behaviorDescription: 'Chủ động làm bài tập, tập trung hơn trong giờ học.',
    nextStepRecommendation: 'Tiếp tục duy trì thói quen đọc trước bài mới để phát biểu tự tin hơn.',
    tags: ['tiến bộ', 'nỗ lực', 'tự giác'],
    isFavorite: true,
    createdAt: '2025-09-01',
  },
  {
    id: 'fb-2',
    title: 'Hợp tác nhóm - Lan tỏa tinh thần trách nhiệm',
    category: 'hop_tac',
    educationLevel: 'all',
    templateText: 'Em thể hiện kỹ năng làm việc nhóm rất tốt, biết lắng nghe các thành viên và chủ động hỗ trợ phân công công việc hiệu quả.',
    behaviorDescription: 'Biết chia sẻ ý kiến, tôn trọng bạn bè, hoàn thành phần việc nhóm.',
    nextStepRecommendation: 'Phát huy vai trò dẫn dắt và khích lệ các bạn còn rụt rè trong nhóm cùng phát biểu.',
    tags: ['hợp tác', 'làm việc nhóm', 'giao tiếp'],
    isFavorite: true,
    createdAt: '2025-09-01',
  },
  {
    id: 'fb-3',
    title: 'Cần hỗ trợ tiếp - Hướng dẫn chi tiết',
    category: 'can_ho_tro',
    educationLevel: 'all',
    templateText: 'Em đã nắm được ý tưởng cơ bản của bài học. Với phần bài tập vận dụng, Thầy/Cô sẽ đồng hành và hướng dẫn thêm để em tự tin hơn nhé.',
    behaviorDescription: 'Đã hiểu khái niệm nhưng còn vướng ở bước thực hành chi tiết.',
    nextStepRecommendation: 'Gặp Thầy/Cô 10 phút sau giờ học hoặc trao đổi với bạn nhóm trưởng để luyện thêm 2 bài mẫu.',
    tags: ['động viên', 'hỗ trợ', 'từng bước'],
    isFavorite: true,
    createdAt: '2025-09-01',
  },
  {
    id: 'fb-4',
    title: 'Sáng tạo & Lập luận độc lập',
    category: 'hoan_thanh_tot',
    educationLevel: 'all',
    templateText: 'Thầy/Cô rất ấn tượng với góc nhìn độc đáo và cách lập luận mạch lạc, có dẫn chứng rõ ràng của em trong bài học hôm nay.',
    behaviorDescription: 'Đưa ra ý tưởng mới, biết bảo vệ quan điểm bằng lập luận logic.',
    nextStepRecommendation: 'Thử sức với các bài toán/chủ đề mở rộng và chia sẻ thêm kinh nghiệm cho các bạn trong lớp.',
    tags: ['sáng tạo', 'lập luận', 'xuất sắc'],
    isFavorite: true,
    createdAt: '2025-09-01',
  },
  {
    id: 'fb-5',
    title: 'Tự sửa lỗi & Có trách nhiệm',
    category: 'tu_hoc',
    educationLevel: 'all',
    templateText: 'Thầy/Cô đánh giá rất cao sự trung thực và tinh thần trách nhiệm của em khi chủ động nhận ra sơ suất và hoàn thành bài bổ sung rất chu đáo.',
    behaviorDescription: 'Tự giác kiểm tra lại bài làm, sửa chữa sai sót ngay khi được góp ý.',
    nextStepRecommendation: 'Rèn luyện thêm thói quen kiểm tra chéo (checklist) trước khi nộp bài để hạn chế lỗi lặp lại.',
    tags: ['tự sửa lỗi', 'trách nhiệm', 'cầu tiến'],
    isFavorite: true,
    createdAt: '2025-09-01',
  },
  {
    id: 'fb-6',
    title: 'Mầm non - Tương tác & Kỹ năng cảm xúc',
    category: 'tien_bo',
    educationLevel: 'mam_non',
    templateText: 'Bé hôm nay rất vui vẻ, biết chủ động cất đồ chơi gọn gàng sau giờ chơi và hào hứng tham gia hoạt động múa hát cùng các bạn.',
    behaviorDescription: 'Tự phục vụ tốt, hòa đồng và biết chia sẻ đồ chơi.',
    nextStepRecommendation: 'Gia đình cùng khích lệ bé tự mang giày và kể lại chuyện vui ở trường mỗi tối.',
    tags: ['mầm non', 'thói quen', 'tự phục vụ', 'tình cảm'],
    isFavorite: true,
    createdAt: '2025-09-01',
  },
];

export const INITIAL_PROMPT_LIBRARY: PromptLibraryItem[] = [
  {
    id: 'prompt-1',
    title: 'Thiết kế Hoạt động Khởi động (Warm-up) hấp dẫn 5 phút',
    category: 'giao_an',
    subject: 'Chung',
    gradeLevel: 'Tất cả các cấp',
    promptContent: `Hãy đóng vai chuyên gia phương pháp giảng dạy tích cực. Tôi đang chuẩn bị dạy bài [TÊN BÀI HỌC] môn [MÔN HỌC] cho học sinh lớp [LỚP]. 
Yêu cầu cần đạt của bài: [YÊU CẦU CẦN ĐẠT].

Hãy thiết kế cho tôi 3 phương án hoạt động khởi động (Warm-up) trong vòng 5-7 phút:
1. Phương án 1: Trò chơi tương tác nhanh (không cần nhiều đạo cụ).
2. Phương án 2: Tình huống thực tế / Câu hỏi gợi mở tạo xung đột nhận thức.
3. Phương án 3: Ứng dụng công nghệ đơn giản (Kahoot/Quizizz/Bảng tương tác).

Mỗi phương án cần nêu rõ: Tên hoạt động, Cách tổ chức từng phút, Câu hỏi chốt để dẫn vào bài mới mượt mà.`,
    placeholders: ['[TÊN BÀI HỌC]', '[MÔN HỌC]', '[LỚP]', '[YÊU CẦU CẦN ĐẠT]'],
    recommendedModel: 'Gemini 2.5 Flash',
    notesAndPrivacy: 'Không đưa thông tin cá nhân học sinh vào prompt.',
    isVerified: true,
    version: 1,
    isFavorite: true,
    createdAt: '2025-09-01',
    updatedAt: '2025-09-01',
  },
  {
    id: 'prompt-2',
    title: 'Tạo Ma trận và Bảng đặc tả Đề kiểm tra đánh giá theo Thông tư',
    category: 'tao_de_ma_tran',
    subject: 'Chung',
    gradeLevel: 'Tiểu học, THCS, THPT',
    promptContent: `Hãy xây dựng Ma trận và Bảng đặc tả đề kiểm tra [ĐỊNH KỲ / GIỮA KỲ / CUỐI KỲ] môn [MÔN HỌC] lớp [LỚP], thời gian [SỐ PHÚT] phút.
Các chủ đề kiến thức bao gồm: [DANH SÁCH CHỦ ĐỀ].
Tỉ lệ mức độ nhận thức:
- Nhận biết: 40%
- Thông hiểu: 30%
- Vận dụng: 20%
- Vận dụng cao: 10%

Định dạng xuất ra: Bảng Markdown chuẩn gồm: Mạch nội dung, Yêu cầu cần đạt, Số câu hỏi tương ứng theo 4 mức độ nhận thức (Trắc nghiệm khách quan & Tự luận) và Thang điểm chi tiết.`,
    placeholders: ['[ĐỊNH KỲ / GIỮA KỲ / CUỐI KỲ]', '[MÔN HỌC]', '[LỚP]', '[SỐ PHÚT]', '[DANH SÁCH CHỦ ĐỀ]'],
    recommendedModel: 'Gemini 2.5 Flash',
    notesAndPrivacy: 'Tuân thủ đúng định hướng đề thi của Bộ GD&ĐT.',
    isVerified: true,
    version: 1,
    isFavorite: true,
    createdAt: '2025-09-01',
    updatedAt: '2025-09-01',
  },
  {
    id: 'prompt-3',
    title: 'Viết lời nhận xét học bạ / sổ theo dõi tích cực và xây dựng',
    category: 'nhan_xet',
    subject: 'Chung',
    gradeLevel: 'Tất cả các cấp',
    promptContent: `Tôi là giáo viên [MÔN / CHỦ NHIỆM] lớp [LỚP]. Hãy gợi ý cho tôi 5 mẫu nhận xét sư phạm theo định hướng đánh giá vì sự tiến bộ của người học cho trường hợp:
Đặc điểm quan sát được: [MÔ TẢ HÀNH VI / NĂNG LỰC / THÁI ĐỘ CỦA HỌC SINH (ĐÃ KHỬ DANH TÍNH, VÍ DỤ: Học sinh A)].

Yêu cầu nhận xét:
1. Tuyệt đối không dùng các từ ngữ dán nhãn tiêu cực (như "lười", "yếu", "cá biệt", "chậm").
2. Cấu trúc 3 phần: (1) Ghi nhận điểm tích cực/tiến bộ -> (2) Chỉ ra nội dung cần rèn luyện thêm một cách cụ thể -> (3) Đưa ra lời khuyên/hướng dẫn bước tiếp theo.
3. Giọng văn chân thành, ấm áp, khích lệ động lực học tập.`,
    placeholders: ['[MÔN / CHỦ NHIỆM]', '[LỚP]', '[MÔ TẢ HÀNH VI / NĂNG LỰC / THÁI ĐỘ CỦA HỌC SINH]'],
    recommendedModel: 'Gemini 2.5 Flash',
    notesAndPrivacy: 'BẮT BUỘC: Thay tên thật học sinh bằng Học sinh A/B trước khi gửi!',
    isVerified: true,
    version: 1,
    isFavorite: true,
    createdAt: '2025-09-01',
    updatedAt: '2025-09-01',
  },
  {
    id: 'prompt-4',
    title: 'Xử lý tình huống sư phạm & Tư vấn trao đổi với Phụ huynh',
    category: 'chu_nhiem',
    subject: 'Công tác chủ nhiệm',
    gradeLevel: 'Tất cả các cấp',
    promptContent: `Tôi là giáo viên chủ nhiệm lớp [LỚP]. Tôi đang gặp tình huống sau trong lớp:
Bối cảnh tình huống: [MÔ TẢ TÌNH HUỐNG SƯ PHẠM (ĐÃ KHỬ DANH TÍNH)].

Hãy tư vấn cho tôi:
1. Phân tích nguyên nhân tâm lý lứa tuổi và các góc nhìn đa chiều của các bên liên quan.
2. Quy trình 4 bước xử lý khéo léo, đúng quy định sư phạm và nhân văn.
3. Kịch bản mẫu cuộc gọi/tin nhắn trao đổi hợp tác chân thành với phụ huynh để cùng hỗ trợ học sinh (không mang tính phê bình hay đổ lỗi).
4. Những điều tối kỵ cần tránh khi giao tiếp trong tình huống này.`,
    placeholders: ['[LỚP]', '[MÔ TẢ TÌNH HUỐNG SƯ PHẠM]'],
    recommendedModel: 'Gemini 2.5 Flash',
    notesAndPrivacy: 'Không ghi số điện thoại hay tên cụ thể của phụ huynh và học sinh.',
    isVerified: true,
    version: 1,
    isFavorite: true,
    createdAt: '2025-09-01',
    updatedAt: '2025-09-01',
  },
  {
    id: 'prompt-5',
    title: 'Phản tư sư phạm cuối tuần và tối ưu hóa phương pháp',
    category: 'phan_tich_tai_lieu',
    subject: 'Chuyên môn',
    gradeLevel: 'Tất cả các cấp',
    promptContent: `Tôi là giáo viên [MÔN HỌC] lớp [LỚP]. Trong tuần qua tôi đã dạy chủ đề: [TÊN CHỦ ĐỀ].
Những điều tôi thấy hiệu quả: [ĐIỀU LÀM ĐƯỢC].
Những điều còn khó khăn / học sinh chưa hào hứng: [ĐIỀU CHƯA ĐẠT KỲ VỌNG].

Hãy giúp tôi:
1. Đặt 3 câu hỏi sâu giúp tôi tự phản tư (reflective thinking) về nguyên nhân cốt lõi.
2. Đề xuất 2 kỹ thuật dạy học tích cực cụ thể để cải thiện sự tham gia của học sinh trong tuần tới.
3. Gợi ý 1 hoạt động nhỏ gắn kết tình cảm thầy trò vào đầu tiết học sau.`,
    placeholders: ['[MÔN HỌC]', '[LỚP]', '[TÊN CHỦ ĐỀ]', '[ĐIỀU LÀM ĐƯỢC]', '[ĐIỀU CHƯA ĐẠT KỲ VỌNG]'],
    recommendedModel: 'Gemini 2.5 Flash',
    notesAndPrivacy: 'Phù hợp cho việc ghi sổ tay phản tư nghề nghiệp cá nhân.',
    isVerified: true,
    version: 1,
    isFavorite: true,
    createdAt: '2025-09-01',
    updatedAt: '2025-09-01',
  },
];
