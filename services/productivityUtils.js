import { isTaskToday, isTaskOverdue, isTaskOnDay } from './taskDateUtils';

export function countProjectTasks(tasks = []) {
  return tasks.filter((task) => task.isProject || (task.subtasks && task.subtasks.length > 0)).length;
}

export function filterTasksOnDay(tasks = [], dayNum, month, year) {
  return tasks.filter((task) => isTaskOnDay(task, dayNum, month, year));
}

export function countCompletedItems(tasks = []) {
  return tasks.reduce((total, task) => {
    const ownTask = task.completed ? 1 : 0;
    const subtasks = Array.isArray(task.subtasks)
      ? task.subtasks.filter((subtask) => subtask.completed).length
      : 0;
    return total + ownTask + subtasks;
  }, 0);
}

export function summarizeTaskState(tasks = [], now = new Date()) {
  const todayTasks = tasks.filter((task) => isTaskToday(task, now));
  const overdueTasks = tasks.filter((task) => isTaskOverdue(task, now));
  return {
    todayTotal: todayTasks.length,
    todayCompleted: todayTasks.filter((task) => task.completed).length,
    overdueTotal: overdueTasks.length,
    completedItems: countCompletedItems(tasks),
  };
}
