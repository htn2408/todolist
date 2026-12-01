import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  TextInput,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import {
  PlusIcon,
  CheckCircle,
  CalendarMiniIcon,
  BellMiniIcon,
  InboxIcon,
  CalendarUpcomingIcon,
  MoreDotsIcon,
  FolderIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  CloseIcon,
} from '../components/Icons';
import { isTaskOnDay } from '../services/taskDateUtils';
import { useTasks } from '../context/TaskContext';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const MONTH_SHORT_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];
const DAY_FULL_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAY_INITIALS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function getWeekAndAgenda() {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth(); // 0-11
  const currentDate = now.getDate();
  const currentDay = now.getDay(); // 0 = Sun, 1 = Mon, ..., 4 = Thu

  // Monday-based offset: 0 for Mon, 1 for Tue, ..., 3 for Thu, 6 for Sun
  const mondayOffset = (currentDay + 6) % 7;
  const mondayDate = new Date(currentYear, currentMonth, currentDate - mondayOffset);

  // 1. Generate the 7 days of the current week (Monday to Sunday)
  const daysOfWeek = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(mondayDate.getFullYear(), mondayDate.getMonth(), mondayDate.getDate() + i);
    const isToday =
      d.getDate() === currentDate &&
      d.getMonth() === currentMonth &&
      d.getFullYear() === currentYear;

    const tomDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const isTomorrow =
      d.getDate() === tomDate.getDate() &&
      d.getMonth() === tomDate.getMonth() &&
      d.getFullYear() === tomDate.getFullYear();

    let monthLabel = null;
    if (d.getDate() === 1 || (i === 0 && d.getMonth() !== currentMonth)) {
      monthLabel = MONTH_SHORT_NAMES[d.getMonth()];
    }

    daysOfWeek.push({
      dayName: DAY_INITIALS[i],
      date: d.getDate(),
      month: d.getMonth() + 1, // 1-12
      year: d.getFullYear(),
      isToday,
      isTomorrow,
      monthLabel,
    });
  }

  // 2. Generate the agenda days: Today, Tomorrow, and next 7 days
  const agendaDays = [];
  for (let i = 0; i < 8; i++) {
    const d = new Date(currentYear, currentMonth, currentDate + i);
    const isToday = i === 0;
    const isTomorrow = i === 1;

    const dayName = DAY_FULL_NAMES[d.getDay()];
    const mShort = MONTH_SHORT_NAMES[d.getMonth()];

    let title = `${d.getDate()} ${mShort}`;
    if (isToday) {
      title += ` • Today • ${dayName}`;
    } else if (isTomorrow) {
      title += ` • Tomorrow • ${dayName}`;
    } else {
      title += ` • ${dayName}`;
    }

    agendaDays.push({
      key: `d_${d.getFullYear()}_${d.getMonth() + 1}_${d.getDate()}`,
      dayNum: d.getDate(),
      month: d.getMonth() + 1,
      year: d.getFullYear(),
      title,
      isToday,
      isTomorrow,
    });
  }

  const currentMonthTitle = `${MONTH_SHORT_NAMES[currentMonth]} ${currentYear}`;

  return { daysOfWeek, agendaDays, currentMonthTitle, todayDate: currentDate };
}

export default function UpcomingScreen({
  onAddTask,
  onOpenCreateProject,
  tasks: propTasks,
  onToggleTask,
  onToggleSubtask,
  onDeleteSubtask,
  onAddSubtask,
}) {
  const { daysOfWeek, agendaDays, currentMonthTitle, todayDate } = getWeekAndAgenda();
  const [selectedDay, setSelectedDay] = useState(todayDate);

  // Expanded projects state
  const [expandedTasks, setExpandedTasks] = useState({
    project_demo: true,
    project_oct1: true,
  });

  // Inline subtask input per task
  const [inlineInputs, setInlineInputs] = useState({});

  const {
    tasks: contextTasks,
    toggleTask: contextToggle,
    toggleSubtask: contextToggleSub,
    deleteSubtask: contextDelSub,
    addSubtask: contextAddSub,
    openEditTask,
  } = useTasks();

  const allTasks = contextTasks || propTasks || [];

  // Nếu người dùng chọn một ngày trong tuần trên thanh lịch mà ngày đó nằm trước hôm nay (ví dụ ngày 30)
  const selectedPastDayItem = daysOfWeek.find(
    (d) => d.date === selectedDay && !agendaDays.some((ad) => ad.dayNum === d.date)
  );

  const displayAgendaDays = selectedPastDayItem
    ? [
        {
          key: `d_${selectedPastDayItem.year}_${selectedPastDayItem.month}_${selectedPastDayItem.date}`,
          dayNum: selectedPastDayItem.date,
          month: selectedPastDayItem.month,
          year: selectedPastDayItem.year,
          title: `${selectedPastDayItem.date} ${MONTH_SHORT_NAMES[selectedPastDayItem.month - 1]} • ${DAY_FULL_NAMES[new Date(selectedPastDayItem.year, selectedPastDayItem.month - 1, selectedPastDayItem.date).getDay()]} (Đã chọn)`,
          isToday: false,
          isTomorrow: false,
          isPast: true,
        },
        ...agendaDays,
      ]
    : agendaDays;

  const getTasksForDay = (day) => {
    return allTasks.filter((t) => isTaskOnDay(t, day.dayNum, day.month, day.year));
  };

  const toggleTask = (id) => {
    if (contextToggle) {
      contextToggle(id);
    } else if (onToggleTask) {
      onToggleTask(id);
    }
  };

  const toggleExpand = (id) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpandedTasks((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleInlineAdd = (taskId) => {
    const text = inlineInputs[taskId] || '';
    if (!text.trim()) return;

    if (contextAddSub) {
      contextAddSub(taskId, text.trim());
    } else if (onAddSubtask) {
      onAddSubtask(taskId, text.trim());
    }

    setInlineInputs((prev) => ({
      ...prev,
      [taskId]: '',
    }));
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1e1e1e" />

      {/* Top Header */}
      <View style={styles.header}>
        <View style={styles.headerPlaceholder} />
        <Text style={styles.headerTitle}>Upcoming</Text>
        <View style={styles.headerActionCapsule}>
          <TouchableOpacity
            style={styles.actionBtn}
            activeOpacity={0.7}
            onPress={onOpenCreateProject}>
            <FolderIcon color="#e5e5e5" size={16} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} activeOpacity={0.7}>
            <CalendarUpcomingIcon color="#e5e5e5" size={17} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBtn} activeOpacity={0.7}>
            <MoreDotsIcon color="#e5e5e5" size={16} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Calendar Strip Section */}
      <View style={styles.calendarStrip}>
        <TouchableOpacity style={styles.monthHeader} activeOpacity={0.7}>
          <Text style={styles.monthText}>{currentMonthTitle}</Text>
          <Text style={styles.monthArrow}>›</Text>
        </TouchableOpacity>

        {/* Day Name Labels (M T W T F S S) */}
        <View style={styles.weekDaysRow}>
          {daysOfWeek.map((item, idx) => (
            <Text key={idx} style={styles.weekDayLabel}>
              {item.dayName}
            </Text>
          ))}
        </View>

        {/* Day Numbers Grid */}
        <View style={styles.datesRow}>
          {daysOfWeek.map((item, idx) => {
            const isSelected = selectedDay === item.date;
            const dayTasks = getTasksForDay({ dayNum: item.date, month: item.month, year: item.year });
            const hasTasks = dayTasks.length > 0;

            return (
              <TouchableOpacity
                key={idx}
                onPress={() => setSelectedDay(item.date)}
                activeOpacity={0.8}
                style={styles.dayCol}>
                {item.monthLabel && (
                  <Text style={styles.monthSubLabel}>{item.monthLabel}</Text>
                )}

                <View
                  style={[
                    styles.dateCircle,
                    isSelected && styles.dateCircleSelected,
                  ]}>
                  <Text
                    style={[
                      styles.dateText,
                      isSelected && styles.dateTextSelected,
                      item.date === 28 && styles.dateTextInactive,
                    ]}>
                    {item.date}
                  </Text>
                </View>

                {hasTasks && !isSelected && <View style={styles.dotIndicator} />}
                {item.date === 1 && !isSelected && !hasTasks && (
                  <View style={styles.barIndicator} />
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Agenda Timeline */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {displayAgendaDays.map((day) => {
          const dayTasks = getTasksForDay(day);
          const hasTasks = dayTasks.length > 0;
          const isActive = day.isToday || day.isTomorrow || hasTasks;

          return (
            <View key={day.key} style={styles.agendaSection}>
              {/* Day Header */}
              <Text
                style={[
                  styles.agendaTitleInactive,
                  isActive && styles.agendaTitleActive,
                ]}>
                {day.title}
              </Text>

              {/* Tasks List for this day */}
              {dayTasks.map((task) => {
                const isProject = task.isProject || (task.subtasks && task.subtasks.length > 0);
                const isExpanded = !!expandedTasks[task.id];
                const subtasks = task.subtasks || [];
                const completedSubCount = subtasks.filter((st) => st.completed).length;

                // Project Card in Upcoming
                if (isProject) {
                  return (
                    <View key={task.id} style={styles.projectCard}>
                      <View style={styles.projectHeaderRow}>
                        {/* Parent Checkbox */}
                        <TouchableOpacity
                          onPress={() => onToggleTask && onToggleTask(task.id)}
                          style={styles.checkBtn}
                          activeOpacity={0.7}>
                          <CheckCircle
                            checked={task.completed}
                            size={20}
                            color={task.completed ? '#dc4c3e' : '#6b6b6b'}
                          />
                        </TouchableOpacity>

                        {/* Project Body */}
                        <TouchableOpacity
                          style={styles.projectDetails}
                          activeOpacity={0.7}
                          onPress={() => toggleExpand(task.id)}
                          onLongPress={() => openEditTask && openEditTask(task)}>
                          <View style={styles.projectTitleRow}>
                            <FolderIcon color="#dc4c3e" size={13} />
                            <Text
                              style={[
                                styles.projectTitle,
                                task.completed && styles.taskTitleCompleted,
                              ]}>
                              {task.title}
                            </Text>
                            <View style={styles.chevronWrapper}>
                              {isExpanded ? (
                                <ChevronUpIcon color="#8e8e93" size={13} />
                              ) : (
                                <ChevronDownIcon color="#8e8e93" size={13} />
                              )}
                            </View>
                          </View>

                          {/* Meta: Time & Subtasks count */}
                          <View style={styles.metaRow}>
                            <View style={styles.timeTag}>
                              <CalendarMiniIcon color="#d97706" size={12} />
                              <Text style={styles.timeText}>
                                {task.time || (task.due ? task.due.replace(/today|tomorrow/gi, '').trim() : 'Trong ngày')}
                              </Text>
                              <BellMiniIcon color="#d97706" size={11} />
                            </View>

                            <View style={styles.progressBadge}>
                              <Text style={styles.progressBadgeText}>
                                {completedSubCount}/{subtasks.length} việc
                              </Text>
                            </View>
                          </View>
                        </TouchableOpacity>
                      </View>

                      {/* Sub-tasks Accordion */}
                      {isExpanded && (
                        <View style={styles.subtasksContainer}>
                          {subtasks.map((st) => (
                            <View key={st.id} style={styles.subtaskRow}>
                              <TouchableOpacity
                                style={styles.subtaskCheckBtn}
                                onPress={() => onToggleSubtask && onToggleSubtask(task.id, st.id)}
                                activeOpacity={0.7}
                                hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
                                <CheckCircle
                                  checked={st.completed}
                                  size={16}
                                  color={st.completed ? '#dc4c3e' : '#737373'}
                                />
                              </TouchableOpacity>

                              <Text
                                style={[
                                  styles.subtaskTitle,
                                  st.completed && styles.subtaskTitleCompleted,
                                ]}>
                                {st.title}
                              </Text>

                              <TouchableOpacity
                                style={styles.subtaskDeleteBtn}
                                onPress={() => onDeleteSubtask && onDeleteSubtask(task.id, st.id)}
                                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                                activeOpacity={0.7}>
                                <CloseIcon color="#737373" size={12} />
                              </TouchableOpacity>
                            </View>
                          ))}

                          {/* Inline Add Subtask */}
                          <View style={styles.inlineAddRow}>
                            <PlusIcon color="#dc4c3e" size={13} />
                            <TextInput
                              style={styles.inlineInput}
                              placeholder="Thêm việc con..."
                              placeholderTextColor="#5a5a5a"
                              value={inlineInputs[task.id] || ''}
                              onChangeText={(val) =>
                                setInlineInputs((prev) => ({ ...prev, [task.id]: val }))
                              }
                              onSubmitEditing={() => handleInlineAdd(task.id)}
                              returnKeyType="done"
                              selectionColor="#dc4c3e"
                              cursorColor="#dc4c3e"
                            />
                            {(inlineInputs[task.id] || '').trim().length > 0 && (
                              <TouchableOpacity
                                style={styles.inlineAddBtn}
                                onPress={() => handleInlineAdd(task.id)}
                                activeOpacity={0.8}>
                                <Text style={styles.inlineAddBtnText}>Thêm</Text>
                              </TouchableOpacity>
                            )}
                          </View>
                        </View>
                      )}
                    </View>
                  );
                }

                // Regular Single Task in Upcoming
                return (
                  <View key={task.id} style={styles.taskItem}>
                    <TouchableOpacity
                      onPress={() => toggleTask(task.id)}
                      style={styles.checkBtn}
                      activeOpacity={0.7}>
                      <CheckCircle
                        checked={task.completed}
                        size={20}
                        color={task.completed ? '#dc4c3e' : '#6b6b6b'}
                      />
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.taskDetails}
                      activeOpacity={0.7}
                      onPress={() => openEditTask && openEditTask(task)}>
                      <Text
                        style={[
                          styles.taskTitle,
                          task.completed && styles.taskTitleCompleted,
                        ]}>
                        {task.title}
                      </Text>

                      <View style={styles.metaRow}>
                        <View style={styles.timeTag}>
                          <CalendarMiniIcon color="#d97706" size={13} />
                          <Text style={styles.timeText}>
                            {task.time || (task.due ? task.due.replace(/today|tomorrow/gi, '').trim() : 'Trong ngày')}
                          </Text>
                          <BellMiniIcon color="#d97706" size={12} />
                        </View>

                        <View style={styles.inboxTag}>
                          <Text style={styles.inboxTagText}>{task.project || 'Inbox'}</Text>
                          <InboxIcon color="#8c8c8c" size={13} />
                        </View>
                      </View>
                    </TouchableOpacity>
                  </View>
                );
              })}
            </View>
          );
        })}
      </ScrollView>

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        activeOpacity={0.85}
        onPress={() => onAddTask && onAddTask()}>
        <PlusIcon color="#ffffff" size={24} />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1e1e',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  headerPlaceholder: {
    width: 60,
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#ffffff',
    textAlign: 'center',
  },
  headerActionCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2d2d2d',
    borderRadius: 16,
    paddingVertical: 4,
    paddingHorizontal: 10,
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  actionBtn: {
    padding: 2,
  },
  calendarStrip: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2a2a',
  },
  monthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 14,
  },
  monthText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#ffffff',
  },
  monthArrow: {
    fontSize: 18,
    color: '#a3a3a3',
    fontWeight: 'bold',
  },
  weekDaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  weekDayLabel: {
    width: 38,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '500',
    color: '#7d7d7d',
  },
  datesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  dayCol: {
    width: 38,
    alignItems: 'center',
    justifyContent: 'flex-start',
    minHeight: 46,
  },
  monthSubLabel: {
    fontSize: 10,
    color: '#a3a3a3',
    fontWeight: '500',
    marginBottom: 1,
  },
  dateCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dateCircleSelected: {
    backgroundColor: '#dc4c3e',
    shadowColor: '#dc4c3e',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 4,
  },
  dateText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#ffffff',
  },
  dateTextSelected: {
    fontWeight: '700',
    color: '#ffffff',
  },
  dateTextInactive: {
    color: '#71717a',
  },
  dotIndicator: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#dc4c3e',
    marginTop: 4,
  },
  barIndicator: {
    width: 22,
    height: 3,
    borderRadius: 1.5,
    backgroundColor: '#666666',
    marginTop: 4,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 110,
    gap: 18,
  },
  agendaSection: {
    marginBottom: 6,
  },
  agendaTitleInactive: {
    fontSize: 15,
    fontWeight: '700',
    color: '#8c8c8c',
    marginBottom: 6,
  },
  agendaTitleActive: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 8,
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#282828',
  },
  checkBtn: {
    marginRight: 12,
    marginTop: 2,
  },
  taskDetails: {
    flex: 1,
  },
  taskTitle: {
    fontSize: 15,
    color: '#f5f5f5',
    fontWeight: '400',
    lineHeight: 21,
  },
  taskTitleCompleted: {
    textDecorationLine: 'line-through',
    color: '#71717a',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  timeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timeText: {
    fontSize: 12.5,
    color: '#d97706',
    fontWeight: '500',
  },
  inboxTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  inboxTagText: {
    fontSize: 13,
    color: '#8c8c8c',
  },
  projectCard: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#282828',
  },
  projectHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  projectDetails: {
    flex: 1,
  },
  projectTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  projectTitle: {
    flex: 1,
    fontSize: 15,
    color: '#ffffff',
    fontWeight: '600',
    lineHeight: 21,
  },
  chevronWrapper: {
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  progressBadge: {
    backgroundColor: '#2e2e2e',
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 8,
  },
  progressBadgeText: {
    color: '#a3a3a3',
    fontSize: 11,
    fontWeight: '600',
  },
  subtasksContainer: {
    marginLeft: 32,
    marginTop: 8,
    paddingLeft: 12,
    borderLeftWidth: 2,
    borderLeftColor: '#333333',
    gap: 7,
  },
  subtaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 3,
    gap: 9,
  },
  subtaskCheckBtn: {
    padding: 1,
  },
  subtaskTitle: {
    flex: 1,
    fontSize: 13.5,
    color: '#d4d4d4',
    lineHeight: 19,
  },
  subtaskTitleCompleted: {
    textDecorationLine: 'line-through',
    color: '#636363',
  },
  subtaskDeleteBtn: {
    padding: 4,
  },
  inlineAddRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
    paddingVertical: 2,
  },
  inlineInput: {
    flex: 1,
    color: '#ffffff',
    fontSize: 13,
    paddingVertical: 4,
  },
  inlineAddBtn: {
    backgroundColor: '#dc4c3e',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
  },
  inlineAddBtnText: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 90,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#e3514a',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 8,
  },
});