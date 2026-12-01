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
import { getTaskDateStatus } from '../services/taskDateUtils';
import { useTasks } from '../context/TaskContext';

if (
  Platform.OS === 'android' &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function InboxScreen({
  onAddTask,
  onOpenCreateProject,
  tasks: propTasks,
  onToggleTask,
  onToggleSubtask,
  onDeleteSubtask,
  onAddSubtask,
}) {
  const [internalTasks, setInternalTasks] = useState([
    {
      id: '1',
      title: 'Đánh cầu lúc vào ngày 30',
      due: '30 Oct 09:00',
      date: { dayNum: 30, month: 10, year: 2026, label: '30 Oct' },
      time: '09:00',
      completed: false,
    },
  ]);

  // State to track which projects are expanded
  const [expandedTasks, setExpandedTasks] = useState({
    project_demo: true, // open demo project by default
  });

  // State for inline subtask input per project
  const [inlineInputs, setInlineInputs] = useState({});

  const {
    tasks: contextTasks,
    toggleTask: contextToggle,
    toggleSubtask: contextToggleSub,
    deleteSubtask: contextDelSub,
    addSubtask: contextAddSub,
    openEditTask,
  } = useTasks();

  const tasks = contextTasks || propTasks || internalTasks;
  const now = new Date();

  const toggleTask = (id) => {
    if (contextToggle) {
      contextToggle(id);
    } else if (onToggleTask) {
      onToggleTask(id);
    } else {
      setInternalTasks((prev) =>
        prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
      );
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
      <StatusBar barStyle="light-content" backgroundColor="#1f1f1f" />

      {/* Header Top Actions */}
      <View style={styles.topActionsContainer}>
        <View style={styles.actionCapsule}>
          <TouchableOpacity
            style={styles.capsuleBtn}
            activeOpacity={0.7}
            accessibilityLabel="Tùy chọn hiển thị">
            <OptionsIcon color="#d4d4d4" size={17} />
          </TouchableOpacity>
          <View style={styles.capsuleDivider} />
          <TouchableOpacity
            style={styles.capsuleBtn}
            activeOpacity={0.7}
            accessibilityLabel="Tạo dự án mới"
            onPress={onOpenCreateProject}>
            <FolderIcon color="#d4d4d4" size={15} />
          </TouchableOpacity>
          <View style={styles.capsuleDivider} />
          <TouchableOpacity
            style={styles.capsuleBtn}
            activeOpacity={0.7}
            accessibilityLabel="Thao tác khác">
            <MoreDotsIcon color="#d4d4d4" size={16} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Screen Title */}
      <View style={styles.titleContainer}>
        <Text style={styles.title}>Inbox</Text>
      </View>

      {/* Task List */}
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        {tasks.map((task) => {
          const isProject = task.isProject || (task.subtasks && task.subtasks.length > 0);
          const isExpanded = !!expandedTasks[task.id];
          const subtasks = task.subtasks || [];
          const completedSubCount = subtasks.filter((st) => st.completed).length;
          const dateStatus = getTaskDateStatus(task, now);

          if (isProject) {
            return (
              <View key={task.id} style={styles.projectCard}>
                {/* Parent Task Header Row */}
                <View style={styles.projectHeaderRow}>
                  {/* Parent Checkbox */}
                  <TouchableOpacity
                    onPress={() => toggleTask(task.id)}
                    style={styles.checkBtn}
                    activeOpacity={0.7}>
                    <CheckCircle
                      checked={task.completed}
                      size={21}
                      color={task.completed ? '#de4c4a' : '#737373'}
                    />
                  </TouchableOpacity>

                  {/* Project Info & Click to Expand */}
                  <TouchableOpacity
                    style={styles.projectDetails}
                    activeOpacity={0.7}
                    onPress={() => toggleExpand(task.id)}
                    onLongPress={() => openEditTask && openEditTask(task)}>
                    <View style={styles.projectTitleRow}>
                      <View style={styles.folderBadge}>
                        <FolderIcon color="#de4c4a" size={13} />
                      </View>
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

                    {/* Metadata: Due date & Subtask progress */}
                    <View style={styles.projectMetaRow}>
                      {dateStatus.label ? (
                        <View style={styles.dueContainer}>
                          <CalendarMiniIcon color={dateStatus.color} size={12} />
                          <Text style={[styles.dueText, { color: dateStatus.color }]}>
                            {dateStatus.label}
                          </Text>
                          <BellMiniIcon color={dateStatus.color} size={11} />
                        </View>
                      ) : null}

                      {subtasks.length > 0 && (
                        <View style={styles.progressBadge}>
                          <Text style={styles.progressBadgeText}>
                            {completedSubCount}/{subtasks.length} việc
                          </Text>
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                </View>

                {/* Sub-tasks Accordion Container */}
                {isExpanded && (
                  <View style={styles.subtasksContainer}>
                    {/* List of existing subtasks */}
                    {subtasks.map((st) => (
                      <View key={st.id} style={styles.subtaskRow}>
                        {/* Checkbox tròn nhỏ */}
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

                        {/* Tên task con (gạch ngang mờ đi khi tick) */}
                        <Text
                          style={[
                            styles.subtaskTitle,
                            st.completed && styles.subtaskTitleCompleted,
                          ]}>
                          {st.title}
                        </Text>

                        {/* Icon nút xóa ở góc phải */}
                        <TouchableOpacity
                          style={styles.subtaskDeleteBtn}
                          onPress={() => onDeleteSubtask && onDeleteSubtask(task.id, st.id)}
                          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                          activeOpacity={0.7}>
                          <CloseIcon color="#737373" size={12} />
                        </TouchableOpacity>
                      </View>
                    ))}

                    {/* Inline Add Subtask Input */}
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

          // Regular single task
          return (
            <View key={task.id} style={styles.taskItem}>
              <TouchableOpacity
                onPress={() => toggleTask(task.id)}
                style={styles.checkBtn}
                activeOpacity={0.7}>
                <CheckCircle checked={task.completed} size={21} color="#737373" />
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

                {dateStatus.label ? (
                  <View style={styles.dueContainer}>
                    <CalendarMiniIcon color={dateStatus.color} size={13} />
                    <Text style={[styles.dueText, { color: dateStatus.color }]}>
                      {dateStatus.label}
                    </Text>
                    <BellMiniIcon color={dateStatus.color} size={12} />
                  </View>
                ) : null}
              </TouchableOpacity>
            </View>
          );
        })}

        {tasks.length === 0 && (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>Hộp thư đến trống</Text>
          </View>
        )}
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
    backgroundColor: '#1f1f1f',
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
    backgroundColor: '#292929',
    borderRadius: 20,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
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
  taskItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#2e2e2e',
    marginBottom: 12,
  },
  projectCard: {
    paddingBottom: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#2e2e2e',
    marginBottom: 12,
  },
  projectHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  checkBtn: {
    marginRight: 12,
    marginTop: 2,
  },
  taskDetails: {
    flex: 1,
  },
  projectDetails: {
    flex: 1,
  },
  projectTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  folderBadge: {
    marginTop: 1,
  },
  projectTitle: {
    flex: 1,
    fontSize: 16,
    color: '#ffffff',
    fontWeight: '600',
    lineHeight: 22,
  },
  chevronWrapper: {
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  projectMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
    flexWrap: 'wrap',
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
  taskTitle: {
    fontSize: 16,
    color: '#f5f5f5',
    fontWeight: '400',
    lineHeight: 22,
  },
  taskTitleCompleted: {
    textDecorationLine: 'line-through',
    color: '#737373',
  },
  dueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  dueText: {
    fontSize: 13,
    color: '#e88e2e',
    fontWeight: '500',
  },
  subtasksContainer: {
    marginLeft: 32,
    marginTop: 8,
    paddingLeft: 12,
    borderLeftWidth: 2,
    borderLeftColor: '#333333',
    gap: 8,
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
    fontSize: 14,
    color: '#d4d4d4',
    lineHeight: 20,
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
  emptyContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    color: '#737373',
    fontSize: 15,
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