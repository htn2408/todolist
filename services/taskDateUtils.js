export const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

export const MONTH_FULL_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

export const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const DAY_FULL_NAMES = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
];

/**
 * Trích xuất đối tượng Date thực tế từ dữ liệu task
 * @param {Object} task 
 * @returns {Date|null}
 */
export function getTaskDateObject(task) {
  if (!task) return null;

  const now = new Date();

  // 1. Nếu task có trường `date` rõ ràng: { dayNum, month, year }
  if (task.date && task.date.dayNum) {
    const day = Number(task.date.dayNum);
    const month = task.date.month ? Number(task.date.month) - 1 : now.getMonth();
    const year = task.date.year ? Number(task.date.year) : now.getFullYear();

    let hours = 0;
    let minutes = 0;
    if (task.time && typeof task.time === 'string') {
      const parts = task.time.split(':');
      hours = parseInt(parts[0], 10) || 0;
      minutes = parseInt(parts[1], 10) || 0;
    } else if (task.due && /\d{1,2}:\d{2}/.test(task.due)) {
      const match = task.due.match(/(\d{1,2}):(\d{2})/);
      if (match) {
        hours = parseInt(match[1], 10) || 0;
        minutes = parseInt(match[2], 10) || 0;
      }
    }

    return new Date(year, month, day, hours, minutes, 0, 0);
  }

  // 2. Nếu trong task.title có đề cập ngày cụ thể (vd: "Đánh cầu lúc vào ngày 30")
  if (task.title && typeof task.title === 'string') {
    const titleDateMatch = task.title.match(/(?:vào\s+)?ngày\s*(\d{1,2})(?:[\/\-](\d{1,2}))?/i);
    if (titleDateMatch) {
      const day = parseInt(titleDateMatch[1], 10);
      const month = titleDateMatch[2] ? parseInt(titleDateMatch[2], 10) - 1 : now.getMonth();
      let hours = 0;
      let minutes = 0;
      if (task.time && typeof task.time === 'string') {
        const parts = task.time.split(':');
        hours = parseInt(parts[0], 10) || 0;
        minutes = parseInt(parts[1], 10) || 0;
      } else if (task.due && /\d{1,2}:\d{2}/.test(task.due)) {
        const match = task.due.match(/(\d{1,2}):(\d{2})/);
        if (match) {
          hours = parseInt(match[1], 10) || 0;
          minutes = parseInt(match[2], 10) || 0;
        }
      }
      return new Date(now.getFullYear(), month, day, hours, minutes, 0, 0);
    }
  }

  // 3. Tìm ngày tháng dạng chuỗi "30 Sep", "1 Oct 16:30" trong task.due
  if (task.due && typeof task.due === 'string') {
    const specificMatch = task.due.match(/(\d{1,2})\s+([A-Za-z]{3})(?:\s+(\d{1,2}):(\d{2}))?/);
    if (specificMatch) {
      const day = parseInt(specificMatch[1], 10);
      const mStr = specificMatch[2].toLowerCase();
      const monthIdx = MONTH_NAMES.map((m) => m.toLowerCase()).indexOf(mStr);
      if (monthIdx !== -1) {
        let year = now.getFullYear();
        // Nếu task có task.id là timestamp, lấy năm tạo
        const createdTs = parseInt(task.id, 10);
        if (!isNaN(createdTs) && createdTs > 1600000000000) {
          year = new Date(createdTs).getFullYear();
        }
        const hours = specificMatch[3] ? parseInt(specificMatch[3], 10) : 0;
        const minutes = specificMatch[4] ? parseInt(specificMatch[4], 10) : 0;
        return new Date(year, monthIdx, day, hours, minutes, 0, 0);
      }
    }

    // 4. Nếu task cũ chỉ lưu `due: "Today..."` hoặc `due: "Tomorrow..."` mà không có `date`
    // Ta neo "Today"/"Tomorrow" theo ngày task được tạo (mặc định mốc tạo mẫu là 29/10/2026)
    // Để tránh việc mỗi ngày mở app ngày lại bị trôi sang hôm sau
    const isDueToday = task.due.toLowerCase().includes('today');
    const isDueTomorrow = task.due.toLowerCase().includes('tomorrow');

    if (isDueToday || isDueTomorrow) {
      const createdTs = parseInt(task.id, 10);
      let baseDate = new Date(2026, 9, 29); // Mặc định mốc tạo các task mẫu ban đầu
      if (!isNaN(createdTs) && createdTs > 1600000000000) {
        baseDate = new Date(createdTs);
      }
      const targetDate = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + (isDueTomorrow ? 1 : 0));
      let hours = 0;
      let minutes = 0;
      if (task.time && typeof task.time === 'string') {
        const parts = task.time.split(':');
        hours = parseInt(parts[0], 10) || 0;
        minutes = parseInt(parts[1], 10) || 0;
      } else if (task.due && /\d{1,2}:\d{2}/.test(task.due)) {
        const match = task.due.match(/(\d{1,2}):(\d{2})/);
        if (match) {
          hours = parseInt(match[1], 10) || 0;
          minutes = parseInt(match[2], 10) || 0;
        }
      }
      return new Date(targetDate.getFullYear(), targetDate.getMonth(), targetDate.getDate(), hours, minutes, 0, 0);
    }
  }

  return null;
}

/**
 * Kiểm tra xem công việc có đúng là của NGÀY HÔM NAY không
 * (Phải cùng Ngày, Tháng và Năm với ngày hiện tại của máy)
 */
export function isTaskToday(task, now = new Date()) {
  const taskDate = getTaskDateObject(task);
  if (!taskDate) return false;

  return (
    taskDate.getDate() === now.getDate() &&
    taskDate.getMonth() === now.getMonth() &&
    taskDate.getFullYear() === now.getFullYear()
  );
}

/**
 * Kiểm tra xem công việc có phải của NGÀY MAI không
 */
export function isTaskTomorrow(task, now = new Date()) {
  const taskDate = getTaskDateObject(task);
  if (!taskDate) return false;

  const tom = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return (
    taskDate.getDate() === tom.getDate() &&
    taskDate.getMonth() === tom.getMonth() &&
    taskDate.getFullYear() === tom.getFullYear()
  );
}

/**
 * Kiểm tra xem công việc có bị QUÁ HẠN (Overdue) không
 * (Có hạn chót trước 00:00 hôm nay và CHƯA hoàn thành)
 */
export function isTaskOverdue(task, now = new Date()) {
  if (task.completed) return false;

  const taskDate = getTaskDateObject(task);
  if (!taskDate) return false;

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  return taskDate.getTime() < startOfToday.getTime();
}

/**
 * Kiểm tra task có nằm đúng trên ngày cụ thể trong lịch không
 */
export function isTaskOnDay(task, dayNum, month, year) {
  const taskDate = getTaskDateObject(task);
  if (!taskDate) return false;

  const now = new Date();
  const targetYear = year ? Number(year) : now.getFullYear();

  return (
    taskDate.getDate() === Number(dayNum) &&
    taskDate.getMonth() + 1 === Number(month) &&
    taskDate.getFullYear() === targetYear
  );
}

/**
 * Lấy trạng thái ngày và nhãn hiển thị động theo thời gian thực (Dynamic Due Label)
 * Giúp nhãn "Today" hoặc ngày quá hạn tự động cập nhật chính xác theo ngày hôm nay.
 */
export function getTaskDateStatus(task, now = new Date()) {
  const taskDate = getTaskDateObject(task);
  if (!taskDate) {
    return {
      status: 'no_date',
      label: task.due || '',
      isOverdue: false,
      isToday: false,
      isTomorrow: false,
      color: '#a3a3a3',
    };
  }

  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const startOfTomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  const startOfDayAfterTom = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 2, 0, 0, 0, 0);

  const taskDayStart = new Date(taskDate.getFullYear(), taskDate.getMonth(), taskDate.getDate(), 0, 0, 0, 0);
  const timeStr = task.time ? ` ${task.time}` : '';
  const monthName = MONTH_NAMES[taskDate.getMonth()];

  // Quá hạn (nằm trước hôm nay)
  if (taskDayStart.getTime() < startOfToday.getTime()) {
    const diffMs = startOfToday.getTime() - taskDayStart.getTime();
    const diffDays = Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)));
    return {
      status: 'overdue',
      label: `${taskDate.getDate()} ${monthName}${timeStr}`,
      overdueHint: diffDays === 1 ? 'Hạn chót hôm qua' : `Quá hạn ${diffDays} ngày`,
      isOverdue: !task.completed,
      isToday: false,
      isTomorrow: false,
      diffDays,
      color: '#ff7066', // Đỏ cảnh báo quá hạn
    };
  }

  // Đúng ngày hôm nay
  if (taskDayStart.getTime() === startOfToday.getTime()) {
    return {
      status: 'today',
      label: `Today${timeStr}`,
      isOverdue: false,
      isToday: true,
      isTomorrow: false,
      color: '#ff7066', // Đỏ của Today
    };
  }

  // Ngày mai
  if (taskDayStart.getTime() === startOfTomorrow.getTime()) {
    return {
      status: 'tomorrow',
      label: `Tomorrow${timeStr}`,
      isOverdue: false,
      isToday: false,
      isTomorrow: true,
      color: '#e88e2e', // Cam của Tomorrow
    };
  }

  // Tương lai
  const isCurrentYear = taskDate.getFullYear() === now.getFullYear();
  const yearStr = isCurrentYear ? '' : ` ${taskDate.getFullYear()}`;
  return {
    status: 'future',
    label: `${taskDate.getDate()} ${monthName}${yearStr}${timeStr}`,
    isOverdue: false,
    isToday: false,
    isTomorrow: false,
    color: '#a3a3a3',
  };
}
