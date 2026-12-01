import { isTaskOverdue } from './taskDateUtils';

/**
 * Tạo bản sao danh sách task sau khi dời các task quá hạn về hôm nay hoặc ngày mai.
 * Hàm thuần: không lưu dữ liệu và không gọi dịch vụ thông báo.
 */
export function buildRescheduledTasks(tasks = [], targetOption = 'today', now = new Date()) {
  const targetDate = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + (targetOption === 'tomorrow' ? 1 : 0)
  );
  const duePrefix = targetOption === 'tomorrow' ? 'Tomorrow' : 'Today';
  const date = {
    dayNum: targetDate.getDate(),
    month: targetDate.getMonth() + 1,
    year: targetDate.getFullYear(),
    label: duePrefix,
  };

  return tasks.map((task) => {
    if (!isTaskOverdue(task, now)) return task;

    return {
      ...task,
      date: { ...date },
      due: task.time ? `${duePrefix} ${task.time}` : duePrefix,
    };
  });
}
