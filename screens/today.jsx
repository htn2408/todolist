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
  Alert,
} from 'react-native';
import {
  OptionsIcon,
  MoreDotsIcon,
  PlusIcon,
  CheckCircle,
  CalendarMiniIcon,
  BellMiniIcon,
  FolderIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  CloseIcon,
} from '../components/Icons';
import {
  isTaskToday,
  isTaskOverdue,
  getTaskDateStatus,
} from '../services/taskDateUtils';
import { useTasks } from '../context/TaskContext';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];
const DAYS = [
  'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'
];

export default function TodayScreen({
  onAddTask,
  onOpenCreateProject,
  tasks: propTasks,
  todayTasks: legacyTodayTasks,
  onToggleTask,
  onToggleTodayTask,
  onToggleSubtask,
  onDeleteSubtask,
  onAddSubtask,
}) {
  const now = new Date();
  const todayDateNum = now.getDate();
  const todayMonthNum = now.getMonth() + 1; // 1-12
  const todayYearNum = now.getFullYear();

  const todayLabel = `${todayDateNum} ${MONTHS[now.getMonth()]}`;
  const dayNameLabel = `· ${DAYS[now.getDay()]}`;

  // State for expanded projects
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
    rescheduleAllOverdue,
  } = useTasks();

  const allTasks = contextTasks || propTasks || legacyTodayTasks || [];

  // Filter tasks that belong to TODAY dynamically (Real calendar date matching)
  const currentTodayTasks = allTasks.filter((t) => isTaskToday(t, now));

  // Overdue tasks dynamically computed (tasks with past deadline that are not completed)
  const overdueTasks = allTasks.filter((t) => isTaskOverdue(t, now));

  const toggleTask = (id) => {
    if (contextToggle) {
      contextToggle(id);
    } else if (onToggleTask) {
      onToggleTask(id);
    } else if (onToggleTodayTask) {
      onToggleTodayTask(id);
    }
  };

  const toggleOverdueTask = (id) => {
    toggleTask(id);
  };

  const handleRescheduleOverdue = () => {
    if (overdueTasks.length === 0) {
      Alert.alert('Thông báo', 'Hiện không có công việc nào quá hạn.');
      return;
    }
    Alert.alert(
      'Dời lịch việc quá hạn',
      `Bạn có ${overdueTasks.length} công việc quá hạn. Bạn muốn dời lịch sang khi nào?`,
      [
        {
          text: 'Dời về Hôm nay (Today)',
          onPress: () => rescheduleAllOverdue('today'),
        },
        {
          text: 'Dời sang Ngày mai (Tomorrow)',
          onPress: () => rescheduleAllOverdue('tomorrow'),
        },
        {
          text: 'Hủy',
          style: 'cancel',
        },
      ]
    );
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

      {/* Top Bar Actions */}
      <View style={styles.topActionsContainer}>
        <View style={styles.actionCapsule}>
          <TouchableOpacity style={styles.capsuleBtn} activeOpacity={0.7}>
            <OptionsIcon color="#d4d4d4" size={17} />
          </TouchableOpacity>
          <View style={styles.capsuleDivider} />
          <TouchableOpacity
            style={styles.capsuleBtn}
            activeOpacity={0.7}
            onPress={onOpenCreateProject}>
            <FolderIcon color="#d4d4d4" size={15} />
          </TouchableOpacity>
          <View style={styles.capsuleDivider} />
          <TouchableOpacity style={styles.capsuleBtn} activeOpacity={0.7}>
            <MoreDotsIcon color="#d4d4d4" size={16} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Screen Title */}
      <View style={styles.titleContainer}>
        <Text style={styles.title}>Today</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {/* Overdue Section */}
        {overdueTasks.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Overdue ({overdueTasks.length})</Text>
              <TouchableOpacity
                activeOpacity={0.7}
                style={styles.rescheduleBtn}
                onPress={handleRescheduleOverdue}>
                <Text style={styles.rescheduleText}>Reschedule</Text>
                <Text style={styles.rescheduleArrow}>⌄</Text>
              </TouchableOpacity>
            </View>

            {overdueTasks.map((task) => {
              const status = getTaskDateStatus(task, now);
              return (
                <View key={task.id} style={styles.taskItem}>
                  <TouchableOpacity
                    onPress={() => toggleOverdueTask(task.id)}
                    style={styles.checkBtn}
                    activeOpacity={0.7}>
                    <CheckCircle checked={task.completed} size={20} color="#71717a" />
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

                    <Text style={styles.taskSubtitle}>
                      {status.overdueHint || task.subtitle || 'Hạn chót trước đó'} 👇
                    </Text>

                    <View style={styles.metaRow}>
                      <View style={styles.dueTag}>
                        <CalendarMiniIcon color="#ff7066" size={12} />
                        <Text style={styles.dueTextOverdue}>{status.label || task.due}</Text>
                      </View>

                      <Text style={styles.projectTag} numberOfLines={1}>
                        {task.project || 'Inbox'} <Text style={styles.hashTag}>#</Text>
                      </Text>
                    </View>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}

        {/* Current Date Section */}
        <View style={styles.dateSection}>
          <Text style={styles.dateTitle}>
            {todayLabel} <Text style={styles.dateSubtitle}>{dayNameLabel}</Text>
          </Text>

          {currentTodayTasks.length === 0 ? (
            <View style={styles.emptyTodayBox}>
              <Text style={styles.emptyTodayText}>Không có công việc nào hôm nay</Text>
            </View>
          ) : (
            currentTodayTasks.map((task) => {
              const isProject = task.isProject || (task.subtasks && task.subtasks.length > 0);
              const isExpanded = !!expandedTasks[task.id];
              const subtasks = task.subtasks || [];
              const completedSubCount = subtasks.filter((st) => st.completed).length;

              // Render Project Card in Today Screen
              if (isProject) {
                return (
                  <View key={task.id} style={styles.projectCard}>
                    <View style={styles.projectHeaderRow}>
                      <TouchableOpacity
                        onPress={() => toggleTask(task.id)}
                        style={styles.checkBtn}
                        activeOpacity={0.7}>
                        <CheckCircle
                          checked={task.completed}
                          size={20}
                          color={task.completed ? '#de4c4a' : '#71717a'}
                        />
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={styles.projectDetails}
                        activeOpacity={0.7}
                        onPress={() => toggleExpand(task.id)}
                        onLongPress={() => openEditTask && openEditTask(task)}>
                        <View style={styles.projectTitleRow}>
                          <FolderIcon color="#de4c4a" size={13} />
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

                        <View style={styles.metaRow}>
                          {task.time ? (
                            <View style={styles.timeTag}>
                              <CalendarMiniIcon color="#e88e2e" size={12} />
                              <Text style={styles.dueText}>{task.time}</Text>
                              <BellMiniIcon color="#e88e2e" size={11} />
                            </View>
                          ) : null}

                          <View style={styles.progressBadge}>
                            <Text style={styles.progressBadgeText}>
                              {completedSubCount}/{subtasks.length} việc
                            </Text>
                          </View>
                        </View>
                      </TouchableOpacity>
                    </View>

                    {/* Subtasks Accordion in Today */}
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
                                color={st.completed ? '#de4c4a' : '#737373'}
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
                          <PlusIcon color="#de4c4a" size={13} />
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
                            selectionColor="#de4c4a"
                            cursorColor="#de4c4a"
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

              // Regular Task in Today Screen
              return (
                <View key={task.id} style={styles.taskItem}>
                  <TouchableOpacity
                    onPress={() => toggleTask(task.id)}
                    style={styles.checkBtn}
                    activeOpacity={0.7}>
                    <CheckCircle checked={task.completed} size={20} color="#71717a" />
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

                    {task.time ? (
                      <View style={styles.metaRow}>
                        <View style={styles.timeTag}>
                          <CalendarMiniIcon color="#e88e2e" size={12} />
                          <Text style={styles.dueText}>{task.time}</Text>
                          <BellMiniIcon color="#e88e2e" size={11} />
                        </View>
                      </View>
                    ) : null}
                  </TouchableOpacity>
                </View>
              );
            })
          )}
        </View>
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
  topActionsContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  actionCapsule: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2d2d2d',
    borderRadius: 20,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.06)',
  },
  capsuleBtn: {
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  capsuleDivider: {
    width: 1,
    height: 14,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    marginHorizontal: 4,
  },
  titleContainer: {
    paddingHorizontal: 20,
    marginTop: 12,
    marginBottom: 8,
  },
  title: {
    fontSize: 34,
    fontWeight: '700',
    color: '#ffffff',
    letterSpacing: -0.5,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 110,
  },
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#ff7066',
  },
  rescheduleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  rescheduleText: {
    fontSize: 13,
    color: '#ff7066',
    fontWeight: '500',
  },
  rescheduleArrow: {
    fontSize: 13,
    color: '#ff7066',
  },
  taskItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#2a2a2a',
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
  taskSubtitle: {
    fontSize: 13,
    color: '#9e9e9e',
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 5,
  },
  dueTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  dueTextOverdue: {
    fontSize: 12,
    color: '#ff7066',
    fontWeight: '500',
  },
  dueText: {
    fontSize: 12,
    color: '#e88e2e',
    fontWeight: '500',
  },
  timeTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  projectTag: {
    fontSize: 12,
    color: '#71717a',
  },
  hashTag: {
    color: '#9e9e9e',
  },
  dateSection: {
    marginTop: 8,
  },
  dateTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 8,
  },
  dateSubtitle: {
    fontSize: 14,
    fontWeight: '400',
    color: '#8e8e93',
  },
  emptyTodayBox: {
    paddingVertical: 30,
    alignItems: 'center',
  },
  emptyTodayText: {
    color: '#71717a',
    fontSize: 14,
  },
  projectCard: {
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#2a2a2a',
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
    backgroundColor: '#de4c4a',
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
    backgroundColor: '#de4c4a',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 8,
  },
});