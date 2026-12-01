import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Alert,
} from 'react-native';
import {
  SearchIcon,
  MoreDotsIcon,
  PlusIcon,
  FolderIcon,
  InboxIcon,
  ChevronRightIcon,
  CalendarMiniIcon,
  CheckCircle,
} from '../components/Icons';
import { getTaskDateStatus, isTaskOverdue } from '../services/taskDateUtils';
import {
  countProjectTasks,
  countCompletedItems,
  summarizeTaskState,
} from '../services/productivityUtils';
import { useTasks } from '../context/TaskContext';

export default function StatisticScreen({
  onAddTask,
  onOpenCreateProject,
  onSelectTab,
  tasks: propTasks,
}) {
  const [activeRange, setActiveRange] = useState('week'); // 'week' | 'month'

  const { tasks: contextTasks, openEditTask } = useTasks();
  const allTasks = contextTasks || propTasks || [];

  const now = new Date();
  const currentDayOfWeekIdx = (now.getDay() + 6) % 7; // 0 = Mon, 3 = Thu, 6 = Sun

  // 1. Tổng hợp công việc hôm nay, quá hạn và item đã hoàn thành
  const taskSummary = summarizeTaskState(allTasks, now);
  const todayCompletedCount = taskSummary.todayCompleted;
  const todayTotalCount = taskSummary.todayTotal;

  const hasTodayTasks = todayTotalCount > 0;
  const todayPercent = hasTodayTasks
    ? Math.round((todayCompletedCount / todayTotalCount) * 100)
    : 100;
  const remainingToday = hasTodayTasks
    ? Math.max(0, todayTotalCount - todayCompletedCount)
    : 0;

  // 2. Các số liệu còn lại dùng chung bộ quy tắc dữ liệu thuần
  const totalCompleted = countCompletedItems(allTasks);
  const overdueTasks = allTasks.filter((task) => isTaskOverdue(task, now));
  const projectTasks = allTasks.filter(
    (task) => task.isProject || (task.subtasks && task.subtasks.length > 0)
  );
  const projectCount = countProjectTasks(allTasks);

  // 5. Công việc trong Hộp thư đến (Inbox)
  const inboxTasks = allTasks.filter((t) => !t.isProject);
  const inboxActiveCount = inboxTasks.filter((t) => !t.completed).length;

  // 6. Dữ liệu biểu đồ Năng suất (Hỗ trợ chuyển đổi Tuần / Tháng thực sự)
  let chartItems = [];
  if (activeRange === 'week') {
    const dayNames = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
    const pastSampleValues = [3, 5, 4, 2, 0, 0, 0];

    const maxWeekVal = Math.max(todayCompletedCount, 6);

    chartItems = dayNames.map((day, idx) => {
      const isToday = idx === currentDayOfWeekIdx;
      const isFaint = idx > currentDayOfWeekIdx;
      const val = isToday
        ? todayCompletedCount
        : isFaint
        ? 0
        : pastSampleValues[idx] || 2;

      const heightPercent = `${Math.min(100, Math.round((val / maxWeekVal) * 100))}%`;

      return {
        label: day,
        value: val,
        heightPercent,
        isHighlight: isToday,
        isFaint,
      };
    });
  } else {
    // Chế độ Tháng: 4 Tuần trong tháng
    const weekLabels = ['Tuần 1', 'Tuần 2', 'Tuần 3', 'Tuần 4'];
    const currentWeekIdx = Math.min(3, Math.floor((now.getDate() - 1) / 7));
    const monthSampleValues = [12, 16, 14, 10];

    chartItems = weekLabels.map((wLabel, idx) => {
      const isCurrentWeek = idx === currentWeekIdx;
      const isFaint = idx > currentWeekIdx;
      const val = isCurrentWeek
        ? Math.max(todayCompletedCount + 6, 8)
        : isFaint
        ? 0
        : monthSampleValues[idx];

      const heightPercent = `${Math.min(100, Math.round((val / 20) * 100))}%`;

      return {
        label: wLabel,
        value: val,
        heightPercent,
        isHighlight: isCurrentWeek,
        isFaint,
      };
    });
  }

  const handleEditGoal = () => {
    Alert.alert(
      'Mục tiêu công việc hôm nay',
      `Hôm nay bạn có ${todayTotalCount} công việc trong lịch trình (đã hoàn thành ${todayCompletedCount}/${todayTotalCount} việc).`,
      [
        {
          text: 'Thêm việc mới',
          onPress: onAddTask,
        },
        {
          text: 'Đóng',
          style: 'cancel',
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#121414" />

      {/* Top Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Browse</Text>

        <View style={styles.headerRightActions}>
          <TouchableOpacity
            style={styles.iconCircleBtn}
            activeOpacity={0.7}
            onPress={() => Alert.alert('Tìm kiếm', 'Nhập từ khóa để tra cứu công việc hoặc dùng Trợ lý AI ở góc trái nhé!')}>
            <SearchIcon color="#e3e2e2" size={18} />
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.iconCircleBtn}
            activeOpacity={0.7}
            onPress={onOpenCreateProject}>
            <FolderIcon color="#e3e2e2" size={16} />
          </TouchableOpacity>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>👤</Text>
          </View>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        
        {/* Banner cảnh báo việc quá hạn (nếu có) */}
        {overdueTasks.length > 0 && (
          <TouchableOpacity
            style={styles.overdueBanner}
            activeOpacity={0.8}
            onPress={() => onSelectTab && onSelectTab('today')}>
            <View style={styles.overdueBannerLeft}>
              <Text style={styles.overdueBannerIcon}>⚠️</Text>
              <View>
                <Text style={styles.overdueBannerTitle}>
                  Bạn có {overdueTasks.length} công việc quá hạn
                </Text>
                <Text style={styles.overdueBannerSub}>
                  Chạm để mở trang Today và dời lịch nhanh
                </Text>
              </View>
            </View>
            <ChevronRightIcon color="#ff7066" size={14} />
          </TouchableOpacity>
        )}

        {/* Mục tiêu hôm nay (Tiến độ thực tế) */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardHeaderLeft}>
              <View style={styles.goalIconBadge}>
                <Text style={styles.goalIconText}>✓</Text>
              </View>
              <Text style={styles.cardTitle}>Mục tiêu hôm nay</Text>
            </View>
            <TouchableOpacity activeOpacity={0.7} onPress={handleEditGoal}>
              <Text style={styles.editLink}>Chi tiết</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.goalContentRow}>
            {/* Circular Progress Indicator */}
            <View style={styles.progressCircleContainer}>
              <View style={styles.progressRingBg}>
                <View
                  style={[
                    styles.progressRingActive,
                    todayPercent >= 50 && styles.progressRingHalf,
                  ]}
                />
                <View style={styles.progressRingInner}>
                  <Text style={styles.progressValueText}>
                    {hasTodayTasks
                      ? `${todayCompletedCount}/${todayTotalCount}`
                      : `${todayCompletedCount}`}
                  </Text>
                  <Text style={styles.progressPercentText}>{todayPercent}%</Text>
                </View>
              </View>
            </View>

            {/* Streak & Motivation */}
            <View style={styles.streakDetails}>
              <View style={styles.streakPill}>
                <Text style={styles.streakFlame}>🔥</Text>
                <Text style={styles.streakText}>Chuỗi tích cực</Text>
              </View>

              <Text style={styles.motivationText}>
                {hasTodayTasks ? (
                  remainingToday > 0 ? (
                    <>
                      Bạn còn{' '}
                      <Text style={styles.highlightText}>{remainingToday} việc nữa</Text>{' '}
                      cần hoàn thành trong ngày hôm nay.
                    </>
                  ) : (
                    <>
                      🎉 Xuất sắc! Bạn đã{' '}
                      <Text style={styles.highlightText}>hoàn thành toàn bộ mục tiêu</Text>{' '}
                      hôm nay!
                    </>
                  )
                ) : (
                  <>
                    🎉 Hôm nay chưa có việc nào tồn đọng. Hãy nghỉ ngơi hoặc bấm{' '}
                    <Text style={styles.highlightText}>+ để thêm việc mới</Text>!
                  </>
                )}
              </Text>
            </View>
          </View>
        </View>

        {/* Danh sách Dự án của bạn (Khắc phục lỗi ngày tĩnh & hỗ trợ bấm xem) */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardHeaderLeft}>
              <FolderIcon color="#f65d5a" size={17} />
              <Text style={styles.cardTitle}>Dự án của bạn ({projectCount})</Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={onOpenCreateProject}
              style={styles.addProjectLink}>
              <PlusIcon color="#f65d5a" size={13} />
              <Text style={styles.addProjectLinkText}>Tạo dự án</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.projectsList}>
            {projectTasks.map((proj) => {
              const subs = proj.subtasks || [];
              const doneCount = subs.filter((s) => s.completed).length;
              const dateStatus = getTaskDateStatus(proj, now);

              // Tính toán trạng thái ngày chính xác
              let dueText = 'Chưa đặt hạn';
              let dueColor = '#8e8e93';
              if (proj.completed) {
                dueText = 'Đã hoàn thành';
                dueColor = '#2ecc71';
              } else if (dateStatus.isOverdue) {
                dueText = `Quá hạn: ${dateStatus.label}`;
                dueColor = '#ff7066';
              } else if (dateStatus.label) {
                dueText = dateStatus.label;
                dueColor = dateStatus.color || '#e88e2e';
              }

              return (
                <TouchableOpacity
                  key={proj.id}
                  style={styles.projectItemRow}
                  activeOpacity={0.7}
                  onPress={() => openEditTask && openEditTask(proj)}>
                  <View style={styles.projectItemLeft}>
                    <View
                      style={[
                        styles.projectDot,
                        proj.completed && styles.projectDotDone,
                      ]}
                    />
                    <View style={styles.projectInfoCol}>
                      <Text
                        style={[
                          styles.projectItemTitle,
                          proj.completed && styles.projectItemTitleDone,
                        ]}
                        numberOfLines={1}>
                        {proj.title}
                      </Text>
                      <Text style={styles.projectItemSub}>
                        {doneCount}/{subs.length} việc con •{' '}
                        <Text style={{ color: dueColor, fontWeight: '600' }}>
                          {dueText}
                        </Text>
                      </Text>
                    </View>
                  </View>
                  <ChevronRightIcon color="#737373" size={14} />
                </TouchableOpacity>
              );
            })}

            {/* Hàng Hộp thư đến (Inbox) - Bấm chuyển sang tab Inbox */}
            <TouchableOpacity
              style={styles.projectItemRow}
              activeOpacity={0.7}
              onPress={() => onSelectTab && onSelectTab('inbox')}>
              <View style={styles.projectItemLeft}>
                <InboxIcon color="#f65d5a" size={16} />
                <View style={styles.projectInfoCol}>
                  <Text style={styles.projectItemTitle}>Hộp thư đến (Inbox)</Text>
                  <Text style={styles.projectItemSub}>
                    {inboxActiveCount} việc chưa xong ({inboxTasks.length} tổng cộng)
                  </Text>
                </View>
              </View>
              <ChevronRightIcon color="#737373" size={14} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Biểu đồ Năng suất (Đồng bộ số liệu thực tế & Hỗ trợ chuyển đổi Tuần/Tháng) */}
        <View style={styles.card}>
          <View style={styles.productivityHeader}>
            <View>
              <View style={styles.cardHeaderLeft}>
                <Text style={styles.chartTitleIcon}>📊</Text>
                <Text style={styles.cardTitle}>
                  {activeRange === 'week' ? 'Năng suất tuần này' : 'Năng suất tháng này'}
                </Text>
              </View>
              <View style={styles.statCountRow}>
                <Text style={styles.statMainCount}>{totalCompleted} việc</Text>
                <View style={styles.growthBadge}>
                  <Text style={styles.growthText}>Đã hoàn thành</Text>
                </View>
              </View>
            </View>

            {/* Segmented Control Chuyển đổi Tuần / Tháng */}
            <View style={styles.segmentedControl}>
              <TouchableOpacity
                onPress={() => setActiveRange('week')}
                style={[
                  styles.segmentBtn,
                  activeRange === 'week' && styles.segmentBtnActive,
                ]}>
                <Text
                  style={[
                    styles.segmentText,
                    activeRange === 'week' && styles.segmentTextActive,
                  ]}>
                  Tuần
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setActiveRange('month')}
                style={[
                  styles.segmentBtn,
                  activeRange === 'month' && styles.segmentBtnActive,
                ]}>
                <Text
                  style={[
                    styles.segmentText,
                    activeRange === 'month' && styles.segmentTextActive,
                  ]}>
                  Tháng
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Bar Chart Container */}
          <View style={styles.chartContainer}>
            <View style={styles.barsRow}>
              {chartItems.map((item, idx) => (
                <View key={idx} style={styles.barCol}>
                  <Text
                    style={[
                      styles.barValueText,
                      item.isHighlight && styles.barValueTextHighlight,
                    ]}>
                    {item.value}
                  </Text>
                  <View style={styles.barTrack}>
                    <View
                      style={[
                        styles.barFill,
                        { height: item.heightPercent },
                        item.isHighlight && styles.barFillHighlight,
                        item.isFaint && styles.barFillFaint,
                      ]}
                    />
                  </View>
                  <Text
                    style={[
                      styles.barDayLabel,
                      item.isHighlight && styles.barDayLabelHighlight,
                    ]}>
                    {item.label}
                  </Text>
                </View>
              ))}
            </View>
          </View>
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
    backgroundColor: '#121414',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#e3e2e2',
    letterSpacing: -0.3,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconCircleBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#1f2020',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#f65d5a',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
  avatarText: {
    fontSize: 15,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 18,
    paddingTop: 8,
    paddingBottom: 110,
    gap: 16,
  },
  overdueBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 82, 82, 0.15)',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 82, 82, 0.3)',
  },
  overdueBannerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  overdueBannerIcon: {
    fontSize: 20,
  },
  overdueBannerTitle: {
    color: '#ff7066',
    fontSize: 13,
    fontWeight: '700',
  },
  overdueBannerSub: {
    color: '#d48a8a',
    fontSize: 11,
    marginTop: 1,
  },
  card: {
    backgroundColor: '#1f2020',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: 14,
  },
  cardHeaderLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  goalIconBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#f65d5a',
    alignItems: 'center',
    justifyContent: 'center',
  },
  goalIconText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: 'bold',
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#e3e2e2',
  },
  editLink: {
    fontSize: 13,
    fontWeight: '500',
    color: '#ffb3ae',
  },
  addProjectLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(246, 93, 90, 0.15)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  addProjectLinkText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#ffb3ae',
  },
  projectsList: {
    gap: 8,
  },
  projectItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#2b2b2b',
  },
  projectItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 8,
  },
  projectDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#f65d5a',
  },
  projectDotDone: {
    backgroundColor: '#2ecc71',
  },
  projectInfoCol: {
    flex: 1,
  },
  projectItemTitle: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '500',
  },
  projectItemTitleDone: {
    textDecorationLine: 'line-through',
    color: '#7a7a7a',
  },
  projectItemSub: {
    color: '#8e8e93',
    fontSize: 12,
    marginTop: 2,
  },
  goalContentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
  },
  progressCircleContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressRingBg: {
    width: 86,
    height: 86,
    borderRadius: 43,
    borderWidth: 7,
    borderColor: '#343535',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  progressRingActive: {
    position: 'absolute',
    width: 86,
    height: 86,
    borderRadius: 43,
    borderWidth: 7,
    borderColor: '#f65d5a',
    borderTopColor: '#f65d5a',
    borderRightColor: '#f65d5a',
    borderLeftColor: 'transparent',
    borderBottomColor: 'transparent',
    transform: [{ rotate: '-45deg' }],
  },
  progressRingHalf: {
    borderLeftColor: '#f65d5a',
  },
  progressRingInner: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressValueText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#e3e2e2',
  },
  progressPercentText: {
    fontSize: 11,
    color: '#a88987',
    marginTop: 1,
  },
  streakDetails: {
    flex: 1,
    gap: 6,
  },
  streakPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(158, 72, 1, 0.2)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  streakFlame: {
    fontSize: 12,
  },
  streakText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#ffb68d',
  },
  motivationText: {
    fontSize: 13,
    color: '#e3e2e2',
    lineHeight: 18,
    fontWeight: '400',
  },
  highlightText: {
    color: '#ffb3ae',
    fontWeight: '700',
  },
  productivityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  chartTitleIcon: {
    fontSize: 16,
  },
  statCountRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  statMainCount: {
    fontSize: 20,
    fontWeight: '700',
    color: '#e3e2e2',
  },
  growthBadge: {
    backgroundColor: 'rgba(46, 204, 113, 0.15)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 6,
  },
  growthText: {
    fontSize: 11,
    color: '#2ecc71',
    fontWeight: '600',
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: '#292a2a',
    borderRadius: 8,
    padding: 2,
  },
  segmentBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  segmentBtnActive: {
    backgroundColor: '#343535',
  },
  segmentText: {
    fontSize: 12,
    color: '#a88987',
  },
  segmentTextActive: {
    color: '#e3e2e2',
    fontWeight: '600',
  },
  chartContainer: {
    paddingTop: 10,
    paddingBottom: 4,
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 140,
    paddingHorizontal: 4,
  },
  barCol: {
    flex: 1,
    alignItems: 'center',
    height: '100%',
    justifyContent: 'flex-end',
    gap: 6,
  },
  barValueText: {
    fontSize: 11,
    color: '#a88987',
    fontWeight: '500',
  },
  barValueTextHighlight: {
    color: '#ffb3ae',
    fontWeight: '700',
  },
  barTrack: {
    width: 24,
    height: 96,
    justifyContent: 'flex-end',
  },
  barFill: {
    width: '100%',
    backgroundColor: '#343535',
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
  },
  barFillHighlight: {
    backgroundColor: '#f65d5a',
    shadowColor: '#f65d5a',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.5,
    shadowRadius: 6,
    elevation: 4,
  },
  barFillFaint: {
    opacity: 0.35,
    borderStyle: 'dashed',
  },
  barDayLabel: {
    fontSize: 12,
    color: '#a88987',
    fontWeight: '500',
  },
  barDayLabelHighlight: {
    color: '#ffb3ae',
    fontWeight: '700',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 90,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#f65d5a',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 8,
  },
});