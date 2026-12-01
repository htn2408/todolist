import AsyncStorage from '@react-native-async-storage/async-storage';

const TASKS_STORAGE_KEY = '@todolist_tasks_v1';

/**
 * Tải danh sách công việc và dự án từ bộ nhớ máy
 * @returns {Promise<Array|null>}
 */
export const loadTasksFromStorage = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(TASKS_STORAGE_KEY);
    if (jsonValue != null) {
      return JSON.parse(jsonValue);
    }
    return null;
  } catch (error) {
    console.warn('Không thể đọc dữ liệu từ AsyncStorage:', error);
    return null;
  }
};

/**
 * Lưu danh sách công việc và dự án vào bộ nhớ máy
 * @param {Array} tasks
 * @returns {Promise<boolean>}
 */
export const saveTasksToStorage = async (tasks) => {
  try {
    const jsonValue = JSON.stringify(tasks);
    await AsyncStorage.setItem(TASKS_STORAGE_KEY, jsonValue);
    return true;
  } catch (error) {
    console.warn('Không thể ghi dữ liệu vào AsyncStorage:', error);
    return false;
  }
};

/**
 * Xóa toàn bộ dữ liệu lưu trữ (dùng khi reset app)
 */
export const clearTasksStorage = async () => {
  try {
    await AsyncStorage.removeItem(TASKS_STORAGE_KEY);
  } catch (error) {
    console.warn('Lỗi khi xóa AsyncStorage:', error);
  }
};
