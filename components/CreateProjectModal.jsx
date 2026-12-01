import React, { useState, useRef } from 'react';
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
} from 'react-native';
import {
  CalendarMiniIcon,
  PlusIcon,
  CloseIcon,
  TrashMiniIcon,
  FolderIcon,
} from './Icons';
import DatePickerModal from './DatePickerModal';
import { parseNaturalLanguageDate } from '../services/smartDateParser';

export default function CreateProjectModal({ visible, onClose, onSaveProject }) {
  const [title, setTitle] = useState('');
  const [subtasks, setSubtasks] = useState([]);
  const [subtaskInput, setSubtaskInput] = useState('');
  const [selectedDateInfo, setSelectedDateInfo] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Smart Date State
  const [smartParsed, setSmartParsed] = useState(null);
  const [isSmartDateDismissed, setIsSmartDateDismissed] = useState(false);
  const isManualDateSet = useRef(false);

  const subtaskInputRef = useRef(null);

  const resetForm = () => {
    setTitle('');
    setSubtasks([]);
    setSubtaskInput('');
    setSelectedDateInfo(null);
    setSmartParsed(null);
    setIsSmartDateDismissed(false);
    isManualDateSet.current = false;
  };

  const handleTitleChange = (text) => {
    setTitle(text);
    if (!text.trim()) {
      setIsSmartDateDismissed(false);
      setSmartParsed(null);
      if (!isManualDateSet.current) {
        setSelectedDateInfo(null);
      }
      return;
    }

    if (!isManualDateSet.current && !isSmartDateDismissed) {
      const parsed = parseNaturalLanguageDate(text);
      if (parsed) {
        setSmartParsed(parsed);
        setSelectedDateInfo({
          date: parsed.date,
          time: parsed.time,
          dateLabel: parsed.dateLabel,
          reminders: parsed.reminders,
        });
      } else if (smartParsed) {
        setSmartParsed(null);
        setSelectedDateInfo(null);
      }
    }
  };

  const handleDateConfirm = (data) => {
    isManualDateSet.current = true;
    setSelectedDateInfo(data);
    setShowDatePicker(false);
  };

  const handleDismissSmartDate = () => {
    setIsSmartDateDismissed(true);
    setSmartParsed(null);
    setSelectedDateInfo(null);
  };

  const handleAddSubtask = () => {
    const trimmed = subtaskInput.trim();
    if (!trimmed) return;

    setSubtasks((prev) => [
      ...prev,
      {
        id: Date.now().toString() + '_' + Math.random().toString(36).substr(2, 5),
        title: trimmed,
        completed: false,
      },
    ]);
    setSubtaskInput('');
  };

  const handleDeleteSubtask = (id) => {
    setSubtasks((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSave = () => {
    if (!title.trim()) return;

    let finalTitle = title.trim();
    if (smartParsed && !isSmartDateDismissed && smartParsed.cleanTitle) {
      finalTitle = smartParsed.cleanTitle;
    }

    let finalSubtasks = [...subtasks];
    if (subtaskInput.trim()) {
      finalSubtasks.push({
        id: Date.now().toString() + '_' + Math.random().toString(36).substr(2, 5),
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

    if (onSaveProject) {
      onSaveProject({
        id: Date.now().toString(),
        title: finalTitle,
        isProject: true,
        due: dueString,
        date: selectedDateInfo?.date,
        time: selectedDateInfo?.time,
        reminders: selectedDateInfo?.reminders || ['30m', '10m', '0m'],
        completed: false,
        subtasks: finalSubtasks,
      });
    }

    resetForm();
    onClose();
  };

  const handleCancel = () => {
    resetForm();
    onClose();
  };

  const getDatePillLabel = () => {
    if (!selectedDateInfo) return 'Đặt hạn chót (Ngày & Giờ)';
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
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleCancel}>
      <SafeAreaView style={styles.safeArea}>
        <StatusBar barStyle="light-content" backgroundColor="#1a1a1a" />

        {/* Top Header */}
        <View style={styles.header}>
          <TouchableOpacity
            style={styles.headerBtn}
            onPress={handleCancel}
            activeOpacity={0.7}>
            <Text style={styles.cancelText}>Hủy</Text>
          </TouchableOpacity>

          <View style={styles.headerTitleContainer}>
            <FolderIcon color="#de4c4a" size={17} />
            <Text style={styles.headerTitle}>Dự án mới</Text>
          </View>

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
            {/* Project Title Input Card */}
            <View style={styles.sectionCard}>
              <Text style={styles.label}>TÊN DỰ ÁN / VIỆC LỚN</Text>
              <TextInput
                style={styles.titleInput}
                placeholder="Ví dụ: Kế hoạch tuần nộp trước 17h thứ 6..."
                placeholderTextColor="#666666"
                value={title}
                onChangeText={handleTitleChange}
                autoFocus
                selectionColor="#de4c4a"
                cursorColor="#de4c4a"
                multiline
              />

              {/* Smart NLP Suggestion Badge */}
              {smartParsed && !isSmartDateDismissed && (
                <View style={styles.smartSuggestionRow}>
                  <View style={styles.smartBadge}>
                    <Text style={styles.smartSparkle}>✨</Text>
                    <Text style={styles.smartBadgeText}>
                      Hạn chót: <Text style={styles.smartHighlight}>{smartParsed.dueString}</Text>
                    </Text>
                    <TouchableOpacity
                      style={styles.smartDismissBtn}
                      onPress={handleDismissSmartDate}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                      <CloseIcon color="#a3a3a3" size={10} />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.smartCleanTitleText} numberOfLines={1}>
                    Tên dự án: <Text style={styles.smartCleanTitleHighlight}>{smartParsed.cleanTitle}</Text>
                  </Text>
                </View>
              )}
            </View>

            {/* Date and Time Setting */}
            <View style={styles.sectionCard}>
              <Text style={styles.label}>THỜI GIAN HOÀN THÀNH</Text>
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
                    onPress={() => {
                      isManualDateSet.current = true;
                      setSelectedDateInfo(null);
                    }}
                    activeOpacity={0.7}>
                    <CloseIcon color="#8e8e93" size={13} />
                  </TouchableOpacity>
                )}
              </View>
            </View>

            {/* Subtasks Section */}
            <View style={styles.sectionCard}>
              <View style={styles.subtasksHeaderRow}>
                <Text style={styles.label}>VIỆC CẦN LÀM (SUB-TASKS)</Text>
                {subtasks.length > 0 && (
                  <View style={styles.countBadge}>
                    <Text style={styles.countBadgeText}>{subtasks.length}</Text>
                  </View>
                )}
              </View>

              {/* Subtasks List */}
              {subtasks.map((item, index) => (
                <View key={item.id} style={styles.subtaskItem}>
                  <View style={styles.subtaskBullet}>
                    <Text style={styles.subtaskBulletText}>{index + 1}</Text>
                  </View>
                  <Text style={styles.subtaskTitle}>{item.title}</Text>
                  <TouchableOpacity
                    style={styles.subtaskDeleteBtn}
                    onPress={() => handleDeleteSubtask(item.id)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    activeOpacity={0.7}>
                    <CloseIcon color="#888888" size={13} />
                  </TouchableOpacity>
                </View>
              ))}

              {/* Input for adding new subtask */}
              <View style={styles.addSubtaskRow}>
                <View style={styles.plusIconWrap}>
                  <PlusIcon color="#de4c4a" size={16} />
                </View>
                <TextInput
                  ref={subtaskInputRef}
                  style={styles.subtaskInput}
                  placeholder="Thêm việc con (Nhấn Enter để thêm)..."
                  placeholderTextColor="#666666"
                  value={subtaskInput}
                  onChangeText={setSubtaskInput}
                  onSubmitEditing={handleAddSubtask}
                  returnKeyType="next"
                  blurOnSubmit={false}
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

              <Text style={styles.helperText}>
                💡 Mẹo: Nhấn Enter trên bàn phím để thêm nhanh việc con tiếp theo.
              </Text>
            </View>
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
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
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
  label: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8e8e93',
    letterSpacing: 0.5,
    marginBottom: 10,
  },
  titleInput: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '500',
    paddingVertical: 4,
    minHeight: 44,
  },
  smartSuggestionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(222, 76, 74, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    marginTop: 8,
    marginBottom: 4,
    borderWidth: 1,
    borderColor: 'rgba(222, 76, 74, 0.3)',
  },
  smartBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  smartSparkle: {
    fontSize: 12,
  },
  smartBadgeText: {
    color: '#cccccc',
    fontSize: 12,
    fontWeight: '500',
  },
  smartHighlight: {
    color: '#ff7066',
    fontWeight: '700',
  },
  smartDismissBtn: {
    padding: 2,
    marginLeft: 2,
  },
  smartCleanTitleText: {
    color: '#8e8e93',
    fontSize: 12,
    flex: 1,
    textAlign: 'right',
    marginLeft: 8,
  },
  smartCleanTitleHighlight: {
    color: '#ffffff',
    fontWeight: '600',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  datePillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#303030',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
    gap: 8,
  },
  datePillBtnActive: {
    backgroundColor: 'rgba(222, 76, 74, 0.22)',
  },
  datePillText: {
    color: '#cccccc',
    fontSize: 14,
    fontWeight: '500',
  },
  datePillTextActive: {
    color: '#ff7066',
    fontWeight: '600',
  },
  clearDateBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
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
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#303030',
    gap: 10,
  },
  subtaskBullet: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#333333',
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtaskBulletText: {
    color: '#8e8e93',
    fontSize: 11,
    fontWeight: '600',
  },
  subtaskTitle: {
    flex: 1,
    color: '#f0f0f0',
    fontSize: 15,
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
    marginTop: 12,
    gap: 8,
  },
  plusIconWrap: {
    width: 24,
    alignItems: 'center',
  },
  subtaskInput: {
    flex: 1,
    color: '#ffffff',
    fontSize: 15,
    paddingVertical: 8,
  },
  addSubtaskBtn: {
    backgroundColor: '#de4c4a',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  addSubtaskBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
  },
  helperText: {
    color: '#737373',
    fontSize: 12,
    marginTop: 10,
    fontStyle: 'italic',
  },
});
