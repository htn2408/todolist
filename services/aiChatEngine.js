import { parseNaturalLanguageDate } from './smartDateParser.js';
import { decomposeTask } from './taskDecompositionEngine.js';
import {
  isTaskToday,
  isTaskTomorrow,
  isTaskOverdue,
  getTaskDateStatus,
} from './taskDateUtils.js';

/**
 * Hàm chuẩn hóa tiếng Việt: chuyển chữ hoa về thường và loại bỏ toàn bộ dấu
 * Giúp so khớp chính xác dù người dùng gõ có dấu hay không dấu (teencode).
 */
export function removeVietnameseTones(str) {
  if (!str || typeof str !== 'string') return '';
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

/**
 * Trí tuệ Nhân tạo Xử lý Hội thoại Công việc (Local AI Task Assistant Engine)
 * Hỗ trợ tiếng Việt tự nhiên: có dấu, không dấu, teencode, câu hỏi tra cứu và câu lệnh.
 * 
 * @param {string} message - Tin nhắn người dùng nhập
 * @param {Array} tasks - Danh sách công việc hiện tại từ TaskContext
 * @param {Object} actions - Các hàm thao tác: { addTask, updateTask, deleteTask, rescheduleAllOverdue }
 * @returns {Object} { replyText, tasksToShow, actionButton, quickReplies }
 */
export function processAIChatMessage(message, tasks = [], actions = {}) {
  if (!message || typeof message !== 'string') {
    return {
      replyText: 'Xin chào! Tôi là Trợ lý AI của bạn. Bạn cần tôi giúp gì về công việc hôm nay? 😊',
      quickReplies: ['📅 Việc hôm nay', '⚠️ Việc quá hạn', '🎯 Lên kế hoạch bài tập lớn', '📊 Báo cáo năng suất'],
    };
  }

  const trimmed = message.trim();
  const lower = trimmed.toLowerCase();
  const norm = removeVietnameseTones(trimmed);
  const now = new Date();

  // Nhận diện xem người dùng có đang HỎI / TRA CỨU không
  // (Tránh trường hợp câu hỏi tra cứu bị hiểu lầm thành lệnh tạo công việc mới)
  const isQuestion =
    trimmed.includes('?') ||
    /\b(?:co\s+viec|co\s+gi|co\s+ai|lam\s+gi|the\s+nao|sao|nhi|chua|ko|khong|k|hong)\b/i.test(norm) ||
    norm.startsWith('co ') ||
    norm.startsWith('xem ') ||
    norm.startsWith('kiem tra ') ||
    norm.startsWith('cho xem ') ||
    norm.includes('co gi ko') ||
    norm.includes('co viec gi') ||
    norm.includes('danh sach');

  // ==========================================
  // 1. Ý ĐỊNH: XEM VIỆC QUÁ HẠN (Query Overdue)
  // Ưu tiên kiểm tra trước các truy vấn chung để bắt các câu như: "có việc gì quá hạn không"
  // ==========================================
  const isOverdueQuery =
    norm.includes('qua han') ||
    norm.includes('tre han') ||
    norm.includes('chua lam') ||
    norm.includes('viec cu') ||
    norm.includes('overdue') ||
    norm.includes('ton dong');

  if (isOverdueQuery && !norm.includes('doi') && !norm.includes('chuyen') && !norm.includes('hoan')) {
    const overdueTasks = tasks.filter((t) => isTaskOverdue(t, now));

    if (overdueTasks.length === 0) {
      return {
        replyText: '👏 Tuyệt vời! Bạn không có bất kỳ công việc nào bị quá hạn cả. Tiến độ đang rất tốt!',
        quickReplies: ['📅 Việc hôm nay', '📊 Xem thống kê', '🎯 Lên kế hoạch'],
      };
    }

    return {
      replyText: `⚠️ Bạn đang có **${overdueTasks.length} công việc quá hạn** cần xử lý. Bạn có muốn tôi dời toàn bộ về làm trong ngày hôm nay không?`,
      tasksToShow: overdueTasks,
      actionButton: {
        text: '⚡ Dời tất cả về Hôm nay (1 chạm)',
        actionType: 'RESCHEDULE_TODAY',
      },
      quickReplies: ['⚡ Dời về hôm nay', '📅 Xem việc hôm nay'],
    };
  }

  // ==========================================
  // 2. Ý ĐỊNH: DỜI LỊCH VIỆC QUÁ HẠN (Action: Reschedule)
  // Các mẫu: "dời về hôm nay", "doi het qua han ve hom nay", "chuyen sang hom nay"
  // ==========================================
  if (
    (norm.includes('doi') || norm.includes('chuyen') || norm.includes('hoan')) &&
    (norm.includes('hom nay') || norm.includes('qua han') || norm.includes('tat ca') || norm.includes('het'))
  ) {
    if (actions.rescheduleAllOverdue) {
      actions.rescheduleAllOverdue('today');
    }
    return {
      replyText: '✅ Đã xong! Tôi đã dời toàn bộ các công việc quá hạn về danh sách **Hôm nay** cho bạn rồi nhé. Cố gắng hoàn thành nhé! 💪',
      quickReplies: ['📅 Xem việc hôm nay', '📊 Xem thống kê', '🎯 Thêm việc mới'],
    };
  }

  // ==========================================
  // 3. Ý ĐỊNH: XEM CÔNG VIỆC HÔM NAY (Query Today)
  // Các mẫu: "hôm nay có việc gì", "hom nay co viec gi ko", "hom co viec gi ko", "hnay lam gi", "co viec gi ko"
  // ==========================================
  const isTodayQuery =
    !isOverdueQuery &&
    (
      (
        (norm.includes('hom nay') || norm.includes('hnay') || norm.includes('nay') || norm.includes('hom')) &&
        (norm.includes('viec') || norm.includes('lich') || norm.includes('lam gi') || norm.includes('co gi') || norm.includes('danh sach') || norm.includes('xem'))
      ) ||
      (
        (norm.includes('co viec gi') || norm.includes('co gi lam') || norm.includes('viec can lam') || norm.includes('lich trinh')) &&
        !norm.includes('mai')
      ) ||
      norm === 'hom nay' || norm === 'hnay' || norm === 'viec hom nay'
    );

  if (isTodayQuery) {
    const todayTasks = tasks.filter((t) => isTaskToday(t, now));
    const completedCount = todayTasks.filter((t) => t.completed).length;

    if (todayTasks.length === 0) {
      return {
        replyText: '🎉 Hôm nay bạn chưa có công việc nào trong danh sách. Bạn có muốn tôi giúp lên lịch công việc mới không?',
        quickReplies: ['🎯 Thêm việc mới', '💡 Lên kế hoạch bài tập lớn', '⚠️ Kiểm tra việc quá hạn'],
      };
    }

    const remainingCount = todayTasks.length - completedCount;
    return {
      replyText: `📅 Hôm nay bạn có **${todayTasks.length} công việc** (${completedCount} đã xong, còn **${remainingCount} việc** cần làm):`,
      tasksToShow: todayTasks,
      quickReplies: ['⚠️ Kiểm tra việc quá hạn', '📊 Xem thống kê', '🎯 Thêm việc mới'],
    };
  }

  // ==========================================
  // 4. Ý ĐỊNH: XEM CÔNG VIỆC NGÀY MAI (Query Tomorrow)
  // Các mẫu: "mai có việc gì ko", "ngay mai lam gi", "sang mai co lich gi"
  // ==========================================
  const isTomorrowQuery =
    (
      norm.includes('ngay mai') ||
      norm.includes('mai') ||
      norm.includes('sang mai') ||
      norm.includes('chieu mai') ||
      norm.includes('toi mai')
    ) &&
    (
      norm.includes('viec') ||
      norm.includes('lich') ||
      norm.includes('lam gi') ||
      norm.includes('co gi') ||
      norm.includes('danh sach') ||
      norm.includes('xem') ||
      isQuestion
    );

  if (isTomorrowQuery && !norm.startsWith('nhac') && !norm.startsWith('them') && !norm.startsWith('tao') && !norm.startsWith('hen')) {
    const tomorrowTasks = tasks.filter((t) => isTaskTomorrow(t, now));
    const completedCount = tomorrowTasks.filter((t) => t.completed).length;

    if (tomorrowTasks.length === 0) {
      return {
        replyText: '🎉 Ngày mai bạn chưa có công việc nào trong danh sách. Bạn có thể nhắn ví dụ: *"Nhắc tôi 8h sáng mai học bài"* để tôi lên lịch nhé!',
        quickReplies: ['📅 Xem việc hôm nay', '⚠️ Việc quá hạn', '🎯 Lên kế hoạch'],
      };
    }

    return {
      replyText: `📅 Ngày mai bạn có **${tomorrowTasks.length} công việc** (${completedCount} đã xong, còn **${tomorrowTasks.length - completedCount} việc**):`,
      tasksToShow: tomorrowTasks,
      quickReplies: ['📅 Việc hôm nay', '⚠️ Việc quá hạn', '📊 Xem thống kê'],
    };
  }

  // ==========================================
  // 5. Ý ĐỊNH: BÁO CÁO / THỐNG KÊ NĂNG SUẤT (Productivity Report)
  // ==========================================
  const isProductivityIntent =
    (
      norm.includes('thong ke') ||
      norm.includes('nang suat') ||
      norm.includes('tien do') ||
      norm.includes('hieu suat') ||
      (norm.includes('bao cao') && !norm.includes('lam bao cao') && !norm.includes('viet bao cao') && !norm.includes('nop bao cao'))
    ) &&
    !norm.startsWith('nhac') &&
    !norm.startsWith('them') &&
    !norm.startsWith('tao') &&
    !norm.startsWith('hen');

  if (isProductivityIntent) {
    const todayTasks = tasks.filter((t) => isTaskToday(t, now));
    const completedToday = todayTasks.filter((t) => t.completed).length;
    const totalCompleted = tasks.filter((t) => t.completed).length;
    const overdueCount = tasks.filter((t) => isTaskOverdue(t, now)).length;

    const rate = todayTasks.length > 0 ? Math.round((completedToday / todayTasks.length) * 100) : 100;

    return {
      replyText: `📊 **Báo cáo Năng suất hôm nay:**\n\n• Công việc hôm nay: **${completedToday}/${todayTasks.length}** việc (${rate}%)\n• Tổng công việc đã hoàn thành: **${totalCompleted}**\n• Việc còn tồn đọng/quá hạn: **${overdueCount}** việc\n\n${rate >= 80 ? '🌟 Bạn đang làm việc rất hiệu quả!' : '💡 Hãy ưu tiên xử lý các việc gấp trước nhé!'}`,
      quickReplies: ['📅 Xem việc hôm nay', '⚠️ Kiểm tra việc quá hạn', '🎯 Thêm việc mới'],
    };
  }

  // ==========================================
  // 6. Ý ĐỊNH: LÊN KẾ HOẠCH / PHÂN RÃ CÔNG VIỆC BẰNG AI (AI Task Decomposition)
  // ==========================================
  const isPlanningIntent =
    (
      norm.includes('len ke hoach') ||
      norm.includes('ke hoach') ||
      norm.includes('goi y viec') ||
      norm.includes('chia nho') ||
      norm.includes('phan ra') ||
      norm.includes('lo trinh') ||
      norm.includes('cach lam') ||
      norm.includes('huong dan') ||
      norm.includes('on thi') ||
      norm.includes('bai tap lon') ||
      norm.includes('do an') ||
      norm.includes('btl') ||
      norm.includes('kltn')
    ) &&
    !norm.startsWith('nhac') &&
    !norm.startsWith('them');

  if (isPlanningIntent) {
    // Trích xuất chủ đề mục tiêu từ câu hỏi của người dùng
    let targetGoal = trimmed;
    const cleanPrefixes = [
      'lên kế hoạch cho', 'lên kế hoạch', 'kế hoạch',
      'gợi ý các bước', 'gợi ý việc', 'gợi ý',
      'chia nhỏ việc', 'chia nhỏ công việc', 'chia nhỏ',
      'phân rã việc', 'phân rã công việc', 'phân rã',
      'lộ trình', 'cách làm', 'hướng dẫn làm', 'hướng dẫn',
      'hãy chia nhỏ', 'giúp tôi chia nhỏ', 'giúp tôi lên kế hoạch',
    ];

    for (const p of cleanPrefixes) {
      if (lower.startsWith(p)) {
        targetGoal = trimmed.substring(p.length).trim();
        break;
      }
    }

    if (!targetGoal || targetGoal.length < 3) {
      targetGoal = trimmed;
    }

    // Thực hiện phân rã bằng AI Task Decomposition Engine
    const decomp = decomposeTask(targetGoal);
    const subtasksListText = decomp.subtasks
      .map((st, idx) => `${idx + 1}. ${st}`)
      .join('\n');

    return {
      replyText: `🎯 Tôi đã phân tích mục tiêu và thiết lập cho bạn **${decomp.suggestedTitle}** với ${decomp.subtasks.length} bước chiến lược:\n\n${subtasksListText}\n\nBạn có muốn tôi tự động lưu kế hoạch này thành dự án công việc để tiện theo dõi không?`,
      actionButton: {
        text: `➕ Thêm "${decomp.suggestedTitle}" vào Dự án`,
        actionType: 'CREATE_PROJECT_PLAN',
        payload: {
          title: decomp.suggestedTitle,
          subtasks: decomp.subtasks,
        },
      },
      quickReplies: ['📅 Việc hôm nay', '📊 Xem thống kê', '🎯 Lên kế hoạch khác'],
    };
  }

  // ==========================================
  // 7. Ý ĐỊNH: TỰ ĐỘNG THÊM VIỆC TỪ HỘI THOẠI (Add Task via Chat)
  // ==========================================
  const parsedDate = parseNaturalLanguageDate(trimmed);
  const explicitAddPrefix =
    norm.startsWith('them ') ||
    norm.startsWith('tao ') ||
    norm.startsWith('nhac ') ||
    norm.startsWith('hen ') ||
    norm.includes('nhac toi') ||
    norm.includes('len lich') ||
    norm.includes('dat lich');

  // Chỉ thêm việc khi có từ khóa lệnh RÕ RÀNG HOẶC (có ngày giờ VÀ KHÔNG PHẢI CÂU HỎI)
  const shouldAddTask = explicitAddPrefix || (parsedDate !== null && !isQuestion);

  if (shouldAddTask && parsedDate) {
    const rawClean = (parsedDate.cleanTitle || trimmed).trim();
    // Đảm bảo tên công việc hợp lệ (không phải là cụm từ tra cứu sót lại)
    const normClean = removeVietnameseTones(rawClean);
    const isJunkTitle =
      normClean.length < 2 ||
      normClean === 'co viec gi' ||
      normClean === 'co gi' ||
      normClean === 'hom nay' ||
      normClean === 'ngay mai';

    if (!isJunkTitle) {
      const newTask = {
        id: Date.now().toString(),
        title: rawClean,
        due: parsedDate.dueString || 'Today',
        date: parsedDate.date,
        time: parsedDate.time,
        project: 'Inbox',
        reminders: ['30m', '10m', '0m'],
        completed: false,
      };

      if (actions.addTask) {
        actions.addTask(newTask);
      }

      return {
        replyText: `🎯 **Đã tạo công việc thành công!**\n\n• Công việc: **"${newTask.title}"**\n• Hạn chót: **${newTask.due}**\n• Nhắc nhở: Đã hẹn chuông Notifee trước 30p, 10p và đúng giờ.`,
        tasksToShow: [newTask],
        quickReplies: ['📅 Xem việc hôm nay', '⚠️ Việc quá hạn', '🎯 Thêm việc khác'],
      };
    }
  }

  // ==========================================
  // 8. LỜI CHÀO / GIÚP ĐỠ / HỎI CHUNG (Help & Greetings)
  // ==========================================
  if (
    norm.includes('chao') ||
    norm.includes('hello') ||
    norm.includes('hi') ||
    norm.includes('ban la ai') ||
    norm.includes('giup') ||
    norm.includes('help')
  ) {
    return {
      replyText: '👋 Xin chào! Tôi là **Trợ lý AI Todolist** của bạn. Tôi có thể hỗ trợ bạn:\n\n1. 🎯 **Lên lịch nhanh:** Nhắn *"Nhắc tôi 8h tối mai học bài"*\n2. 📅 **Kiểm tra công việc:** Nhắn *"Hôm nay có việc gì?"*\n3. ⚠️ **Xử lý quá hạn:** Nhắn *"Có việc gì quá hạn không?"*\n4. 💡 **Lập kế hoạch:** Nhắn *"Lên kế hoạch ôn thi"*\n\nBạn muốn làm gì trước tiên?',
      quickReplies: ['📅 Việc hôm nay', '⚠️ Việc quá hạn', '💡 Kế hoạch ôn thi', '📊 Báo cáo năng suất'],
    };
  }

  // ==========================================
  // 9. PHẢN HỒI MẶC ĐỊNH THÔNG MINH
  // ==========================================
  return {
    replyText: `Tôi đã hiểu câu hỏi của bạn. Nếu bạn muốn thêm công việc, hãy nhắn kèm thời gian (ví dụ: *"Họp lúc 14h chiều mai"*), hoặc chọn các tác vụ nhanh dưới đây:`,
    quickReplies: ['📅 Việc hôm nay', '⚠️ Việc quá hạn', '🎯 Lên kế hoạch bài tập lớn', '📊 Báo cáo năng suất'],
  };
}
