const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

const DAY_OF_WEEK_MAP = {
  'hai': 1, '2': 1,
  'ba': 2, '3': 2,
  'tư': 3, 'tu': 3, '4': 3,
  'năm': 4, 'nam': 4, '5': 4,
  'sáu': 5, 'sau': 5, '6': 5,
  'bảy': 6, 'bay': 6, '7': 6,
  'chủ nhật': 0, 'chu nhat': 0, 'cn': 0,
};

const padZero = (n) => (n < 10 ? `0${n}` : `${n}`);

/**
 * Phân tích câu tiếng Việt tự nhiên để tìm Ngày và Giờ (Smart Date/Time NLP)
 * @param {string} input - Chuỗi nhập của người dùng, ví dụ: "Tôi đi học vào lúc 7 giờ sáng mai"
 * @returns {Object|null}
 */
export function parseNaturalLanguageDate(input) {
  if (!input || typeof input !== 'string') return null;

  const trimmed = input.trim();
  if (trimmed.length < 2) return null;

  const now = new Date();
  let foundDate = null;
  let foundTime = null;
  let dateLabel = null;
  let matchedPhrases = [];

  // ==========================================
  // 1. NHẬN DIỆN GIỜ RÕ RÀNG (Explicit Time Parsing)
  // Các mẫu: "lúc 7h", "7h30", "7:30", "7 giờ sáng", "19h tối", "vào lúc 14h"
  // ==========================================
  const timeRegex = /(?:(?:vào\s+lúc|lúc)\s*)?(\d{1,2})(?:[h:](\d{1,2})?|\s*giờ(?:\s*(\d{1,2})\s*(?:phút)?)?)?\s*(sáng|trưa|chiều|tối|đêm)?/gi;

  let timeMatch;
  while ((timeMatch = timeRegex.exec(trimmed)) !== null) {
    const rawMatch = timeMatch[0].trim();
    if (!rawMatch) continue;

    const rawHour = parseInt(timeMatch[1], 10);
    const rawMin = timeMatch[2]
      ? parseInt(timeMatch[2], 10)
      : timeMatch[3]
      ? parseInt(timeMatch[3], 10)
      : 0;
    const period = (timeMatch[4] || '').toLowerCase();

    // Điều kiện xác định đúng là thời gian (phải có 'h', ':', 'giờ', 'lúc' hoặc từ chỉ buổi)
    const isExplicitTime =
      rawMatch.includes('h') ||
      rawMatch.includes(':') ||
      rawMatch.includes('giờ') ||
      rawMatch.includes('lúc') ||
      period.length > 0;

    if (!isExplicitTime) continue;

    let hour = rawHour;
    let minute = isNaN(rawMin) ? 0 : rawMin;

    if (period === 'chiều' || period === 'tối' || period === 'đêm') {
      if (hour < 12) hour += 12;
    } else if (period === 'sáng' && hour === 12) {
      hour = 0;
    } else if (period === 'trưa' && hour < 11) {
      hour += 12;
    }

    if (hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59) {
      foundTime = `${padZero(hour)}:${padZero(minute)}`;
      matchedPhrases.push(rawMatch);
      break;
    }
  }

  // ==========================================
  // 2. NHẬN DIỆN NGÀY (Date Parsing)
  // ==========================================

  // a) Ngày mai / mai / sáng mai / chiều mai...
  if (/(?:ngày\s+mai|ngay\s+mai|sáng\s+mai|sang\s+mai|chiều\s+mai|chieu\s+mai|tối\s+mai|toi\s+mai|đêm\s+mai|dem\s+mai|\bmai\b)/i.test(trimmed)) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    foundDate = {
      dayNum: d.getDate(),
      month: d.getMonth() + 1,
      year: d.getFullYear(),
      label: 'Tomorrow',
    };
    dateLabel = 'Tomorrow';
    matchedPhrases.push(
      'ngày mai', 'ngay mai', 'sáng mai', 'sang mai',
      'chiều mai', 'chieu mai', 'tối mai', 'toi mai',
      'đêm mai', 'dem mai', 'mai'
    );

    // Nếu người dùng chỉ nói buổi mà không cho giờ cụ thể (vd: "học bài sáng mai" -> 09:00)
    if (!foundTime) {
      if (/(?:sáng|sang)\s+mai/i.test(trimmed)) foundTime = '09:00';
      else if (/(?:chiều|chieu)\s+mai/i.test(trimmed)) foundTime = '14:00';
      else if (/(?:tối|toi|đêm|dem)\s+mai/i.test(trimmed)) foundTime = '19:00';
    }
  }
  // b) Hôm nay / nay / sáng nay / chiều nay / tối nay
  else if (/(?:hôm\s+nay|hom\s+nay|\bhnay\b|tối\s+nay|toi\s+nay|chiều\s+nay|chieu\s+nay|sáng\s+nay|sang\s+nay|trưa\s+nay|trua\s+nay|\bnay\b)/i.test(trimmed)) {
    foundDate = {
      dayNum: now.getDate(),
      month: now.getMonth() + 1,
      year: now.getFullYear(),
      label: 'Today',
    };
    dateLabel = 'Today';
    matchedPhrases.push(
      'hôm nay', 'hom nay', 'hnay', 'tối nay', 'toi nay',
      'chiều nay', 'chieu nay', 'sáng nay', 'sang nay',
      'trưa nay', 'trua nay', 'nay'
    );

    if (!foundTime) {
      if (/(?:sáng|sang)\s+nay/i.test(trimmed)) foundTime = '09:00';
      else if (/(?:trưa|trua)\s+nay/i.test(trimmed)) foundTime = '12:00';
      else if (/(?:chiều|chieu)\s+nay/i.test(trimmed)) foundTime = '14:00';
      else if (/(?:tối|toi|đêm|dem)\s+nay/i.test(trimmed)) foundTime = '19:00';
    }
  }
  // c) Ngày mốt / ngày kia
  else if (/(?:ngày\s+kia|ngày\s+mốt|\bmốt\b)/i.test(trimmed)) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 2);
    const mStr = MONTH_NAMES[d.getMonth()];
    foundDate = {
      dayNum: d.getDate(),
      month: d.getMonth() + 1,
      year: d.getFullYear(),
      label: `${d.getDate()} ${mStr}`,
    };
    dateLabel = `${d.getDate()} ${mStr}`;
    matchedPhrases.push('ngày kia', 'ngày mốt', 'mốt');
  }
  // d) Cuối tuần (Saturday)
  else if (/(?:cuối\s+tuần|cuoi\s+tuan)/i.test(trimmed)) {
    const currentDay = now.getDay();
    let diff = (6 - currentDay + 7) % 7;
    if (diff === 0) diff = 7;
    const targetDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diff);
    const mStr = MONTH_NAMES[targetDate.getMonth()];
    const labelStr = diff === 1 ? 'Tomorrow' : `${targetDate.getDate()} ${mStr}`;

    foundDate = {
      dayNum: targetDate.getDate(),
      month: targetDate.getMonth() + 1,
      year: targetDate.getFullYear(),
      label: labelStr,
    };
    dateLabel = labelStr;
    matchedPhrases.push('cuối tuần', 'cuoi tuan');
  }
  // e) Các thứ trong tuần: "thứ 2", "thứ 6", "thứ bảy", "chủ nhật", "thứ 7 tuần sau"...
  else {
    const dowMatch = trimmed.match(/(?:vào\s+)?(?:thứ\s*([2-7]|hai|ba|tư|tu|năm|nam|sáu|sau|bảy|bay)|chủ\s*nhật|chu\s*nhat|\bcn\b)(?:\s+(tuần\s+sau|tuần\s+tới|tuan\s+sau|tuan\s+toi))?/i);
    if (dowMatch) {
      const dowRaw = (dowMatch[1] || dowMatch[0]).toLowerCase().replace(/vào\s+|thứ\s*/g, '').trim();
      const targetDayOfWeek = DAY_OF_WEEK_MAP[dowRaw];

      if (targetDayOfWeek !== undefined) {
        const currentDay = now.getDay();
        let diff = (targetDayOfWeek - currentDay + 7) % 7;
        if (diff === 0) diff = 7; // Nếu trùng thứ hôm nay thì mặc định tuần sau

        // Nếu có "tuần sau" hoặc "tuần tới"
        const isNextWeek = !!dowMatch[2];
        if (isNextWeek) {
          diff += 7;
        }

        const targetDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diff);
        const mStr = MONTH_NAMES[targetDate.getMonth()];
        const labelStr = diff === 1 ? 'Tomorrow' : `${targetDate.getDate()} ${mStr}`;

        foundDate = {
          dayNum: targetDate.getDate(),
          month: targetDate.getMonth() + 1,
          year: targetDate.getFullYear(),
          label: labelStr,
        };
        dateLabel = labelStr;
        matchedPhrases.push(dowMatch[0]);
      }
    }

    // f) Ngày cụ thể: "ngày 15", "ngày 20/10", "ngày 30-10"
    if (!foundDate) {
      const specificDateMatch = trimmed.match(/ngày\s*(\d{1,2})(?:[\/\-](\d{1,2}))?/i);
      if (specificDateMatch) {
        const dNum = parseInt(specificDateMatch[1], 10);
        const mNum = specificDateMatch[2] ? parseInt(specificDateMatch[2], 10) : (now.getMonth() + 1);

        const candidateDate = new Date(now.getFullYear(), mNum - 1, dNum);
        const isValidCalendarDate =
          dNum >= 1 &&
          dNum <= 31 &&
          mNum >= 1 &&
          mNum <= 12 &&
          candidateDate.getFullYear() === now.getFullYear() &&
          candidateDate.getMonth() === mNum - 1 &&
          candidateDate.getDate() === dNum;

        if (isValidCalendarDate) {
          const mStr = MONTH_NAMES[mNum - 1];
          foundDate = {
            dayNum: dNum,
            month: mNum,
            year: now.getFullYear(),
            label: `${dNum} ${mStr}`,
          };
          dateLabel = `${dNum} ${mStr}`;
          matchedPhrases.push(specificDateMatch[0]);
        }
      }
    }
  }

  // Nếu không tìm thấy cả ngày lẫn giờ thì coi như không khớp
  if (!foundDate && !foundTime) {
    return null;
  }

  // Nếu chỉ tìm thấy giờ (ví dụ "họp lúc 14h") mà chưa nói ngày -> mặc định là Hôm nay
  if (foundTime && !foundDate) {
    foundDate = {
      dayNum: now.getDate(),
      month: now.getMonth() + 1,
      year: now.getFullYear(),
      label: 'Today',
    };
    dateLabel = 'Today';
  }

  // Tính chuỗi hiển thị hạn chót (dueString)
  let dueString = dateLabel || '';
  if (foundTime) {
    dueString = dueString ? `${dueString} ${foundTime}` : foundTime;
  }

  // Làm sạch tiêu đề (loại bỏ cụm từ ngày giờ ra khỏi tên công việc)
  let cleanTitle = trimmed;
  for (const phrase of matchedPhrases) {
    const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    cleanTitle = cleanTitle.replace(new RegExp(escaped, 'gi'), ' ');
  }

  // Dọn dẹp các từ nối, tiền tố hành động và dấu câu dư thừa
  cleanTitle = cleanTitle
    .replace(/\b(?:nhắc\s+tôi|nhac\s+toi|nhắc|nhac|hẹn\s+tôi|hen\s+toi|hẹn|hen|thêm\s+việc|them\s+viec|thêm|them|tạo\s+việc|tao\s+viec|tạo|tao|vào\s+lúc|vao\s+luc|vào\s+ngày|vao\s+ngay|vào|vao|lúc|luc)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .replace(/^[\s,.:;—–?-]+|[\s,.:;—–?-]+$/g, '')
    .trim();

  // Nếu người dùng chỉ gõ đúng cụm ngày giờ (làm sạch xong bị rỗng) thì giữ nguyên chuỗi gốc
  if (!cleanTitle) {
    cleanTitle = trimmed;
  }

  return {
    hasMatch: true,
    cleanTitle,
    date: foundDate,
    time: foundTime,
    dateLabel,
    dueString,
    matchedBadge: dueString,
    reminders: ['30m', '10m', '0m'],
  };
}
