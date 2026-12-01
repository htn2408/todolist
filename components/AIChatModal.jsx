import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  Modal,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import { useTasks } from '../context/TaskContext';
import { processAIChatMessage } from '../services/aiChatEngine';
import { CheckCircle, CloseIcon } from './Icons';
import { getTaskDateStatus } from '../services/taskDateUtils';

export default function AIChatModal({ visible, onClose }) {
  const {
    tasks,
    addTask,
    updateTask,
    deleteTask,
    toggleTask,
    rescheduleAllOverdue,
  } = useTasks();

  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'welcome_1',
      sender: 'ai',
      text: '👋 Xin chào! Tôi là **Trợ lý AI Todolist**.\nTôi có thể giúp bạn kiểm tra việc hôm nay, tự động lên lịch nhắc nhở, hoặc dời các việc quá hạn chỉ trong 1 chạm!\n\nBạn có thể thử nhắn hoặc chọn gợi ý bên dưới:',
      quickReplies: [
        '📅 Hôm nay có việc gì?',
        '⚠️ Có việc gì quá hạn không?',
        '🎯 Lên kế hoạch bài tập lớn',
        '📊 Báo cáo năng suất',
      ],
      time: 'Vừa xong',
    },
  ]);

  const scrollViewRef = useRef(null);

  // Tự động cuộn xuống tin nhắn mới nhất
  useEffect(() => {
    if (visible) {
      setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, 150);
    }
  }, [messages, visible]);

  // Gửi tin nhắn và xử lý phản hồi từ AI Engine
  const handleSend = (textToSend) => {
    const messageContent = (textToSend || inputText).trim();
    if (!messageContent) return;

    const userMsgId = 'user_' + Date.now();
    const newUserMsg = {
      id: userMsgId,
      sender: 'user',
      text: messageContent,
      time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
    };

    // Cập nhật tin nhắn người dùng vào danh sách
    setMessages((prev) => [...prev, newUserMsg]);
    setInputText('');

    // Xử lý phản hồi AI (0ms độ trễ)
    setTimeout(() => {
      const aiResponse = processAIChatMessage(messageContent, tasks, {
        addTask,
        updateTask,
        deleteTask,
        rescheduleAllOverdue,
      });

      const aiMsgId = 'ai_' + Date.now();
      const newAiMsg = {
        id: aiMsgId,
        sender: 'ai',
        text: aiResponse.replyText,
        tasksToShow: aiResponse.tasksToShow || null,
        actionButton: aiResponse.actionButton || null,
        quickReplies: aiResponse.quickReplies || null,
        time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, newAiMsg]);
    }, 100);
  };

  // Xử lý nút hành động nhanh từ AI (vd: Dời lịch quá hạn, Thêm kế hoạch vào Project)
  const handleExecuteAction = (action) => {
    if (!action) return;

    if (action.actionType === 'RESCHEDULE_TODAY') {
      rescheduleAllOverdue('today');
      const confirmMsg = {
        id: 'ai_confirm_' + Date.now(),
        sender: 'ai',
        text: '⚡ **Thành công!** Tôi đã dời toàn bộ công việc quá hạn về danh sách **Hôm nay** cho bạn rồi nhé. Hãy mở mục Today để kiểm tra!',
        quickReplies: ['📅 Việc hôm nay', '📊 Báo cáo năng suất'],
        time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, confirmMsg]);
    } else if (action.actionType === 'CREATE_PROJECT_PLAN') {
      const payload = action.payload || {};
      const now = new Date();
      const newProject = {
        id: 'plan_' + Date.now(),
        title: payload.title || 'Kế hoạch học tập & làm việc',
        description: 'Kế hoạch do Trợ lý AI tự động khởi tạo',
        isProject: true,
        due: 'Today 21:00',
        date: {
          dayNum: now.getDate(),
          month: now.getMonth() + 1,
          year: now.getFullYear(),
          label: 'Today',
        },
        time: '21:00',
        project: 'Inbox',
        completed: false,
        subtasks: (payload.subtasks || []).map((stTitle, idx) => ({
          id: `st_${Date.now()}_${idx}`,
          title: stTitle,
          completed: false,
        })),
      };

      addTask(newProject);

      const confirmMsg = {
        id: 'ai_confirm_' + Date.now(),
        sender: 'ai',
        text: `🎉 **Đã lưu dự án thành công!**\n\nDự án **"${newProject.title}"** cùng **${newProject.subtasks.length} bước thực hiện** đã được tạo trong mục Inbox. Bạn có thể mở ra để tick chọn từng bước nhé!`,
        quickReplies: ['📅 Việc hôm nay', '📊 Báo cáo năng suất'],
        time: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, confirmMsg]);
    }
  };

  // Xóa lịch sử chat để chuẩn bị cho demo mới
  const handleClearChat = () => {
    setMessages([
      {
        id: 'welcome_reset',
        sender: 'ai',
        text: '🧹 Đã xóa lịch sử trò chuyện. Trợ lý AI đã sẵn sàng cho yêu cầu mới của bạn!',
        quickReplies: [
          '📅 Hôm nay có việc gì?',
          '⚠️ Có việc gì quá hạn không?',
          '🎯 Lên kế hoạch bài tập lớn',
          '📊 Báo cáo năng suất',
        ],
        time: 'Vừa xong',
      },
    ]);
  };

  // Render định dạng văn bản (hỗ trợ in đậm **...**, danh sách bullet)
  const renderFormattedText = (rawText) => {
    if (!rawText) return null;
    const lines = rawText.split('\n');

    return lines.map((line, lineIndex) => {
      const parts = line.split(/(\*\*.*?\*\*)/g);
      return (
        <Text key={lineIndex} style={styles.aiTextLine}>
          {parts.map((part, partIndex) => {
            if (part.startsWith('**') && part.endsWith('**')) {
              return (
                <Text key={partIndex} style={styles.boldText}>
                  {part.slice(2, -2)}
                </Text>
              );
            }
            return part;
          })}
        </Text>
      );
    });
  };

  // Render thẻ công việc trực tiếp trong tin nhắn chat
  const renderInteractiveTaskCard = (task) => {
    // Luôn lấy trạng thái mới nhất từ TaskContext
    const liveTask = tasks.find((t) => t.id === task.id) || task;
    const dateStatus = getTaskDateStatus(liveTask);

    return (
      <TouchableOpacity
        key={liveTask.id}
        style={[
          styles.taskCard,
          liveTask.completed && styles.taskCardCompleted,
        ]}
        activeOpacity={0.7}
        onPress={() => toggleTask(liveTask.id)}>
        <View style={styles.taskCardLeft}>
          <CheckCircle checked={liveTask.completed} size={20} />
          <View style={styles.taskCardInfo}>
            <Text
              style={[
                styles.taskCardTitle,
                liveTask.completed && styles.taskCardTitleCompleted,
              ]}
              numberOfLines={2}>
              {liveTask.title}
            </Text>
            <View style={styles.taskCardMetaRow}>
              {liveTask.due ? (
                <View
                  style={[
                    styles.tagBadge,
                    dateStatus.isOverdue && styles.tagBadgeOverdue,
                    dateStatus.isToday && styles.tagBadgeToday,
                  ]}>
                  <Text
                    style={[
                      styles.tagBadgeText,
                      dateStatus.isOverdue && styles.tagBadgeTextOverdue,
                      dateStatus.isToday && styles.tagBadgeTextToday,
                    ]}>
                    {dateStatus.text || liveTask.due}
                  </Text>
                </View>
              ) : null}
              {liveTask.project ? (
                <Text style={styles.taskCardProject}>#{liveTask.project}</Text>
              ) : null}
              {liveTask.subtasks && liveTask.subtasks.length > 0 ? (
                <Text style={styles.taskCardSubtasks}>
                  ({liveTask.subtasks.filter((st) => st.completed).length}/
                  {liveTask.subtasks.length} việc con)
                </Text>
              ) : null}
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}>
      <SafeAreaView style={styles.safeContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#1e1e1e" />

        {/* Header Trợ lý AI */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.aiAvatarCircle}>
              <Text style={styles.aiAvatarEmoji}>🤖</Text>
            </View>
            <View>
              <View style={styles.headerTitleRow}>
                <Text style={styles.headerTitle}>Trợ lý AI Todolist</Text>
                <View style={styles.statusPill}>
                  <View style={styles.statusDot} />
                  <Text style={styles.statusText}>Sẵn sàng</Text>
                </View>
              </View>
              <Text style={styles.headerSubtitle}>Offline • Xử lý tự nhiên • 0ms</Text>
            </View>
          </View>

          <View style={styles.headerRight}>
            <TouchableOpacity
              onPress={handleClearChat}
              style={styles.headerBtn}
              activeOpacity={0.7}>
              <Text style={styles.headerBtnText}>Xóa chat</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              activeOpacity={0.7}>
              <CloseIcon color="#ffffff" size={18} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Nội dung danh sách tin nhắn */}
        <KeyboardAvoidingView
          style={styles.chatArea}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView
            ref={scrollViewRef}
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled">
            {messages.map((msg) => {
              const isAi = msg.sender === 'ai';
              return (
                <View
                  key={msg.id}
                  style={[
                    styles.messageRow,
                    isAi ? styles.messageRowAi : styles.messageRowUser,
                  ]}>
                  {isAi && (
                    <View style={styles.aiMsgAvatar}>
                      <Text style={{ fontSize: 16 }}>🤖</Text>
                    </View>
                  )}

                  <View
                    style={[
                      styles.bubble,
                      isAi ? styles.bubbleAi : styles.bubbleUser,
                    ]}>
                    {/* Nội dung tin nhắn */}
                    {isAi ? (
                      <View style={styles.formattedTextWrapper}>
                        {renderFormattedText(msg.text)}
                      </View>
                    ) : (
                      <Text style={styles.userText}>{msg.text}</Text>
                    )}

                    {/* Danh sách Thẻ công việc tương tác (nếu có) */}
                    {msg.tasksToShow && msg.tasksToShow.length > 0 && (
                      <View style={styles.taskListContainer}>
                        {msg.tasksToShow.map((t) => renderInteractiveTaskCard(t))}
                      </View>
                    )}

                    {/* Nút hành động trực tiếp từ AI (nếu có) */}
                    {msg.actionButton && (
                      <TouchableOpacity
                        style={styles.actionBtn}
                        activeOpacity={0.8}
                        onPress={() => handleExecuteAction(msg.actionButton)}>
                        <Text style={styles.actionBtnText}>
                          {msg.actionButton.text}
                        </Text>
                      </TouchableOpacity>
                    )}

                    {/* Thời gian tin nhắn */}
                    <Text
                      style={[
                        styles.timeText,
                        isAi ? styles.timeTextAi : styles.timeTextUser,
                      ]}>
                      {msg.time}
                    </Text>
                  </View>
                </View>
              );
            })}
          </ScrollView>

          {/* Thanh gợi ý nhanh (Quick Suggestions) */}
          <View style={styles.quickReplyContainer}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.quickReplyScroll}>
              {[
                '📅 Hôm nay có việc gì?',
                '⚠️ Có việc gì quá hạn không?',
                '⚡ Dời việc quá hạn về hôm nay',
                '🎯 Lên kế hoạch bài tập lớn',
                '📊 Báo cáo năng suất',
                '💡 Nhắc tôi 8h tối mai học bài',
              ].map((chip, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.chipButton}
                  activeOpacity={0.7}
                  onPress={() => handleSend(chip)}>
                  <Text style={styles.chipText}>{chip}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Ô nhập tin nhắn */}
          <View style={styles.inputBar}>
            <TextInput
              style={styles.textInput}
              placeholder="Nhập yêu cầu (vd: 'Nhắc tôi 9h tối mai nộp bài')..."
              placeholderTextColor="#808080"
              value={inputText}
              onChangeText={setInputText}
              onSubmitEditing={() => handleSend()}
              returnKeyType="send"
            />
            <TouchableOpacity
              style={[
                styles.sendBtn,
                !inputText.trim() && styles.sendBtnDisabled,
              ]}
              disabled={!inputText.trim()}
              activeOpacity={0.7}
              onPress={() => handleSend()}>
              <Text style={styles.sendBtnIcon}>➤</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safeContainer: {
    flex: 1,
    backgroundColor: '#1e1e1e',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#252525',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.08)',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  aiAvatarCircle: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#352542',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#9d4edd',
  },
  aiAvatarEmoji: {
    fontSize: 22,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(46, 204, 113, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    gap: 4,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#2ecc71',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#2ecc71',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#a0a0a0',
    marginTop: 2,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#333333',
    borderRadius: 14,
  },
  headerBtnText: {
    color: '#b0b0b0',
    fontSize: 12,
    fontWeight: '500',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#333333',
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 14,
  },
  messageRow: {
    flexDirection: 'row',
    marginVertical: 4,
  },
  messageRowAi: {
    justifyContent: 'flex-start',
    alignItems: 'flex-start',
  },
  messageRowUser: {
    justifyContent: 'flex-end',
    alignItems: 'flex-end',
  },
  aiMsgAvatar: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#352542',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    marginTop: 2,
  },
  bubble: {
    maxWidth: '82%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
  },
  bubbleAi: {
    backgroundColor: '#2a2a2a',
    borderTopLeftRadius: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  bubbleUser: {
    backgroundColor: '#de4c4a',
    borderBottomRightRadius: 4,
  },
  formattedTextWrapper: {
    gap: 4,
  },
  aiTextLine: {
    fontSize: 14,
    lineHeight: 20,
    color: '#e6e6e6',
  },
  boldText: {
    fontWeight: '700',
    color: '#ffffff',
  },
  userText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#ffffff',
  },
  timeText: {
    fontSize: 10,
    marginTop: 6,
  },
  timeTextAi: {
    color: '#737373',
    alignSelf: 'flex-end',
  },
  timeTextUser: {
    color: 'rgba(255, 255, 255, 0.7)',
    alignSelf: 'flex-end',
  },
  taskListContainer: {
    marginTop: 10,
    gap: 8,
  },
  taskCard: {
    backgroundColor: '#1f1f1f',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.07)',
  },
  taskCardCompleted: {
    opacity: 0.6,
  },
  taskCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  taskCardInfo: {
    flex: 1,
  },
  taskCardTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#ffffff',
  },
  taskCardTitleCompleted: {
    textDecorationLine: 'line-through',
    color: '#8c8c8c',
  },
  taskCardMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  tagBadge: {
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 4,
    backgroundColor: '#333333',
  },
  tagBadgeOverdue: {
    backgroundColor: 'rgba(255, 82, 82, 0.2)',
  },
  tagBadgeToday: {
    backgroundColor: 'rgba(255, 152, 0, 0.2)',
  },
  tagBadgeText: {
    fontSize: 10,
    color: '#b0b0b0',
    fontWeight: '600',
  },
  tagBadgeTextOverdue: {
    color: '#ff5252',
  },
  tagBadgeTextToday: {
    color: '#ff9800',
  },
  taskCardProject: {
    fontSize: 11,
    color: '#737373',
  },
  taskCardSubtasks: {
    fontSize: 11,
    color: '#a0a0a0',
  },
  actionBtn: {
    marginTop: 10,
    backgroundColor: '#de4c4a',
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#de4c4a',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.4,
    shadowRadius: 5,
    elevation: 4,
  },
  actionBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  quickReplyContainer: {
    paddingVertical: 6,
    backgroundColor: '#222222',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
  },
  quickReplyScroll: {
    paddingHorizontal: 12,
    gap: 8,
  },
  chipButton: {
    backgroundColor: '#2e2e2e',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  chipText: {
    color: '#d4d4d4',
    fontSize: 12,
    fontWeight: '500',
  },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: '#252525',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.08)',
    gap: 8,
  },
  textInput: {
    flex: 1,
    height: 42,
    backgroundColor: '#1b1b1b',
    borderRadius: 21,
    paddingHorizontal: 16,
    color: '#ffffff',
    fontSize: 13.5,
  },
  sendBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#de4c4a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sendBtnDisabled: {
    backgroundColor: '#404040',
    opacity: 0.5,
  },
  sendBtnIcon: {
    color: '#ffffff',
    fontSize: 16,
    marginLeft: 2,
  },
});
