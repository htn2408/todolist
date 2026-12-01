import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  ScrollView,
  SafeAreaView,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import {
  CalendarMiniIcon,
  PlusIcon,
  CloseIcon,
  FolderIcon,
  TrashIcon,
  CheckCircle,
} from './Icons';
import DatePickerModal from './DatePickerModal';
import { useTasks } from '../context/TaskContext';
import { getTaskDateObject, MONTH_NAMES } from '../services/taskDateUtils';
import { decomposeTaskHybrid, isComplexTask } from '../services/taskDecompositionEngine';

export default function EditTaskModal() {
  const { editingTask, closeEditTask, updateTask, deleteTask } = useTasks();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedProject, setSelectedProject] = useState('Inbox');
  const [showProjectPicker, setShowProjectPicker] = useState(false);
  const [selectedDateInfo, setSelectedDateInfo] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Subtasks state for projects
  const [subtasks, setSubtasks] = useState([]);
  const [subtaskInput, setSubtaskInput] = useState('');

  // AI Task Decomposition State
  const [isDecomposing, setIsDecomposing] = useState(false);
  const [showDecomposeModal, setShowDecomposeModal] = useState(false);
  const [suggestedSubtasks, setSuggestedSubtasks] = useState([]);
  const [selectedSuggestions, setSelectedSuggestions] = useState({});
  const [suggestedPlanTitle, setSuggestedPlanTitle] = useState('');
  const [aiSource, setAiSource] = useState('Google Gemini Flash');

  const projects = ['Inbox', 'Work', 'Personal', 'Shopping'];

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title || '');
      setDescription(editingTask.description || '');
      setSelectedProject(editingTask.project || 'Inbox');

      let initialDate = editingTask.date || null;
      if (!initialDate || !initialDate.dayNum) {
        const dObj = getTaskDateObject(editingTask);
        if (dObj) {
          const mName = MONTH_NAMES[dObj.getMonth()];
          initialDate = {
            dayNum: dObj.getDate(),
            month: dObj.getMonth() + 1,
            year: dObj.getFullYear(),
            label: `${dObj.getDate()} ${mName}`,
          };
        }
      }

      setSelectedDateInfo({
        date: initialDate,
        time: editingTask.time || null,
        dateLabel: initialDate?.label || editingTask.date?.label || (editingTask.due ? editingTask.due.split(' ')[0] : null),
        reminders: editingTask.reminders || ['30m', '10m', '0m'],
      });
      setSubtasks(editingTask.subtasks ? [...editingTask.subtasks] : []);
      setSubtaskInput('');
      setShowProjectPicker(false);
    }
  }, [editingTask]);

  if (!editingTask) return null;

  const handleDateConfirm = (data) => {
    setSelectedDateInfo(data);
    setShowDatePicker(false);
  };

  const handleClearDate = () => {
    setSelectedDateInfo(null);
  };

  const handleAddSubtask = () => {
    const trimmed = subtaskInput.trim();
    if (!trimmed) return;

    setSubtasks((prev) => [
      ...prev,
      {
        id: Date.now().toString() + '_' + Math.random().toString(36).substr(2, 4),
        title: trimmed,
        completed: false,
      },
    ]);
    setSubtaskInput('');
  };

  const handleToggleSubtask = (id) => {
    setSubtasks((prev) =>
      prev.map((st) => (st.id === id ? { ...st, completed: !st.completed } : st))
    );
  };

  const handleDeleteSubtask = (id) => {
    setSubtasks((prev) => prev.filter((st) => st.id !== id));
  };

  const handleTriggerDecompose = async () => {
    if (!title.trim()) {
      Alert.alert('Gợi ý từ AI', 'Vui lòng nhập tên công việc trước để AI có thể phân tích và chia nhỏ.');
      return;
    }
    setIsDecomposing(true);
    try {
      const result = await decomposeTaskHybrid(title, description);
      if (result && result.subtasks && result.subtasks.length > 0) {
        setSuggestedPlanTitle(result.suggestedTitle);
        setSuggestedSubtasks(result.subtasks);
        setAiSource(result.source || 'Google Gemini Flash');
        const initialSelected = {};
        result.subtasks.forEach((_, idx) => {
          initialSelected[idx] = true;
        });
        setSelectedSuggestions(initialSelected);
        setShowDecomposeModal(true);
      }
    } catch (err) {
      console.warn('Decompose error:', err);
    } finally {
      setIsDecomposing(false);
    }
  };

  const toggleSelectSuggestion = (index) => {
    setSelectedSuggestions((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const handleApplyDecomposed = () => {
    const toAdd = suggestedSubtasks.filter((_, idx) => !!selectedSuggestions[idx]);
    if (toAdd.length === 0) {
      Alert.alert('Thông báo', 'Vui lòng chọn ít nhất 1 bước để thêm vào công việc.');
      return;
    }

    const newItems = toAdd.map((stTitle, idx) => ({
      id: Date.now().toString() + '_' + idx + '_' + Math.random().toString(36).substr(2, 4),
      title: stTitle,
      completed: false,
    }));

    setSubtasks((prev) => [...prev, ...newItems]);
    setShowDecomposeModal(false);
  };

  const handleSave = () => {
    if (!title.trim()) {
      Alert.alert('Lỗi', 'Tên công việc không được để trống.');
      return;
    }

    let finalSubtasks = [...subtasks];
    if (subtaskInput.trim()) {
      finalSubtasks.push({
        id: Date.now().toString() + '_' + Math.random().toString(36).substr(2, 4),
        title: subtaskInput.trim(),
        completed: false,
      });
    }

    let dueString = '';
    if (selectedDateInfo?.dateLabel) {
      dueString = selectedDateInfo.dateLabel;
      if (selectedDateInfo.time) {
        dueString += ` ${selectedDateInfo.time}`;
      }
    } else if (selectedDateInfo?.time) {
      dueString = selectedDateInfo.time;
    }

    updateTask(editingTask.id, {
      title: title.trim(),
      description: description.trim(),
      project: selectedProject,
      due: dueString,
      date: selectedDateInfo?.date || null,
      time: selectedDateInfo?.time || null,
      reminders: selectedDateInfo?.reminders || ['30m', '10m', '0m'],
      subtasks: finalSubtasks,
    });
  };

  const handleDelete = () => {
    Alert.alert(
      'Xóa công việc',
      `Bạn có chắc chắn muốn xóa "${editingTask.title}"?`,
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: () => {
            deleteTask(editingTask.id);
          },
        },
      ]
    );
  };

  const getDatePillLabel = () => {
    if (!selectedDateInfo) return 'Đặt hạn chót';
    const datePart = selectedDateInfo.dateLabel || '';
    const timePart = selectedDateInfo.time || '';
    if (datePart && timePart) {
      return `${datePart} ${timePart}`;
    }
    return datePart || timePart || 'Đặt hạn chót';
  };

  const hasDateSelected = !!selectedDateInfo && (!!selectedDateInfo.dateLabel || !!selectedDateInfo.time);

  return (
    <Modal
      visible={!!editingTask}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={closeEditTask}>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor="#1a1a1a" />

        {/* Top Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.headerBtn}
            onPress={closeEditTask}
            activeOpacity={0.7}>
            <Text style={styles.cancelText}>Đóng</Text>
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Chi tiết công việc</Text>

          <TouchableOpacity
            style={[styles.headerBtn, !title.trim() && styles.headerBtnDisabled]}
            onPress={handleSave}
            disabled={!title.trim()}
            activeOpacity={0.7}>
            <Text
              style={[
                styles.saveText,
                title.trim() ? styles.saveTextActive : styles.saveTextDisabled,
              ]}>
              Lưu
            </Text>
          </TouchableOpacity>
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardContainer}>
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}>
            {/* Title & Description Section */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionLabel}>TÊN CÔNG VIỆC</Text>
              <TextInput
                style={styles.titleInput}
                placeholder="Tên công việc..."
                placeholderTextColor="#666666"
                value={title}
                onChangeText={setTitle}
                selectionColor="#de4c4a"
                cursorColor="#de4c4a"
                multiline
              />

              <View style={styles.divider} />

              <Text style={styles.sectionLabel}>GHI CHÚ / MÔ TẢ</Text>
              <TextInput
                style={styles.descInput}
                placeholder="Thêm mô tả chi tiết..."
                placeholderTextColor="#5a5a5a"
                value={description}
                onChangeText={setDescription}
                selectionColor="#de4c4a"
                cursorColor="#de4c4a"
                multiline
              />
            </View>

            {/* Project Picker & Deadline Setting */}
            <View style={styles.sectionCard}>
              <Text style={styles.sectionLabel}>DỰ ÁN & HẠN CHÓT</Text>

              {/* Project Selection Row */}
              <View style={styles.optionRow}>
                <Text style={styles.optionName}>Dự án:</Text>
                <TouchableOpacity
                  style={styles.projectPillBtn}
                  activeOpacity={0.7}
                  onPress={() => setShowProjectPicker((prev) => !prev)}>
                  <FolderIcon color="#de4c4a" size={15} />
                  <Text style={styles.projectPillText}>{selectedProject}</Text>
                  <Text style={styles.dropdownArrow}>⌄</Text>
                </TouchableOpacity>
              </View>

              {/* Dropdown Items */}
              {showProjectPicker && (
                <View style={styles.projectDropdown}>
                  {projects.map((proj) => (
                    <TouchableOpacity
                      key={proj}
                      style={[
                        styles.projectDropdownItem,
                        selectedProject === proj && styles.projectDropdownItemActive,
                      ]}
                      onPress={() => {
                        setSelectedProject(proj);
                        setShowProjectPicker(false);
                      }}>
                      <Text
                        style={[
                          styles.projectDropdownText,
                          selectedProject === proj && styles.projectDropdownTextActive,
                        ]}>
                        {proj}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              <View style={styles.divider} />

              {/* Deadline Setting Row */}
              <View style={styles.optionRow}>
                <Text style={styles.optionName}>Hạn chót:</Text>
                <View style={styles.dateRow}>
                  <TouchableOpacity
                    style={[
                      styles.datePillBtn,
                      hasDateSelected && styles.datePillBtnActive,
                    ]}
                    activeOpacity={0.7}
                    onPress={() => setShowDatePicker(true)}>
                    <CalendarMiniIcon
                      color={hasDateSelected ? '#de4c4a' : '#a3a3a3'}
                      size={15}
                    />
                    <Text
                      style={[
                        styles.datePillText,
                        hasDateSelected && styles.datePillTextActive,
                      ]}>
                      {getDatePillLabel()}
                    </Text>
                  </TouchableOpacity>

                  {hasDateSelected && (
                    <TouchableOpacity
                      style={styles.clearDateBtn}
                      onPress={handleClearDate}
                      activeOpacity={0.7}>
                      <CloseIcon color="#8e8e93" size={12} />
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </View>

            {/* Subtasks Section with AI Breakdown */}
            <View style={styles.sectionCard}>
              <View style={styles.subtasksHeaderRow}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Text style={styles.sectionLabel}>VIỆC CON (SUB-TASKS)</Text>
                  {subtasks.length > 0 && (
                    <View style={styles.countBadge}>
                      <Text style={styles.countBadgeText}>{subtasks.length}</Text>
                    </View>
                  )}
                </View>

                {/* Nút bấm AI Phân rã mục tiêu thông minh */}
                <TouchableOpacity
                  style={[styles.aiBreakdownPillBtn, isDecomposing && { opacity: 0.6 }]}
                  onPress={handleTriggerDecompose}
                  disabled={isDecomposing}
                  activeOpacity={0.8}>
                  <Text style={styles.aiBreakdownPillText}>
                    {isDecomposing ? '⏳ Đang phân tích...' : '✨ AI Phân rã'}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Danh sách subtasks hiện tại */}
              {subtasks.map((st) => (
                <View key={st.id} style={styles.subtaskItem}>
                  <TouchableOpacity
                    onPress={() => handleToggleSubtask(st.id)}
                    activeOpacity={0.7}
                    hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}>
                    <CheckCircle
                      checked={st.completed}
                      size={17}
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
                    onPress={() => handleDeleteSubtask(st.id)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    activeOpacity={0.7}>
                    <CloseIcon color="#888888" size={13} />
                  </TouchableOpacity>
                </View>
              ))}

              {/* Khối gợi ý thông minh nếu chưa có subtask nào */}
              {subtasks.length === 0 && (
                <View style={styles.aiBannerBox}>
                  <View style={styles.aiBannerHeader}>
                    <Text style={styles.aiBannerIcon}>✨</Text>
                    <Text style={styles.aiBannerTitle}>
                      {isComplexTask(title)
                        ? 'Mục tiêu phức hợp cần chia nhỏ?'
                        : 'Chia nhỏ thành các bước hành động?'}
                    </Text>
                  </View>
                  <Text style={styles.aiBannerDesc}>
                    Trợ lý AI có thể tự động bóc tách lộ trình thực hiện cho "{title || 'công việc này'}".
                  </Text>
                  <TouchableOpacity
                    style={[styles.aiBannerActionBtn, isDecomposing && { opacity: 0.6 }]}
                    onPress={handleTriggerDecompose}
                    disabled={isDecomposing}
                    activeOpacity={0.8}>
                    <Text style={styles.aiBannerActionBtnText}>
                      {isDecomposing ? '⏳ Gemini đang xử lý...' : '✨ Gợi ý các bước với AI'}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* Ô thêm subtask thủ công */}
              <View style={styles.addSubtaskRow}>
                <PlusIcon color="#de4c4a" size={15} />
                <TextInput
                  style={styles.subtaskInput}
                  placeholder="Thêm việc con thủ công..."
                  placeholderTextColor="#666666"
                  value={subtaskInput}
                  onChangeText={setSubtaskInput}
                  onSubmitEditing={handleAddSubtask}
                  returnKeyType="done"
                  selectionColor="#de4c4a"
                  cursorColor="#de4c4a"
                />
                {subtaskInput.trim().length > 0 && (
                  <TouchableOpacity
                    style={styles.addSubtaskBtn}
                    onPress={handleAddSubtask}
                    activeOpacity={0.8}>
                    <Text style={styles.addSubtaskBtnText}>Thêm</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Created At Timestamp Info */}
            {(() => {
              let ts = editingTask?.createdAt;
              if (!ts && editingTask?.id) {
                const parsed = parseInt(editingTask.id, 10);
                if (!isNaN(parsed) && parsed > 1600000000000) {
                  ts = parsed;
                }
              }
              if (!ts) return null;
              const d = new Date(ts);
              const hh = d.getHours().toString().padStart(2, '0');
              const mm = d.getMinutes().toString().padStart(2, '0');
              const dd = d.getDate().toString().padStart(2, '0');
              const mo = (d.getMonth() + 1).toString().padStart(2, '0');
              const yyyy = d.getFullYear();
              return (
                <View style={styles.createdInfoContainer}>
                  <Text style={styles.createdInfoText}>
                    Được tạo lúc: {hh}:{mm}, ngày {dd}/{mo}/{yyyy}
                  </Text>
                </View>
              );
            })()}

            {/* Delete Task Button */}
            <TouchableOpacity
              style={styles.deleteButton}
              activeOpacity={0.75}
              onPress={handleDelete}>
              <TrashIcon color="#ef4444" size={18} />
              <Text style={styles.deleteButtonText}>Xóa công việc này</Text>
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>

        {/* Date Picker Modal */}
        <DatePickerModal
          visible={showDatePicker}
          initialDate={selectedDateInfo?.date}
          initialTime={selectedDateInfo?.time}
          onClose={() => setShowDatePicker(false)}
          onConfirm={handleDateConfirm}
        />

        {/* Modal AI Gợi ý Phân rã Subtasks */}
        <Modal
          visible={showDecomposeModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowDecomposeModal(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.decomposeModalCard}>
              <View style={styles.decomposeModalHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.decomposeModalTag}>
                    ✨ {aiSource ? aiSource.toUpperCase() : 'TRỢ LÝ AI TODOLIST'}
                  </Text>
                  <Text style={styles.decomposeModalTitle}>
                    {suggestedPlanTitle || 'Lộ trình gợi ý'}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => setShowDecomposeModal(false)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  style={styles.closeDecomposeBtn}>
                  <CloseIcon color="#888888" size={14} />
                </TouchableOpacity>
              </View>

              <Text style={styles.decomposeModalSubtitle}>
                AI đã phân rã mục tiêu này thành các bước cụ thể. Chọn các bước bạn muốn đưa vào công việc:
              </Text>

              <ScrollView style={styles.decomposeList} showsVerticalScrollIndicator={false}>
                {suggestedSubtasks.map((stText, idx) => {
                  const isChecked = !!selectedSuggestions[idx];
                  return (
                    <TouchableOpacity
                      key={idx}
                      style={[
                        styles.decomposeItem,
                        isChecked && styles.decomposeItemActive,
                      ]}
                      activeOpacity={0.7}
                      onPress={() => toggleSelectSuggestion(idx)}>
                      <CheckCircle
                        checked={isChecked}
                        size={18}
                        color={isChecked ? '#de4c4a' : '#555555'}
                      />
                      <Text
                        style={[
                          styles.decomposeItemText,
                          isChecked && styles.decomposeItemTextActive,
                        ]}>
                        {stText}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>

              <View style={styles.decomposeActionRow}>
                <TouchableOpacity
                  style={styles.decomposeCancelBtn}
                  onPress={() => setShowDecomposeModal(false)}
                  activeOpacity={0.7}>
                  <Text style={styles.decomposeCancelText}>Đóng</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.decomposeApplyBtn}
                  onPress={handleApplyDecomposed}
                  activeOpacity={0.8}>
                  <Text style={styles.decomposeApplyText}>
                    Áp dụng ({Object.values(selectedSuggestions).filter(Boolean).length} bước)
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#2b2b2b',
    backgroundColor: '#1f1f1f',
  },
  headerBtn: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  headerBtnDisabled: {
    opacity: 0.5,
  },
  cancelText: {
    color: '#a3a3a3',
    fontSize: 16,
  },
  headerTitle: {
    color: '#ffffff',
    fontSize: 17,
    fontWeight: '700',
  },
  saveText: {
    fontSize: 16,
    fontWeight: '700',
  },
  saveTextActive: {
    color: '#de4c4a',
  },
  saveTextDisabled: {
    color: '#555555',
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    gap: 16,
    paddingBottom: 40,
  },
  sectionCard: {
    backgroundColor: '#242424',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8e8e93',
    letterSpacing: 0.5,
    marginBottom: 8,
  },
  titleInput: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '600',
    paddingVertical: 6,
    minHeight: 40,
  },
  descInput: {
    color: '#d4d4d4',
    fontSize: 14,
    paddingVertical: 6,
    minHeight: 36,
    lineHeight: 20,
  },
  divider: {
    height: 1,
    backgroundColor: '#303030',
    marginVertical: 12,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  optionName: {
    color: '#d4d4d4',
    fontSize: 14,
    fontWeight: '500',
  },
  projectPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#303030',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    gap: 6,
  },
  projectPillText: {
    color: '#f0f0f0',
    fontSize: 14,
    fontWeight: '600',
  },
  dropdownArrow: {
    color: '#8e8e93',
    fontSize: 13,
    marginTop: -2,
  },
  projectDropdown: {
    backgroundColor: '#2c2c2c',
    borderRadius: 12,
    marginTop: 8,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    overflow: 'hidden',
  },
  projectDropdownItem: {
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  projectDropdownItemActive: {
    backgroundColor: 'rgba(222, 76, 74, 0.15)',
  },
  projectDropdownText: {
    color: '#d4d4d4',
    fontSize: 14,
  },
  projectDropdownTextActive: {
    color: '#ff7066',
    fontWeight: '600',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  datePillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#303030',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    gap: 6,
  },
  datePillBtnActive: {
    backgroundColor: 'rgba(222, 76, 74, 0.22)',
  },
  datePillText: {
    color: '#cccccc',
    fontSize: 13,
    fontWeight: '500',
  },
  datePillTextActive: {
    color: '#ff7066',
    fontWeight: '600',
  },
  clearDateBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#303030',
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtasksHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  countBadge: {
    backgroundColor: '#333333',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  countBadgeText: {
    color: '#de4c4a',
    fontSize: 12,
    fontWeight: '700',
  },
  subtaskItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 9,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#303030',
    gap: 10,
  },
  subtaskTitle: {
    flex: 1,
    color: '#f0f0f0',
    fontSize: 14,
  },
  subtaskTitleCompleted: {
    color: '#71717a',
    textDecorationLine: 'line-through',
  },
  subtaskDeleteBtn: {
    padding: 6,
  },
  addSubtaskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#2e2e2e',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 4,
    marginTop: 10,
    gap: 8,
  },
  subtaskInput: {
    flex: 1,
    color: '#ffffff',
    fontSize: 14,
    paddingVertical: 6,
  },
  addSubtaskBtn: {
    backgroundColor: '#de4c4a',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  addSubtaskBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    borderRadius: 14,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.25)',
    gap: 8,
    marginTop: 8,
  },
  deleteButtonText: {
    color: '#ef4444',
    fontSize: 15,
    fontWeight: '600',
  },
  createdInfoContainer: {
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 6,
  },
  createdInfoText: {
    color: '#888888',
    fontSize: 12,
    fontStyle: 'italic',
  },
  // AI Decomposition Styles
  aiBreakdownPillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(124, 58, 237, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(124, 58, 237, 0.4)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  aiBreakdownPillText: {
    color: '#c084fc',
    fontSize: 12,
    fontWeight: '700',
  },
  aiBannerBox: {
    backgroundColor: 'rgba(124, 58, 237, 0.1)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(124, 58, 237, 0.25)',
    padding: 12,
    marginVertical: 10,
  },
  aiBannerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  aiBannerIcon: {
    fontSize: 14,
  },
  aiBannerTitle: {
    color: '#e9d5ff',
    fontSize: 13,
    fontWeight: '700',
  },
  aiBannerDesc: {
    color: '#a8a29e',
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 10,
  },
  aiBannerActionBtn: {
    backgroundColor: '#7c3aed',
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 10,
    alignSelf: 'flex-start',
  },
  aiBannerActionBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  decomposeModalCard: {
    width: '100%',
    maxHeight: '80%',
    backgroundColor: '#202022',
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
  decomposeModalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  decomposeModalTag: {
    color: '#a855f7',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  decomposeModalTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  closeDecomposeBtn: {
    padding: 4,
  },
  decomposeModalSubtitle: {
    color: '#a1a1aa',
    fontSize: 12,
    marginBottom: 14,
    lineHeight: 16,
  },
  decomposeList: {
    maxHeight: 260,
    marginBottom: 16,
  },
  decomposeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#28282b',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#353539',
    gap: 10,
  },
  decomposeItemActive: {
    backgroundColor: 'rgba(222, 76, 74, 0.1)',
    borderColor: 'rgba(222, 76, 74, 0.35)',
  },
  decomposeItemText: {
    flex: 1,
    color: '#9ca3af',
    fontSize: 13,
    lineHeight: 18,
  },
  decomposeItemTextActive: {
    color: '#f4f4f5',
    fontWeight: '500',
  },
  decomposeActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
  },
  decomposeCancelBtn: {
    flex: 1,
    backgroundColor: '#333336',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  decomposeCancelText: {
    color: '#d4d4d8',
    fontSize: 14,
    fontWeight: '600',
  },
  decomposeApplyBtn: {
    flex: 2,
    backgroundColor: '#de4c4a',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#de4c4a',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  decomposeApplyText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '700',
  },
});
