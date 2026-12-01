import notifee, {
  AndroidImportance,
  TriggerType,
} from '@notifee/react-native';
import { getTaskDateObject } from './taskDateUtils.js';
import { buildReminderTriggers } from './reminderUtils';

const CHANNEL_ID = 'todolist_reminders_channel';

/**
 * Khởi tạo kênh thông báo (Android Notification Channel) với mức ưu tiên cao
 */
export const initNotificationChannel = async () => {
  try {
    await notifee.createChannel({
      id: CHANNEL_ID,
      name: 'Nhắc nhở Công việc',
      importance: AndroidImportance.HIGH,
      sound: 'default',
      vibration: true,
    });
  } catch (error) {
    console.warn('Lỗi khởi tạo Notification Channel:', error);
  }
};

/**
 * Yêu cầu quyền thông báo từ người dùng (bắt buộc từ Android 13+)
 */
export const requestNotificationPermission = async () => {
  try {
    const settings = await notifee.requestPermission();
    return settings.authorizationStatus >= 1; // 1 = Authorized
  } catch (error) {
    console.warn('Lỗi xin quyền thông báo:', error);
    return false;
  }
};

/**
 * Chuyển đổi dữ liệu ngày và giờ của task thành timestamp chính xác (mili-giây)
 */
export const getTaskDeadlineTimestamp = (task) => {
  try {
    if (!task) return null;
    const dateObj = getTaskDateObject(task);
    if (!dateObj) return null;
    return dateObj.getTime();
  } catch (error) {
    console.warn('Lỗi tính timestamp của task:', error);
    return null;
  }
};

/**
 * Đặt lịch nhắc nhở cho task (trước 30 phút, trước 10 phút, và đúng giờ)
 * @param {Object} task
 * @param {Array<string>} reminders - Danh sách mốc nhắc, mặc định ['30m', '10m', '0m']
 */
export const scheduleTaskReminders = async (
  task,
  reminders = ['30m', '10m', '0m']
) => {
  try {
    await initNotificationChannel();

    const deadline = getTaskDeadlineTimestamp(task);
    if (!deadline) return;

    const triggers = buildReminderTriggers(deadline, task.id, reminders);
    const reminderCopy = {
      '30m': {
        title: '⏰ Còn 30 phút nữa',
        body: `Sắp đến giờ: ${task.title} (Lúc ${task.time || 'hạn chót'})`,
      },
      '10m': {
        title: '⏳ Khẩn cấp: Còn 10 phút',
        body: `Chuẩn bị ngay: ${task.title} (Lúc ${task.time || 'hạn chót'})`,
      },
      '0m': {
        title: '🎯 Đến giờ rồi!',
        body: `Bắt đầu công việc: ${task.title}`,
      },
    };

    for (const trigger of triggers) {
      const copy = reminderCopy[trigger.key];
      await notifee.createTriggerNotification(
        {
          id: trigger.notificationId,
          title: copy.title,
          body: copy.body,
          android: {
            channelId: CHANNEL_ID,
            importance: AndroidImportance.HIGH,
            pressAction: {
              id: 'default',
            },
          },
        },
        {
          type: TriggerType.TIMESTAMP,
          timestamp: trigger.timestamp,
        }
      );
    }
  } catch (error) {
    console.warn('Lỗi đặt lịch thông báo:', error);
  }
};

/**
 * Hủy các lịch nhắc nhở của một task (khi hoàn thành hoặc xóa task)
 */
export const cancelTaskReminders = async (taskId) => {
  try {
    await notifee.cancelNotification(`${taskId}_remind_30m`);
    await notifee.cancelNotification(`${taskId}_remind_10m`);
    await notifee.cancelNotification(`${taskId}_remind_0m`);
  } catch (error) {
    console.warn('Lỗi hủy thông báo:', error);
  }
};

/**
 * Bắn thử một thông báo tức thì (dùng để test chuông và banner ngay lập tức)
 */
export const sendTestNotification = async () => {
  try {
    await initNotificationChannel();
    await requestNotificationPermission();

    await notifee.displayNotification({
      title: '🔔 Thông báo thử nghiệm Todolist',
      body: 'Hệ thống thông báo trước 30p, 10p và đúng giờ đã sẵn sàng!',
      android: {
        channelId: CHANNEL_ID,
        importance: AndroidImportance.HIGH,
        pressAction: {
          id: 'default',
        },
      },
    });
  } catch (error) {
    console.warn('Lỗi gửi thông báo thử:', error);
  }
};
