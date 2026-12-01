import React, { createContext, useContext, useState, useEffect } from 'react';
import { loadTasksFromStorage, saveTasksToStorage } from '../services/storage';
import {
  initNotificationChannel,
  requestNotificationPermission,
  scheduleTaskReminders,
  cancelTaskReminders,
} from '../services/notification';
import { MONTH_NAMES, getTaskDateObject } from '../services/taskDateUtils';
import { buildRescheduledTasks } from '../services/rescheduleUtils';

const TaskContext = createContext(null);

function getDefaultInboxTasks() {
  const now = new Date();
  const dToday = now.getDate();
  const mToday = now.getMonth() + 1;
  const yToday = now.getFullYear();

  const tom = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const dTom = tom.getDate();
  const mTom = tom.getMonth() + 1;
  const yTom = tom.getFullYear();

  const past = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 2);
  const dPast = past.getDate();
  const mPast = past.getMonth() + 1;
  const yPast = past.getFullYear();

  return [
    {
      id: 'task_today_sample',
      title: 'Họp review kế hoạch tuần',
      description: 'Chuẩn bị slide báo cáo tiến độ dự án',
      due: 'Today 14:00',
      date: { dayNum: dToday, month: mToday, year: yToday, label: 'Today' },
      time: '14:00',
      project: 'Inbox',
      completed: false,
    },
    {
      id: 'task_tomorrow_sample',
      title: 'Đánh cầu lông với bạn bè',
      description: 'Sân số 3 lúc 9h sáng',
      due: 'Tomorrow 09:00',
      date: { dayNum: dTom, month: mTom, year: yTom, label: 'Tomorrow' },
      time: '09:00',
      project: 'Inbox',
      completed: false,
    },
    {
      id: 'project_demo',
      title: 'Kế hoạch học React Native & UI',
      description: 'Mục tiêu hoàn thành dự án todolist cá nhân',
      isProject: true,
      due: 'Tomorrow 10:00',
      date: { dayNum: dTom, month: mTom, year: yTom, label: 'Tomorrow' },
      time: '10:00',
      completed: false,
      subtasks: [
        { id: 'st_1', title: 'Thiết kế giao diện Project Modal', completed: true },
        { id: 'st_2', title: 'Tích hợp bung/gập danh sách việc con', completed: true },
        { id: 'st_3', title: 'Kiểm thử tick chọn và xóa việc con', completed: false },
      ],
    },
    {
      id: 'task_overdue_sample',
      title: 'Nộp báo cáo công việc tuần trước',
      description: 'Gửi email cho quản lý',
      due: `${dPast} ${MONTH_NAMES[mPast - 1]} 17:00`,
      date: { dayNum: dPast, month: mPast, year: yPast, label: `${dPast} ${MONTH_NAMES[mPast - 1]}` },
      time: '17:00',
      project: 'Personal',
      completed: false,
    },
  ];
}

export function TaskProvider({ children }) {
  const [tasks, setTasks] = useState(getDefaultInboxTasks());
  const [isLoaded, setIsLoaded] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  // Khởi tạo kênh thông báo và đọc dữ liệu từ AsyncStorage khi mở app
  useEffect(() => {
    initNotificationChannel();
    requestNotificationPermission();

    const initData = async () => {
      try {
        const saved = await loadTasksFromStorage();
        if (saved && Array.isArray(saved) && saved.length > 0) {
          // Chuẩn hóa và cố định ngày tĩnh cho các task bị thiếu đối tượng date
          const healed = saved.map((t) => {
            if (!t.date || !t.date.dayNum) {
              const dObj = getTaskDateObject(t);
              if (dObj) {
                const mName = MONTH_NAMES[dObj.getMonth()];
                return {
                  ...t,
                  date: {
                    dayNum: dObj.getDate(),
                    month: dObj.getMonth() + 1,
                    year: dObj.getFullYear(),
                    label: `${dObj.getDate()} ${mName}`,
                  },
                };
              }
            }
            return t;
          });
          setTasks(healed);
        }
      } catch (err) {
        console.warn('Lỗi khi tải dữ liệu từ bộ nhớ:', err);
      } finally {
        setIsLoaded(true);
      }
    };
    initData();
  }, []);

  // Tự động lưu mỗi khi tasks thay đổi
  useEffect(() => {
    if (isLoaded) {
      saveTasksToStorage(tasks);
    }
  }, [tasks, isLoaded]);

  // 1. Thêm công việc hoặc dự án mới
  const addTask = (taskData) => {
    const newTask = {
      id: taskData.id || Date.now().toString(),
      createdAt: taskData.createdAt || Date.now(),
      title: taskData.title ? taskData.title.trim() : '',
      description: taskData.description ? taskData.description.trim() : '',
      project: taskData.project || 'Inbox',
      due: taskData.due || '',
      date: taskData.date || null,
      time: taskData.time || null,
      repeat: taskData.repeat || 'None',
      reminders: taskData.reminders || ['30m', '10m', '0m'],
      completed: false,
      isProject: !!taskData.isProject,
      subtasks: taskData.subtasks || [],
    };

    setTasks((prev) => [...prev, newTask]);
    scheduleTaskReminders(newTask, newTask.reminders);
    return newTask;
  };

  // 2. Chỉnh sửa công việc (Cập nhật thông tin)
  const updateTask = (taskId, updatedFields) => {
    let finalUpdatedTask = null;

    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          finalUpdatedTask = {
            ...t,
            ...updatedFields,
          };
          return finalUpdatedTask;
        }
        return t;
      })
    );

    if (finalUpdatedTask) {
      // Hủy lịch cũ và đặt lại lịch mới nếu chưa hoàn thành
      cancelTaskReminders(taskId);
      if (!finalUpdatedTask.completed) {
        scheduleTaskReminders(
          finalUpdatedTask,
          finalUpdatedTask.reminders || ['30m', '10m', '0m']
        );
      }
    }

    if (editingTask && editingTask.id === taskId) {
      setEditingTask(null);
    }
  };

  // 3. Xóa công việc
  const deleteTask = (taskId) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    cancelTaskReminders(taskId);

    if (editingTask && editingTask.id === taskId) {
      setEditingTask(null);
    }
  };

  // 4. Bật/tắt trạng thái hoàn thành của công việc
  const toggleTask = (taskId) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const nextCompleted = !t.completed;
          if (nextCompleted) {
            cancelTaskReminders(taskId);
          } else {
            scheduleTaskReminders(t, t.reminders || ['30m', '10m', '0m']);
          }
          return {
            ...t,
            completed: nextCompleted,
            subtasks: t.subtasks
              ? t.subtasks.map((st) => ({ ...st, completed: nextCompleted }))
              : [],
          };
        }
        return t;
      })
    );
  };

  // 5. Quản lý việc con (Subtasks)
  const toggleSubtask = (taskId, subtaskId) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const updatedSubtasks = (t.subtasks || []).map((st) =>
            st.id === subtaskId ? { ...st, completed: !st.completed } : st
          );
          const allCompleted =
            updatedSubtasks.length > 0 &&
            updatedSubtasks.every((st) => st.completed);
          return {
            ...t,
            subtasks: updatedSubtasks,
            completed: allCompleted,
          };
        }
        return t;
      })
    );
  };

  const deleteSubtask = (taskId, subtaskId) => {
    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          const updatedSubtasks = (t.subtasks || []).filter(
            (st) => st.id !== subtaskId
          );
          const allCompleted =
            updatedSubtasks.length > 0 &&
            updatedSubtasks.every((st) => st.completed);
          return {
            ...t,
            subtasks: updatedSubtasks,
            completed: updatedSubtasks.length > 0 ? allCompleted : t.completed,
          };
        }
        return t;
      })
    );
  };

  const addSubtask = (taskId, subtaskTitle) => {
    if (!subtaskTitle.trim()) return;
    const newSub = {
      id: Date.now().toString() + '_' + Math.random().toString(36).substr(2, 4),
      title: subtaskTitle.trim(),
      completed: false,
    };

    setTasks((prev) =>
      prev.map((t) => {
        if (t.id === taskId) {
          return {
            ...t,
            completed: false,
            subtasks: [...(t.subtasks || []), newSub],
          };
        }
        return t;
      })
    );
  };

  // 6. Dời lịch toàn bộ việc quá hạn (Batch Reschedule Overdue)
  const rescheduleAllOverdue = (targetOption = 'today') => {
    const now = new Date();
    setTasks((prev) => {
      const updatedTasks = buildRescheduledTasks(prev, targetOption, now);
      updatedTasks.forEach((updatedTask, index) => {
        if (updatedTask !== prev[index]) {
          cancelTaskReminders(prev[index].id);
          scheduleTaskReminders(updatedTask, updatedTask.reminders || ['30m', '10m', '0m']);
        }
      });
      return updatedTasks;
    });
  };

  const openEditTask = (task) => {
    setEditingTask(task);
  };

  const closeEditTask = () => {
    setEditingTask(null);
  };

  const value = {
    tasks,
    isLoaded,
    editingTask,
    openEditTask,
    closeEditTask,
    addTask,
    updateTask,
    deleteTask,
    toggleTask,
    toggleSubtask,
    deleteSubtask,
    addSubtask,
    rescheduleAllOverdue,
  };

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks() {
  const context = useContext(TaskContext);
  if (!context) {
    console.warn('Cảnh báo: useTasks đang được gọi bên ngoài TaskProvider!');
    return {
      tasks: [],
      isLoaded: true,
      editingTask: null,
      openEditTask: () => {},
      closeEditTask: () => {},
      addTask: () => {},
      updateTask: () => {},
      deleteTask: () => {},
      toggleTask: () => {},
      toggleSubtask: () => {},
      deleteSubtask: () => {},
      addSubtask: () => {},
      rescheduleAllOverdue: () => {},
    };
  }
  return context;
}
