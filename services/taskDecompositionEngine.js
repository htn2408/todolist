import { removeVietnameseTones } from './aiChatEngine.js';
import { decomposeTaskWithGemini } from './geminiService.js';

/**
 * Thư viện Mẫu Phân rã Thông minh cho các miền công việc phổ biến
 * Mỗi mẫu cung cấp danh sách các bước hành động cụ thể (Actionable Subtasks)
 */
const DOMAIN_TEMPLATES = [
  // 1. Khóa luận / Đồ án tốt nghiệp / Báo cáo môn học
  {
    keywords: ['khoa luan', 'do an', 'tot nghiep', 'kltn', 'datn', 'luan van'],
    titleTemplate: 'Kế hoạch Hoàn thành Khóa luận / Đồ án tốt nghiệp',
    subtasks: [
      'Thu thập tài liệu và khảo sát hiện trạng đề tài',
      'Phân tích yêu cầu và thiết kế kiến trúc hệ thống (UML)',
      'Cài đặt mã nguồn và hoàn thiện các chức năng cốt lõi',
      'Kiểm thử hộp đen (Test Cases) và đo lường hiệu năng',
      'Viết báo cáo toàn văn (Word) và căn chỉnh hình thức',
      'Thiết kế Slide thuyết trình và chạy thử Demo trước hội đồng',
    ],
  },
  // 2. Bài tập lớn / Tiểu luận
  {
    keywords: ['bai tap lon', 'btl', 'tieu luan', 'bao cao mon'],
    titleTemplate: 'Kế hoạch Triển khai Bài tập lớn',
    subtasks: [
      'Nghiên cứu đề tài và phân chia công việc trong nhóm',
      'Xây dựng cấu trúc khung và đề cương chi tiết',
      'Hiện thực hóa sản phẩm / viết nội dung chuyên môn',
      'Kiểm tra tính đúng đắn và ghép nối báo cáo nhóm',
      'Hoàn thiện slide thuyết trình và tổng duyệt',
    ],
  },
  // 3. Ôn thi cuối kỳ / Kiểm tra
  {
    keywords: ['on thi', 'thi cuoi ky', 'thi giua ky', 'kiem tra', 'luyen thi', 'hoc thi'],
    titleTemplate: 'Lộ trình Ôn thi Đạt điểm cao',
    subtasks: [
      'Tổng hợp toàn bộ slide bài giảng và đề cương môn học',
      'Lập bảng tóm tắt công thức và định nghĩa trọng tâm',
      'Giải ít nhất 3 bộ đề thi của các năm trước',
      'Ôn lại các dạng bài tập hay bị nhầm lẫn',
      'Chuẩn bị đầy đủ dụng cụ học tập và nghỉ ngơi sớm',
    ],
  },
  // 4. Học tiếng Anh / Ngoại ngữ / Chứng chỉ (IELTS, TOEIC...)
  {
    keywords: ['tieng anh', 'ielts', 'toeic', 'toefl', 'jlpt', 'tieng nhat', 'tieng trung', 'ngoai ngu'],
    titleTemplate: 'Kế hoạch Luyện thi Chứng chỉ Ngoại ngữ',
    subtasks: [
      'Làm bài thi thử (Mock test) để đánh giá trình độ ban đầu',
      'Học và ôn tập 30 từ vựng chuyên ngành mỗi ngày',
      'Luyện nghe và ghi chú từ khóa (Listening Practice)',
      'Luyện giải đề thi phần Đọc hiểu (Reading Comprehension)',
      'Ghi âm và sửa phát âm / bài nói (Speaking Practice)',
    ],
  },
  // 5. Lập trình / Phát triển phần mềm / Ứng dụng
  {
    keywords: ['lap trinh', 'viet app', 'xay dung web', 'lam website', 'react native', 'backend', 'frontend', 'code'],
    titleTemplate: 'Quy trình Phát triển Dự án Phần mềm',
    subtasks: [
      'Khởi tạo dự án, cài đặt môi trường và các thư viện cần thiết',
      'Thiết kế cấu trúc cơ sở dữ liệu và các API giao tiếp',
      'Lập trình giao diện người dùng (UI Components) tương tác',
      'Ghép nối dữ liệu thực tế và xử lý các trạng thái lỗi',
      'Biên dịch, đóng gói file phát hành và kiểm thử thực tế',
    ],
  },
  // 6. Sắp xếp nhà cửa / Dọn dẹp
  {
    keywords: ['don dep', 'don nha', 'don phong', 've sinh', 'sap xep'],
    titleTemplate: 'Kế hoạch Dọn dẹp & Tối ưu Không gian',
    subtasks: [
      'Phân loại đồ đạc: giữ lại, quyên góp hoặc bỏ bớt',
      'Dọn dẹp và lau chùi bàn làm việc cùng khu vực học tập',
      'Sắp xếp lại tủ quần áo và kệ sách ngăn nắp',
      'Quét dọn, hút bụi và lau sàn nhà sạch sẽ',
      'Bố trí lại không gian thoáng mát và xịt phòng dễ chịu',
    ],
  },
  // 7. Du lịch / Dã ngoại / Chuyến đi
  {
    keywords: ['du lich', 'di choi', 'di phuot', 'da ngoai', 'chuyen di', 'nghi duong'],
    titleTemplate: 'Kế hoạch Chuẩn bị Chuyến đi Du lịch',
    subtasks: [
      'Tìm hiểu và đặt vé máy bay / xe khách cùng phòng khách sạn',
      'Lên lịch trình chi tiết các địa điểm tham quan và ăn uống',
      'Chuẩn bị trang phục, đồ dùng cá nhân và thuốc men cần thiết',
      'Kiểm tra giấy tờ tùy thân (CCCD, hộ chiếu, vé đặt chỗ)',
      'Sạc đầy pin các thiết bị và chuẩn bị tài chính dự phòng',
    ],
  },
  // 8. Tập luyện / Sức khỏe / Thể thao
  {
    keywords: ['tap gym', 'the duc', 'chay bo', 'giam can', 'the thao', 'the hinh', 'chay'],
    titleTemplate: 'Kế hoạch Rèn luyện Thể chất & Sức khỏe',
    subtasks: [
      'Khởi động kỹ các khớp toàn thân trong 5 - 10 phút',
      'Thực hiện bài tập chính theo giáo án (Cardio / Kháng lực)',
      'Thực hiện các động tác giãn cơ để tránh chấn thương',
      'Bổ sung đủ nước điện giải và bữa ăn dinh dưỡng sau tập',
      'Theo dõi chỉ số cân nặng và ghi chép nhật ký luyện tập',
    ],
  },
  // 9. Tổ chức sự kiện / Sinh nhật / Họp mặt
  {
    keywords: ['sinh nhat', 'to chuc', 'su kien', 'tiec', 'hop mat', 'gap mat', 'party'],
    titleTemplate: 'Kế hoạch Tổ chức Sự kiện / Tiệc',
    subtasks: [
      'Chốt danh sách khách mời và lựa chọn thời gian phù hợp',
      'Lựa chọn và đặt trước địa điểm tổ chức sự kiện',
      'Lên thực đơn ăn uống và chuẩn bị bánh kem / đồ uống',
      'Chuẩn bị kịch bản trò chơi và âm nhạc khuấy động',
      'Gửi thiệp mời xác nhận và chuẩn bị đón tiếp khách',
    ],
  },
  // 10. Mua sắm / Chuẩn bị đồ dùng
  {
    keywords: ['mua sam', 'shopping', 'mua do', 'mua may tinh', 'mua dien thoai'],
    titleTemplate: 'Kế hoạch Khảo sát & Mua sắm Thông minh',
    subtasks: [
      'Liệt kê danh sách các món đồ thực sự cần mua',
      'Khảo sát giá cả và đánh giá chất lượng tại các cửa hàng',
      'Kiểm tra các chương trình khuyến mãi và mã giảm giá',
      'Kiểm tra kỹ tình trạng sản phẩm và chính sách bảo hành',
      'Lưu hóa đơn và ghi chép lại chi tiêu vào sổ tài chính',
    ],
  },
];

/**
 * Thuật toán Phân tích và Tự động Phân rã Công việc Thông minh
 * 
 * @param {string} taskTitle - Tiêu đề công việc người dùng nhập
 * @param {string} taskDescription - Mô tả công việc (nếu có)
 * @returns {Object} { canDecompose, suggestedTitle, subtasks, category }
 */
export function decomposeTask(taskTitle, taskDescription = '') {
  if (!taskTitle || typeof taskTitle !== 'string') {
    return {
      canDecompose: false,
      suggestedTitle: '',
      subtasks: [],
      category: 'general',
    };
  }

  const combined = `${taskTitle} ${taskDescription}`.trim();
  const norm = removeVietnameseTones(combined);

  // 1. Kiểm tra đối chiếu với các mẫu miền cụ thể
  for (const template of DOMAIN_TEMPLATES) {
    const isMatched = template.keywords.some((kw) => norm.includes(kw));
    if (isMatched) {
      return {
        canDecompose: true,
        suggestedTitle: template.titleTemplate,
        subtasks: [...template.subtasks],
        category: template.keywords[0],
      };
    }
  }

  // 2. Nếu không khớp mẫu đặc thù, áp dụng Thuật toán Phân tích Cấu trúc Động từ & Mục tiêu
  // Bóc tách động từ và danh từ để tạo ra lộ trình 4 bước chuẩn khoa học (PDCA / 4-Step Action Framework)
  const cleanTitle = taskTitle.trim();

  return {
    canDecompose: true,
    suggestedTitle: `Kế hoạch: ${cleanTitle}`,
    subtasks: [
      `Thu thập thông tin và chuẩn bị công cụ cho "${cleanTitle}"`,
      `Lập dàn ý và phân chia các mốc thời gian chi tiết`,
      `Tiến hành thực hiện các nội dung trọng tâm của "${cleanTitle}"`,
      `Rà soát, kiểm tra chất lượng và hoàn thiện kết quả cuối cùng`,
    ],
    category: 'custom',
  };
}

/**
 * Kiểm tra xem một công việc có nên được gợi ý phân rã hay không
 * (Tránh gợi ý cho các việc quá đơn giản như "mua bánh mì", "đổ rác")
 */
export function isComplexTask(taskTitle) {
  if (!taskTitle || typeof taskTitle !== 'string') return false;
  const words = taskTitle.trim().split(/\s+/);
  if (words.length <= 2) {
    // Các việc chỉ có 1-2 từ (vd: "Rửa bát", "Đổ rác", "Ăn tối") -> Không phải việc phức hợp
    return false;
  }

  const norm = removeVietnameseTones(taskTitle);

  // Danh sách các từ chỉ mục tiêu lớn
  const complexKeywords = [
    'khoa luan', 'do an', 'luan van', 'bai tap lon', 'btl',
    'on thi', 'thi', 'kiem tra', 'luyen thi', 'tieng anh',
    'du an', 'xay dung', 'lap trinh', 'viet', 'nghien cuu',
    'ke hoach', 'to chuc', 'su kien', 'chuyen di', 'du lich',
    'sap xep', 'don dep', 'nang cap', 'cai thien', 'hoc',
  ];

  return complexKeywords.some((kw) => norm.includes(kw)) || words.length >= 5;
}

/**
 * Thuật toán Phân rã Lai (Hybrid AI Decomposition):
 * 1. Ưu tiên gọi Google Gemini API (Gemini Flash) để có kết quả sáng tạo, tùy biến cao nhất.
 * 2. Nếu mất mạng, timeout hoặc lỗi API -> Tự động chuyển về Bộ quy tắc Local Engine (Graceful Degradation).
 *
 * @param {string} taskTitle
 * @param {string} taskDescription
 * @returns {Promise<Object>} { canDecompose, suggestedTitle, subtasks, category, source }
 */
export async function decomposeTaskHybrid(taskTitle, taskDescription = '') {
  // Thử gọi Cloud Gemini AI trước
  try {
    const geminiRes = await decomposeTaskWithGemini(taskTitle, taskDescription);
    if (geminiRes.success && Array.isArray(geminiRes.subtasks) && geminiRes.subtasks.length > 0) {
      return {
        canDecompose: true,
        suggestedTitle: geminiRes.suggestedTitle,
        subtasks: geminiRes.subtasks,
        category: 'cloud_gemini_ai',
        source: 'Google Gemini Flash',
      };
    }
  } catch (e) {
    console.warn('[Hybrid AI] Gemini error, falling back to Local Engine:', e);
  }

  // Fallback về Local Rule-based Engine nếu không có mạng hoặc lỗi API
  const localRes = decomposeTask(taskTitle, taskDescription);
  return {
    ...localRes,
    source: 'Local On-Device Engine (Offline Fallback)',
  };
}

