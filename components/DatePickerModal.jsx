import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  SafeAreaView,
  ScrollView,
  TextInput,
} from 'react-native';
import {
  CloseIcon,
  CheckIcon,
  TodayGreenIcon,
  SunIcon,
  CouchIcon,
  NextWeekIcon,
  ClockIcon,
  RepeatIcon,
  ChevronRightIcon,
  ChevronUpDownIcon,
} from './Icons';
import TimePickerModal from './TimePickerModal';

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

const DAY_NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

// Generate 7 consecutive months: base month + 6 future months
function generateConsecutiveMonths(baseDate = new Date(), count = 7) {
  const result = [];
  const baseYear = baseDate.getFullYear();
  const baseMonth = baseDate.getMonth();

  for (let i = 0; i < count; i++) {
    const d = new Date(baseYear, baseMonth + i, 1);
    const year = d.getFullYear();
    const month = d.getMonth();
    const title = `${MONTH_NAMES[month]} ${year}`;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    // Monday-first offset: 0 = Mon, 1 = Tue, ..., 6 = Sun
    const firstDayOfWeek = (new Date(year, month, 1).getDay() + 6) % 7;

    const days = [];

    if (i === 0) {
      // Month 0: prepend trailing days of previous month
      const prevMonthDays = new Date(year, month, 0).getDate();
      for (let b = firstDayOfWeek - 1; b >= 0; b--) {
        days.push({
          dayNum: prevMonthDays - b,
          isCurrentMonth: false,
          month: month === 0 ? 12 : month,
          year: month === 0 ? year - 1 : year,
        });
      }
    } else {
      // Subsequent months: leading empty slots
      for (let b = 0; b < firstDayOfWeek; b++) {
        days.push({
          dayNum: null,
          isCurrentMonth: false,
        });
      }
    }

    for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
      const isToday = i === 0 && dayNum === baseDate.getDate();
      days.push({
        dayNum,
        isCurrentMonth: true,
        month: month + 1,
        year,
        isToday,
      });
    }

    result.push({
      id: `${year}-${month + 1}`,
      title,
      year,
      month: month + 1,
      monthName: MONTH_NAMES[month],
      days,
      isFirstMonth: i === 0,
    });
  }

  return result;
}

export default function DatePickerModal({
  visible,
  initialDate,
  initialTime,
  onClose,
  onConfirm,
}) {
  const [selectedDate, setSelectedDate] = useState(initialDate || null);
  const [selectedDateLabel, setSelectedDateLabel] = useState(
    initialDate
      ? (initialDate.label || `${now.getDate()} ${MONTH_NAMES[now.getMonth()]}`)
      : 'No day selected'
  );
  const [selectedTime, setSelectedTime] = useState(initialTime || null);
  const [selectedRepeat, setSelectedRepeat] = useState('None');
  const [selectedReminders, setSelectedReminders] = useState(['30m', '10m', '0m']);
  const [showTimeModal, setShowTimeModal] = useState(false);
  const [searchText, setSearchText] = useState('');

  // 100% Real-time dynamic calculation from current system clock (new Date())
  const now = new Date();
  const monthsData = generateConsecutiveMonths(now, 7);

  const currentDayOfWeek = now.getDay(); // 0 = Sun
  const daysUntilSaturday = (6 - currentDayOfWeek + 7) % 7 || 7;
  const weekendDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysUntilSaturday);
  const daysUntilNextMonday = ((8 - currentDayOfWeek) % 7) || 7;
  const nextMondayDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + daysUntilNextMonday);
  const tomorrowDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

  const quickOptions = [
    {
      id: 'today',
      title: 'Today',
      dayLabel: DAY_NAMES[(now.getDay() + 6) % 7],
      dayNum: now.getDate(),
      month: now.getMonth() + 1,
      year: now.getFullYear(),
      icon: <TodayGreenIcon size={22} />,
    },
    {
      id: 'tomorrow',
      title: 'Tomorrow',
      dayLabel: DAY_NAMES[(tomorrowDate.getDay() + 6) % 7],
      dayNum: tomorrowDate.getDate(),
      month: tomorrowDate.getMonth() + 1,
      year: tomorrowDate.getFullYear(),
      icon: <SunIcon size={22} />,
    },
    {
      id: 'weekend',
      title: 'This Weekend',
      dayLabel: DAY_NAMES[(weekendDate.getDay() + 6) % 7],
      dayNum: weekendDate.getDate(),
      month: weekendDate.getMonth() + 1,
      year: weekendDate.getFullYear(),
      icon: <CouchIcon size={22} />,
    },
    {
      id: 'next_week',
      title: 'Next Week',
      dayLabel: DAY_NAMES[(nextMondayDate.getDay() + 6) % 7],
      dayNum: nextMondayDate.getDate(),
      month: nextMondayDate.getMonth() + 1,
      year: nextMondayDate.getFullYear(),
      icon: <NextWeekIcon size={22} />,
    },
  ];

  useEffect(() => {
    if (visible) {
      if (initialDate) {
        setSelectedDate(initialDate);
        setSelectedDateLabel(
          initialDate.label || `${now.getDate()} ${MONTH_NAMES[now.getMonth()]}`
        );
      } else {
        setSelectedDate(null);
        setSelectedDateLabel('No day selected');
      }
      setSelectedTime(initialTime || null);
      setSelectedRepeat('None');
      setSearchText('');
    }
  }, [visible, initialDate, initialTime]);

  const handleSelectQuick = (option) => {
    const monthName = MONTH_NAMES[option.month - 1];
    setSelectedDate({
      dayNum: option.dayNum,
      month: option.month,
      year: option.year,
      label: option.title,
    });
    setSelectedDateLabel(`${option.dayLabel}, ${option.dayNum} ${monthName}`);
  };

  const handleSelectDay = (day) => {
    if (!day.dayNum) return;
    const monthName = MONTH_NAMES[day.month - 1];
    const d = new Date(day.year, day.month - 1, day.dayNum);
    const dayName = DAY_NAMES[(d.getDay() + 6) % 7];

    setSelectedDate({
      dayNum: day.dayNum,
      month: day.month,
      year: day.year,
      label: `${day.dayNum} ${monthName}`,
    });
    setSelectedDateLabel(`${dayName}, ${day.dayNum} ${monthName}`);
  };

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm({
        date: selectedDate,
        dateLabel: selectedDate ? selectedDate.label : null,
        time: selectedTime,
        repeat: selectedRepeat,
        reminders: selectedReminders,
      });
    }
  };

  const handleCycleRepeat = () => {
    const repeats = ['None', 'Daily', 'Weekly', 'Monthly', 'Weekdays'];
    const curIdx = repeats.indexOf(selectedRepeat);
    const nextIdx = (curIdx + 1) % repeats.length;
    setSelectedRepeat(repeats[nextIdx]);
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}>
      <View style={styles.overlay}>
        <SafeAreaView style={styles.safeContainer}>
          {/* Top Sheet Handle */}
          <View style={styles.handleContainer}>
            <View style={styles.handle} />
          </View>

          {/* Top Bar Header */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.circleBtn}
              activeOpacity={0.7}
              onPress={onClose}>
              <CloseIcon color="#ffffff" size={15} />
            </TouchableOpacity>

            <View style={styles.headerTitleRow}>
              <Text style={styles.headerTitle}>Date</Text>
              <Text style={styles.headerChevron}>⌃</Text>
            </View>

            <TouchableOpacity
              style={styles.circleBtn}
              activeOpacity={0.7}
              onPress={handleConfirm}>
              <CheckIcon color="#ffffff" size={17} />
            </TouchableOpacity>
          </View>

          {/* Pinned Weekday Header & Status (fixed at top, exactly like Screenshot 1) */}
          <View style={styles.pinnedWeekdayHeader}>
            <View style={styles.weekDaysRow}>
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, idx) => (
                <Text key={idx} style={styles.weekDayHeader}>
                  {day}
                </Text>
              ))}
            </View>
            <Text style={styles.statusLabel}>{selectedDateLabel}</Text>
          </View>

          {/* SCROLLABLE CALENDAR SECTION: 6+ months scrollable smoothly */}
          <ScrollView
            style={styles.calendarScrollView}
            contentContainerStyle={styles.calendarScrollContent}
            showsVerticalScrollIndicator={false}>
            {/* Quick search input */}
            <View style={styles.searchBar}>
              <TextInput
                style={styles.searchInput}
                placeholder="Type a date"
                placeholderTextColor="#737373"
                value={searchText}
                onChangeText={(text) => {
                  setSearchText(text);
                  const lower = text.toLowerCase();
                  if (lower.includes('tod')) {
                    handleSelectQuick(quickOptions[0]);
                  } else if (lower.includes('tom')) {
                    handleSelectQuick(quickOptions[1]);
                  } else if (lower.includes('weeke')) {
                    handleSelectQuick(quickOptions[2]);
                  } else if (lower.includes('next')) {
                    handleSelectQuick(quickOptions[3]);
                  }
                }}
              />
            </View>

            {/* Quick Select Rows */}
            <View style={styles.quickList}>
              {quickOptions.map((opt) => (
                <TouchableOpacity
                  key={opt.id}
                  style={styles.quickRow}
                  activeOpacity={0.65}
                  onPress={() => handleSelectQuick(opt)}>
                  <View style={styles.quickRowLeft}>
                    <View style={styles.quickIconWrapper}>{opt.icon}</View>
                    <Text style={styles.quickTitle}>{opt.title}</Text>
                  </View>
                  <Text style={styles.quickDayText}>{opt.dayLabel}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.divider} />

            {/* Render 7 Consecutive Months (Current month + 6 future months) */}
            {monthsData.map((monthItem) => (
              <View key={monthItem.id} style={styles.monthBlock}>
                {/* Month title: shown for subsequent months (Nov 2026, Dec 2026, Jan 2027...) */}
                {!monthItem.isFirstMonth && (
                  <Text style={styles.monthHeading}>{monthItem.title}</Text>
                )}

                <View style={styles.daysGrid}>
                  {monthItem.days.map((day, dIdx) => {
                    if (!day.dayNum) {
                      return <View key={dIdx} style={styles.dayCell} />;
                    }

                    const isSelected =
                      selectedDate &&
                      selectedDate.dayNum === day.dayNum &&
                      selectedDate.month === day.month &&
                      selectedDate.year === day.year;

                    return (
                      <TouchableOpacity
                        key={dIdx}
                        style={[
                          styles.dayCell,
                          isSelected && styles.dayCellSelected,
                        ]}
                        activeOpacity={0.7}
                        onPress={() => handleSelectDay(day)}>
                        <Text
                          style={[
                            styles.dayNumText,
                            !day.isCurrentMonth && styles.dayNumDimmed,
                            day.isToday && !isSelected && styles.dayNumToday,
                            isSelected && styles.dayNumTextSelected,
                          ]}>
                          {day.dayNum}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>
            ))}
          </ScrollView>

          {/* FIXED BOTTOM FOOTER: Time and Repeat stay completely fixed at bottom */}
          <View style={styles.fixedBottomFooter}>
            <View style={styles.footerDivider} />

            {/* Time Row */}
            <TouchableOpacity
              style={styles.settingRow}
              activeOpacity={0.7}
              onPress={() => setShowTimeModal(true)}>
              <View style={styles.settingLeft}>
                <ClockIcon color="#a3a3a3" size={20} />
                <Text style={styles.settingLabel}>Time</Text>
              </View>
              <View style={styles.settingRight}>
                <Text
                  style={[
                    styles.settingValue,
                    selectedTime && styles.settingValueActive,
                  ]}>
                  {selectedTime || 'None'}
                </Text>
                <ChevronRightIcon color="#8e8e93" size={14} />
              </View>
            </TouchableOpacity>

            {/* Repeat Row */}
            <TouchableOpacity
              style={styles.settingRow}
              activeOpacity={0.7}
              onPress={handleCycleRepeat}>
              <View style={styles.settingLeft}>
                <RepeatIcon color="#a3a3a3" size={20} />
                <Text style={styles.settingLabel}>Repeat</Text>
              </View>
              <View style={styles.settingRight}>
                <Text
                  style={[
                    styles.settingValue,
                    selectedRepeat !== 'None' && styles.settingValueActive,
                  ]}>
                  {selectedRepeat}
                </Text>
                <ChevronUpDownIcon color="#8e8e93" size={14} />
              </View>
            </TouchableOpacity>
          </View>

          {/* Time Picker Sub-Modal with Roller Wheel format */}
          <TimePickerModal
            visible={showTimeModal}
            initialTime={selectedTime || '11:10'}
            onClose={() => setShowTimeModal(false)}
            onSave={(time, reminders) => {
              setSelectedTime(time);
              if (reminders) {
                setSelectedReminders(reminders);
              }
              setShowTimeModal(false);
            }}
          />
        </SafeAreaView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: '#181818',
  },
  safeContainer: {
    flex: 1,
    backgroundColor: '#181818',
  },
  handleContainer: {
    alignItems: 'center',
    paddingTop: 8,
    paddingBottom: 4,
  },
  handle: {
    width: 38,
    height: 4.5,
    backgroundColor: '#525252',
    borderRadius: 2.5,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  circleBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#2b2b2b',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
  },
  headerChevron: {
    fontSize: 14,
    color: '#8e8e93',
    marginTop: -2,
  },
  pinnedWeekdayHeader: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 6,
    backgroundColor: '#181818',
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  weekDaysRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  weekDayHeader: {
    flex: 1,
    textAlign: 'center',
    color: '#8e8e93',
    fontSize: 13,
    fontWeight: '600',
  },
  statusLabel: {
    color: '#8e8e93',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 2,
    marginBottom: 4,
  },
  calendarScrollView: {
    flex: 1,
  },
  calendarScrollContent: {
    paddingBottom: 24,
  },
  searchBar: {
    marginHorizontal: 16,
    marginTop: 8,
    marginBottom: 10,
    backgroundColor: '#2a2a2a',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  searchInput: {
    color: '#ffffff',
    fontSize: 15,
    padding: 0,
  },
  quickList: {
    paddingHorizontal: 16,
    paddingVertical: 2,
  },
  quickRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  quickRowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  quickIconWrapper: {
    width: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
  },
  quickDayText: {
    color: '#8e8e93',
    fontSize: 15,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginHorizontal: 16,
    marginVertical: 10,
  },
  monthBlock: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  monthHeading: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
    marginTop: 14,
    marginBottom: 12,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
  dayCell: {
    width: `${100 / 7}%`,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
    marginVertical: 1,
  },
  dayCellSelected: {
    backgroundColor: '#de4c4a',
  },
  dayNumText: {
    color: '#e5e5e5',
    fontSize: 15,
    fontWeight: '400',
  },
  dayNumDimmed: {
    color: '#444444',
  },
  dayNumToday: {
    color: '#de4c4a',
    fontWeight: '700',
  },
  dayNumTextSelected: {
    color: '#ffffff',
    fontWeight: '700',
  },
  fixedBottomFooter: {
    backgroundColor: '#181818',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  footerDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    marginBottom: 4,
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  settingLabel: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '400',
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  settingValue: {
    color: '#8e8e93',
    fontSize: 15,
  },
  settingValueActive: {
    color: '#ffffff',
    fontWeight: '500',
  },
});
