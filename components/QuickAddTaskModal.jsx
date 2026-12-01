import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from 'react-native';
import {
  PlusIcon,
  InboxTrayIcon,
  CalendarMiniIcon,
  WaveformIcon,
  ArrowUpIcon,
  FolderIcon,
  CloseIcon,
} from './Icons';
import DatePickerModal from './DatePickerModal';
import { parseNaturalLanguageDate } from '../services/smartDateParser';

export default function QuickAddTaskModal({
  visible,
  onClose,
  onSaveTask,
  onOpenCreateProject,
  defaultProject = 'Inbox',
}) {
  const [taskTitle, setTaskTitle] = useState('');
  const [description, setDescription] = useState('');
  const [showDescription, setShowDescription] = useState(false);
  const [selectedProject, setSelectedProject] = useState(defaultProject);
  const [showProjectPicker, setShowProjectPicker] = useState(false);

  // Date and Time state
  const [selectedDateInfo, setSelectedDateInfo] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);

  // Smart NLP Date detection state
  const [smartParsed, setSmartParsed] = useState(null);
  const [isSmartDateDismissed, setIsSmartDateDismissed] = useState(false);
  const isManualDateSet = useRef(false);

  useEffect(() => {
    if (visible) {
      setTaskTitle('');
      setDescription('');
      setShowDescription(false);
      setSelectedProject(defaultProject);
      setSelectedDateInfo(null);
      setShowProjectPicker(false);
      setSmartParsed(null);
      setIsSmartDateDismissed(false);
      isManualDateSet.current = false;
    }
  }, [visible, defaultProject]);

  const handleTitleChange = (text) => {
    setTaskTitle(text);

    if (!text.trim()) {
      setIsSmartDateDismissed(false);
      setSmartParsed(null);
      if (!isManualDateSet.current) {
        setSelectedDateInfo(null);
      }
      return;
    }

    // Auto-detect date/time if user hasn't manually overridden or dismissed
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

  const handleSave = () => {
    if (!taskTitle.trim()) return;

    // Use clean title if smart date is active, otherwise the full raw title
    let finalTitle = taskTitle.trim();
    if (smartParsed && !isSmartDateDismissed && smartParsed.cleanTitle) {
      finalTitle = smartParsed.cleanTitle;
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

    if (onSaveTask) {
      onSaveTask({
        id: Date.now().toString(),
        title: finalTitle,
        description: description.trim(),
        project: selectedProject,
        due: dueString,
        date: selectedDateInfo?.date,
        time: selectedDateInfo?.time,
        repeat: selectedDateInfo?.repeat,
        reminders: selectedDateInfo?.reminders || ['30m', '10m', '0m'],
        completed: false,
      });
    }

    onClose();
  };

  // Formatted display on the Date pill
  const getDatePillLabel = () => {
    if (!selectedDateInfo) return 'Date';
    const datePart = selectedDateInfo.dateLabel || '';
    const timePart = selectedDateInfo.time || '';
    if (datePart && timePart) {
      return `${datePart} ${timePart}`;
    }
    return datePart || timePart || 'Date';
  };

  const hasDateSelected = !!selectedDateInfo && (!!selectedDateInfo.dateLabel || !!selectedDateInfo.time);

  const projects = ['Inbox', 'Work', 'Personal', 'Shopping'];

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        {/* Dimmed backdrop to close modal on tap outside */}
        <TouchableOpacity
          style={styles.backdrop}
          activeOpacity={1}
          onPress={() => {
            Keyboard.dismiss();
            onClose();
          }}
        />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardContainer}
          pointerEvents="box-none">
          {/* Project Picker Popover / Dropdown */}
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

          {/* Task Card Container */}
          <View style={styles.card}>
            {/* Task Title Input */}
            <TextInput
              style={styles.titleInput}
              placeholder="Ví dụ: Tôi đi học vào lúc 7 giờ sáng mai"
              placeholderTextColor="#737373"
              value={taskTitle}
              onChangeText={handleTitleChange}
              autoFocus
              selectionColor="#de4c4a"
              cursorColor="#de4c4a"
              multiline={false}
              returnKeyType="done"
              onSubmitEditing={handleSave}
            />

            {/* Optional Description Input (toggled via plus button) */}
            {showDescription && (
              <TextInput
                style={styles.descInput}
                placeholder="Description"
                placeholderTextColor="#5a5a5a"
                value={description}
                onChangeText={setDescription}
                multiline
                selectionColor="#de4c4a"
                cursorColor="#de4c4a"
              />
            )}

            {/* Smart NLP Suggestion Badge */}
            {smartParsed && !isSmartDateDismissed && (
              <View style={styles.smartSuggestionRow}>
                <View style={styles.smartBadge}>
                  <Text style={styles.smartSparkle}>✨</Text>
                  <Text style={styles.smartBadgeText}>
                    Hẹn giờ: <Text style={styles.smartHighlight}>{smartParsed.dueString}</Text>
                  </Text>
                  <TouchableOpacity
                    style={styles.smartDismissBtn}
                    onPress={handleDismissSmartDate}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                    <CloseIcon color="#a3a3a3" size={10} />
                  </TouchableOpacity>
                </View>
                <Text style={styles.smartCleanTitleText} numberOfLines={1}>
                  Tên việc: <Text style={styles.smartCleanTitleHighlight}>{smartParsed.cleanTitle}</Text>
                </Text>
              </View>
            )}

            {/* Action Buttons Row */}
            <View style={styles.actionsRow}>
              {/* Left Action Buttons */}
              <View style={styles.leftPills}>
                {/* Plus Icon Button (toggle description) */}
                <TouchableOpacity
                  style={[
                    styles.circlePlusBtn,
                    showDescription && styles.circlePlusBtnActive,
                  ]}
                  activeOpacity={0.7}
                  onPress={() => setShowDescription((prev) => !prev)}>
                  <PlusIcon color={showDescription ? '#de4c4a' : '#ffffff'} size={14} />
                </TouchableOpacity>

                {/* Projects Button */}
                <TouchableOpacity
                  style={styles.pillBtn}
                  activeOpacity={0.7}
                  onPress={() => {
                    onClose();
                    if (onOpenCreateProject) {
                      onOpenCreateProject();
                    }
                  }}>
                  <FolderIcon color="#a3a3a3" size={15} />
                  <Text style={styles.pillText}>Projects</Text>
                </TouchableOpacity>

                {/* Date Pill Button */}
                <TouchableOpacity
                  style={[
                    styles.pillBtn,
                    hasDateSelected && styles.datePillActive,
                  ]}
                  activeOpacity={0.7}
                  onPress={() => setShowDatePicker(true)}>
                  <CalendarMiniIcon
                    color={hasDateSelected ? '#de4c4a' : '#a3a3a3'}
                    size={14}
                  />
                  <Text
                    style={[
                      styles.pillText,
                      hasDateSelected && styles.datePillTextActive,
                    ]}>
                    {getDatePillLabel()}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Right Action Button (Waveform when empty, Up Arrow to submit when typed) */}
              <TouchableOpacity
                style={[
                  styles.submitCircleBtn,
                  taskTitle.trim() && styles.submitCircleBtnActive,
                ]}
                activeOpacity={0.8}
                onPress={handleSave}>
                {taskTitle.trim() ? (
                  <ArrowUpIcon color="#ffffff" size={18} />
                ) : (
                  <WaveformIcon color="#ffffff" size={18} />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>

        {/* Date Picker Modal */}
        <DatePickerModal
          visible={showDatePicker}
          initialDate={selectedDateInfo?.date}
          initialTime={selectedDateInfo?.time}
          onClose={() => setShowDatePicker(false)}
          onConfirm={handleDateConfirm}
        />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFillObject,
  },
  keyboardContainer: {
    width: '100%',
    paddingHorizontal: 12,
    paddingBottom: Platform.OS === 'ios' ? 12 : 12,
  },
  card: {
    backgroundColor: '#282828',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 10,
  },
  titleInput: {
    color: '#ffffff',
    fontSize: 16,
    paddingVertical: 4,
    paddingHorizontal: 0,
    minHeight: 28,
  },
  descInput: {
    color: '#d4d4d4',
    fontSize: 14,
    paddingVertical: 4,
    paddingHorizontal: 0,
    marginTop: 4,
    marginBottom: 4,
    minHeight: 24,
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
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 14,
  },
  leftPills: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flexWrap: 'wrap',
    flex: 1,
  },
  circlePlusBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#383838',
    alignItems: 'center',
    justifyContent: 'center',
  },
  circlePlusBtnActive: {
    backgroundColor: 'rgba(222, 76, 74, 0.2)',
  },
  pillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#383838',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 16,
    gap: 6,
  },
  datePillActive: {
    backgroundColor: 'rgba(222, 76, 74, 0.22)',
  },
  pillText: {
    color: '#cccccc',
    fontSize: 13,
    fontWeight: '500',
  },
  datePillTextActive: {
    color: '#ff7066',
    fontWeight: '600',
  },
  submitCircleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#de4c4a',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  submitCircleBtnActive: {
    backgroundColor: '#de4c4a',
    shadowColor: '#de4c4a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 4,
  },
  projectDropdown: {
    backgroundColor: '#2e2e2e',
    borderRadius: 12,
    paddingVertical: 4,
    marginBottom: 8,
    marginHorizontal: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 6,
  },
  projectDropdownItem: {
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  projectDropdownItemActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
  },
  projectDropdownText: {
    color: '#d4d4d4',
    fontSize: 14,
  },
  projectDropdownTextActive: {
    color: '#ffffff',
    fontWeight: '600',
  },
});
