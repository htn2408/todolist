const fs = require('fs');
const path = require('path');
const babel = require('@babel/core');

function loadModule(relativePath, mocks = {}) {
  const filename = path.join(__dirname, '..', relativePath);
  const source = fs.readFileSync(filename, 'utf8');
  const transformed = babel.transformSync(source, {
    presets: ['module:@react-native/babel-preset'],
    filename,
  }).code;
  const module = { exports: {} };
  const localRequire = (id) => {
    if (mocks[id]) return mocks[id];
    if (id.startsWith('./')) {
      const dependency = path.normalize(path.join(path.dirname(relativePath), id));
      const withExtension = dependency.endsWith('.js') ? dependency : `${dependency}.js`;
      return loadModule(withExtension, mocks);
    }
    return require(id);
  };
  new Function('module', 'exports', 'require', transformed)(module, module.exports, localRequire);
  return module.exports;
}

describe('Smart date parsing and overdue classification', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date(2026, 9, 29, 10, 0, 0));
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test.each([
    ['Nộp báo cáo ngày mai @14:30', '14:30', 'Tomorrow'],
    ['Học bài sáng mai', '09:00', 'Tomorrow'],
    ['Họp chiều nay', '14:00', 'Today'],
    ['Chạy bộ lúc 7h30', '07:30', 'Today'],
    ['Gọi điện 19h tối', '19:00', 'Today'],
  ])('%s được chuẩn hóa ngày và giờ', (input, time, label) => {
    const { parseNaturalLanguageDate } = loadModule('services/smartDateParser.js');
    const result = parseNaturalLanguageDate(input);
    expect(result).toMatchObject({ hasMatch: true, time, dateLabel: label });
    expect(result.cleanTitle).not.toMatch(/ngày mai|sáng mai|chiều nay|19h tối|7h30/i);
  });

  test('câu không có ngày hoặc giờ trả về null', () => {
    const { parseNaturalLanguageDate } = loadModule('services/smartDateParser.js');
    expect(parseNaturalLanguageDate('Mua sữa và bánh mì')).toBeNull();
  });

  test('ngày trong tuần và ngày cụ thể được nhận diện', () => {
    const { parseNaturalLanguageDate } = loadModule('services/smartDateParser.js');
    expect(parseNaturalLanguageDate('Họp nhóm thứ 6')).toMatchObject({ hasMatch: true });
    expect(parseNaturalLanguageDate('Nộp bài ngày 30/10')).toMatchObject({
      hasMatch: true,
      date: { dayNum: 30, month: 10, year: 2026 },
    });
  });

  test('ngày cụ thể không hợp lệ được từ chối', () => {
    const { parseNaturalLanguageDate } = loadModule('services/smartDateParser.js');
    expect(parseNaturalLanguageDate('Nộp bài ngày 31/02')).toBeNull();
  });
});

describe('Task date status and batch rescheduling', () => {
  const now = new Date(2026, 9, 29, 10, 0, 0);
  const task = (date, overrides = {}) => ({
    id: overrides.id || String(Math.random()),
    title: overrides.title || 'Task',
    date,
    time: overrides.time || '15:30',
    due: overrides.due || 'Due',
    completed: overrides.completed || false,
    ...overrides,
  });

  test('phân loại hôm nay, ngày mai, quá hạn và đã hoàn thành', () => {
    const utils = loadModule('services/taskDateUtils.js');
    const today = task({ dayNum: 29, month: 10, year: 2026 });
    const tomorrow = task({ dayNum: 30, month: 10, year: 2026 });
    const overdue = task({ dayNum: 28, month: 10, year: 2026 });
    const completedOverdue = task({ dayNum: 28, month: 10, year: 2026 }, { completed: true });

    expect(utils.isTaskToday(today, now)).toBe(true);
    expect(utils.isTaskTomorrow(tomorrow, now)).toBe(true);
    expect(utils.isTaskOverdue(overdue, now)).toBe(true);
    expect(utils.isTaskOverdue(completedOverdue, now)).toBe(false);
    expect(utils.getTaskDateStatus(overdue, now).status).toBe('overdue');
    expect(utils.getTaskDateStatus(today, now).status).toBe('today');
    expect(utils.getTaskDateStatus(tomorrow, now).status).toBe('tomorrow');
  });

  test('tính các mốc nhắc trước hạn và bỏ qua mốc đã quá thời điểm hiện tại', () => {
    const { buildReminderTriggers } = loadModule('services/reminderUtils.js');
    const deadline = new Date(2026, 9, 29, 12, 0, 0).getTime();
    const current = new Date(2026, 9, 29, 11, 40, 0).getTime();
    const triggers = buildReminderTriggers(deadline, 'task-1', ['30m', '10m', '0m'], current);

    expect(triggers.map((item) => item.key)).toEqual(['10m', '0m']);
    expect(triggers.map((item) => item.notificationId)).toEqual([
      'task-1_remind_10m',
      'task-1_remind_0m',
    ]);
    expect(triggers.map((item) => item.timestamp)).toEqual([
      new Date(2026, 9, 29, 11, 50, 0).getTime(),
      deadline,
    ]);
  });

  test.each([
    ['today', 29, 'Today 15:30'],
    ['tomorrow', 30, 'Tomorrow 15:30'],
  ])('dời task quá hạn về %s', (targetOption, targetDay, due) => {
    const { buildRescheduledTasks } = loadModule('services/rescheduleUtils.js');
    const overdue = task({ dayNum: 28, month: 10, year: 2026 }, { id: 'overdue' });
    const completed = task({ dayNum: 27, month: 10, year: 2026 }, { id: 'completed', completed: true });
    const future = task({ dayNum: 30, month: 10, year: 2026 }, { id: 'future' });
    const result = buildRescheduledTasks([overdue, completed, future], targetOption, now);

    expect(result[0]).toMatchObject({
      id: 'overdue',
      due,
      date: { dayNum: targetDay, month: 10, year: 2026, label: targetOption === 'today' ? 'Today' : 'Tomorrow' },
    });
    expect(result[1]).toBe(completed);
    expect(result[2]).toBe(future);
  });

  test('lọc task theo ngày và giữ đúng task có date tương ứng', () => {
    const { filterTasksOnDay } = loadModule('services/productivityUtils.js');
    const matching = task({ dayNum: 29, month: 10, year: 2026 }, { id: 'matching' });
    const otherDay = task({ dayNum: 30, month: 10, year: 2026 }, { id: 'other' });
    expect(filterTasksOnDay([matching, otherDay], 29, 10, 2026).map((item) => item.id)).toEqual(['matching']);
  });

  test('đếm project và subtasks đã hoàn thành theo dữ liệu task', () => {
    const { countProjectTasks, countCompletedItems } = loadModule('services/productivityUtils.js');
    const project = task({ dayNum: 29, month: 10, year: 2026 }, {
      id: 'project',
      isProject: true,
      completed: true,
      subtasks: [{ completed: true }, { completed: false }],
    });
    const regular = task({ dayNum: 29, month: 10, year: 2026 }, { id: 'regular', completed: false });
    expect(countProjectTasks([project, regular])).toBe(1);
    expect(countCompletedItems([project, regular])).toBe(2);
  });

  test('tóm tắt trạng thái hôm nay, quá hạn và tổng item hoàn thành', () => {
    const { summarizeTaskState } = loadModule('services/productivityUtils.js');
    const today = task({ dayNum: 29, month: 10, year: 2026 }, { completed: true });
    const overdue = task({ dayNum: 28, month: 10, year: 2026 });
    const summary = summarizeTaskState([today, overdue], now);
    expect(summary).toMatchObject({ todayTotal: 1, todayCompleted: 1, overdueTotal: 1, completedItems: 1 });
  });
});
