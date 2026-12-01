/**
 * Dịch vụ Tích hợp Trí tuệ Nhân tạo Google Gemini (Gemini AI Service)
 * Model sử dụng: gemini-2.5-flash (tối ưu tốc độ cao với thinkingBudget: 0)
 */

const GEMINI_MODEL = 'gemini-2.5-flash';
const GEMINI_PROXY_URL =
  (typeof globalThis !== 'undefined' && globalThis.__GEMINI_PROXY_URL__) ||
  (typeof process !== 'undefined' && process.env && process.env.GEMINI_PROXY_URL) ||
  '';

function getGeminiProxyUrl() {
  return String(GEMINI_PROXY_URL).trim();
}

/**
 * Phân rã mục tiêu công việc thành các bước con bằng Google Gemini
 * 
 * @param {string} taskTitle - Tiêu đề công việc cần chia nhỏ
 * @param {string} taskDescription - Mô tả chi tiết (nếu có)
 * @returns {Promise<Object>} { success, subtasks, suggestedTitle, source }
 */
export async function decomposeTaskWithGemini(taskTitle, taskDescription = '') {
  if (!taskTitle || !taskTitle.trim()) {
    return { success: false, error: 'Tiêu đề không hợp lệ' };
  }

  const prompt = `Bạn là Trợ lý Quản lý Công việc & Năng suất Cá nhân (Smart TodoList AI Assistant).
Hãy phân tích mục tiêu sau đây và phân rã thành từ 4 đến 6 bước hành động (subtasks) cụ thể, súc tích, có trình tự logic rõ ràng bằng tiếng Việt:

Mục tiêu: "${taskTitle.trim()}"
${taskDescription.trim() ? `Chi tiết bổ sung: "${taskDescription.trim()}"` : ''}

QUY TẮC BẮT BUỘC:
1. Mỗi bước là một hành động cụ thể, bắt đầu bằng động từ hành động (Ví dụ: "Thu thập...", "Thiết kế...", "Liên hệ...", "Chuẩn bị...").
2. Độ dài mỗi bước từ 5 đến 15 từ, ngắn gọn, thiết thực, dễ thực hiện.
3. Chỉ trả về DUY NHẤT một mảng JSON các chuỗi (JSON array of strings), ví dụ:
["Bước hành động 1", "Bước hành động 2", "Bước hành động 3", "Bước hành động 4", "Bước hành động 5"]
Không viết thêm bất kỳ lời chào, lời giải thích hay định dạng markdown nào khác.`;

  const proxyUrl = getGeminiProxyUrl();
  if (!proxyUrl) {
    return {
      success: false,
      error: 'Chưa cấu hình backend proxy Gemini; sử dụng bộ máy local fallback.',
    };
  }

  // Thiết lập cơ chế Timeout 8 giây để tránh bị treo nếu mạng yếu
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch(proxyUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      signal: controller.signal,
      body: JSON.stringify({
        taskTitle: taskTitle.trim(),
        taskDescription: taskDescription.trim(),
        model: GEMINI_MODEL,
        prompt,
      }),
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(`Gemini API HTTP Error: ${response.status}`);
    }

    const data = await response.json();
    let rawText = Array.isArray(data.subtasks)
      ? JSON.stringify(data.subtasks)
      : data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!rawText) {
      throw new Error('Backend proxy không trả về danh sách subtasks hợp lệ');
    }

    // Làm sạch định dạng nếu Gemini bọc trong ```json ... ```
    if (rawText.startsWith('```')) {
      rawText = rawText.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim();
    }

    // Phân giải chuỗi JSON
    let parsedList = [];
    try {
      parsedList = JSON.parse(rawText);
    } catch (parseErr) {
      // Nếu JSON parse lỗi, tách theo từng dòng có đánh số hoặc dấu gạch đầu dòng
      parsedList = rawText
        .split('\n')
        .map((l) => l.replace(/^[\d\.\-\*\•\s"\[\],]+/, '').replace(/["\],]+$/, '').trim())
        .filter((l) => l.length > 3);
    }

    if (!Array.isArray(parsedList) || parsedList.length === 0) {
      throw new Error('Định dạng danh sách bước không hợp lệ');
    }

    return {
      success: true,
      suggestedTitle: `Kế hoạch AI: ${taskTitle.trim()}`,
      subtasks: parsedList.slice(0, 6), // Lấy tối đa 6 bước đẹp nhất
      source: 'Google Gemini Flash (Cloud Generative AI)',
    };
  } catch (err) {
    clearTimeout(timeoutId);
    console.warn('[Gemini Service] Lỗi khi gọi Gemini API:', err.message);
    return {
      success: false,
      error: err.message,
    };
  }
}
