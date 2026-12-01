import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import {
  BackIcon,
  StarBadgeIcon,
  ChevronRightIcon,
  BellMiniIcon,
} from './Icons';

const ITEM_HEIGHT = 40;
const VISIBLE_COUNT = 5;
const PADDING_VERTICAL = ITEM_HEIGHT * 2;

function WheelColumn({ items, selectedValue, onSelect }) {
  const scrollRef = useRef(null);
  const isDragging = useRef(false);

  const selectedIndex = items.findIndex((it) => it === selectedValue);

  // Sync scroll position when selectedValue changes externally
  useEffect(() => {
    if (scrollRef.current && selectedIndex >= 0 && !isDragging.current) {
      scrollRef.current.scrollTo({
        y: selectedIndex * ITEM_HEIGHT,
        animated: false,
      });
    }
  }, [selectedIndex]);

  const handleMomentumScrollEnd = (e) => {
    isDragging.current = false;
    const y = e.nativeEvent.contentOffset.y;
    const index = Math.round(y / ITEM_HEIGHT);
    const clampedIndex = Math.max(0, Math.min(items.length - 1, index));
    if (items[clampedIndex] !== selectedValue) {
      onSelect(items[clampedIndex]);
    }
  };

  const handleItemPress = (item, idx) => {
    onSelect(item);
    if (scrollRef.current) {
      scrollRef.current.scrollTo({
        y: idx * ITEM_HEIGHT,
        animated: true,
      });
    }
  };

  return (
    <View style={styles.wheelColumn}>
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        snapToInterval={ITEM_HEIGHT}
        decelerationRate="fast"
        onScrollBeginDrag={() => {
          isDragging.current = true;
        }}
        onMomentumScrollEnd={handleMomentumScrollEnd}
        contentContainerStyle={{ paddingVertical: PADDING_VERTICAL }}>
        {items.map((item, idx) => {
          const isSelected = item === selectedValue;
          const diff = Math.abs(idx - selectedIndex);

          let opacity = 1.0;
          let fontSize = 21;
          if (!isSelected) {
            if (diff === 1) {
              opacity = 0.55;
              fontSize = 18;
            } else if (diff === 2) {
              opacity = 0.25;
              fontSize = 15;
            } else {
              opacity = 0.1;
              fontSize = 13;
            }
          }

          const label = item < 10 ? `0${item}` : `${item}`;

          return (
            <TouchableOpacity
              key={idx}
              style={styles.wheelItem}
              activeOpacity={0.7}
              onPress={() => handleItemPress(item, idx)}>
              <Text
                style={[
                  styles.wheelItemText,
                  {
                    fontSize,
                    opacity,
                    fontWeight: isSelected ? '700' : '400',
                  },
                ]}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}

export default function TimePickerModal({
  visible,
  initialTime,
  onClose,
  onSave,
}) {
  const getInitialHourMinute = () => {
    if (initialTime && initialTime.includes(':')) {
      const parts = initialTime.split(':');
      const h = parseInt(parts[0], 10);
      const m = parseInt(parts[1], 10);
      return {
        hour: isNaN(h) ? 11 : h,
        minute: isNaN(m) ? 10 : m,
      };
    }
    return { hour: 11, minute: 10 };
  };

  const [selectedHour, setSelectedHour] = useState(11);
  const [selectedMinute, setSelectedMinute] = useState(10);
  const [showRoller, setShowRoller] = useState(false);
  const [duration, setDuration] = useState(null);
  const [selectedReminders, setSelectedReminders] = useState(['0m']);

  const toggleReminder = (key) => {
    setSelectedReminders((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const hours = Array.from({ length: 24 }, (_, i) => i);
  // 5-minute intervals matching screenshot (00, 05, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55)
  const minutes = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

  useEffect(() => {
    if (visible) {
      const init = getInitialHourMinute();
      setSelectedHour(init.hour);
      const roundedMin = (Math.round(init.minute / 5) * 5) % 60;
      setSelectedMinute(roundedMin);
      setShowRoller(false);
      setSelectedReminders(['0m']);
    }
  }, [visible, initialTime]);

  const padZero = (n) => (n < 10 ? `0${n}` : `${n}`);
  const displayTimeString = `${padZero(selectedHour)}:${padZero(selectedMinute)}`;

  const handleSave = () => {
    if (onSave) {
      onSave(displayTimeString, selectedReminders);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}>
      <View style={styles.overlay}>
        <SafeAreaView style={styles.safeContainer}>
          {/* Sheet Handle */}
          <View style={styles.handleContainer}>
            <View style={styles.handle} />
          </View>

          {/* Top Bar */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backBtn}
              activeOpacity={0.7}
              onPress={onClose}>
              <BackIcon color="#ffffff" size={18} />
            </TouchableOpacity>

            <Text style={styles.headerTitle}>Time</Text>

            <TouchableOpacity
              style={styles.saveBtn}
              activeOpacity={0.8}
              onPress={handleSave}>
              <Text style={styles.saveBtnText}>Save</Text>
            </TouchableOpacity>
          </View>

          {/* Background Card 1: Time & Add Duration */}
          <View style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Time</Text>
              {/* Tapping the Time pill toggles the roller wheel popup */}
              <TouchableOpacity
                style={[
                  styles.timePill,
                  showRoller && styles.timePillActive,
                ]}
                activeOpacity={0.7}
                onPress={() => setShowRoller((prev) => !prev)}>
                <Text
                  style={[
                    styles.timePillText,
                    showRoller && styles.timePillActiveText,
                  ]}>
                  {displayTimeString}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.divider} />

            <TouchableOpacity
              style={styles.row}
              activeOpacity={0.7}
              onPress={() =>
                setDuration((d) => (d === null ? '30 min' : d === '30 min' ? '1 hr' : null))
              }>
              <View style={styles.rowLeftWithIcon}>
                <Text style={styles.rowLabel}>Add Duration</Text>
                <View style={styles.starBadgeWrapper}>
                  <StarBadgeIcon size={16} />
                </View>
              </View>
              {duration ? (
                <Text style={styles.durationValue}>{duration}</Text>
              ) : null}
            </TouchableOpacity>
          </View>

          {/* Background Card 2: Time Zone */}
          <View style={styles.card}>
            <TouchableOpacity style={styles.row} activeOpacity={0.7}>
              <Text style={styles.rowLabel}>Time Zone</Text>
              <View style={styles.rowRightWithChevron}>
                <Text style={styles.rowValueMuted}>Floating Time</Text>
                <ChevronRightIcon color="#8e8e93" size={14} />
              </View>
            </TouchableOpacity>
          </View>

          {/* Background Card 3: Nhắc nhở (Reminders) */}
          <View style={styles.card}>
            <View style={styles.reminderHeaderRow}>
              <View style={styles.reminderTitleLeft}>
                <BellMiniIcon color="#de4c4a" size={15} />
                <Text style={styles.rowLabel}>Nhắc nhở thông báo</Text>
              </View>
              <Text style={styles.reminderCountText}>
                {selectedReminders.length > 0 ? `${selectedReminders.length} mốc đã bật` : 'Tắt'}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.reminderPillsRow}>
              {[
                { key: '30m', label: '⏰ Trước 30p' },
                { key: '10m', label: '⏳ Trước 10p' },
                { key: '0m', label: '🎯 Đúng giờ' },
              ].map((item) => {
                const isSelected = selectedReminders.includes(item.key);
                return (
                  <TouchableOpacity
                    key={item.key}
                    style={[
                      styles.reminderPill,
                      isSelected && styles.reminderPillActive,
                    ]}
                    activeOpacity={0.7}
                    onPress={() => toggleReminder(item.key)}>
                    <Text
                      style={[
                        styles.reminderPillText,
                        isSelected && styles.reminderPillTextActive,
                      ]}>
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          {/* Floating Roller Wheel Picker Overlay (only shown when showRoller is true) */}
          {showRoller && (
            <View style={styles.floatingWheelOverlay} pointerEvents="box-none">
              {/* Tap backdrop outside to dismiss roller popup */}
              <TouchableOpacity
                style={styles.wheelBackdrop}
                activeOpacity={1}
                onPress={() => setShowRoller(false)}
              />

              {/* Floating Roller Wheel Card */}
              <View style={styles.wheelCard}>
                {/* Center Highlight Lens Capsule */}
                <View style={styles.wheelLens} pointerEvents="none" />

                {/* Hour Wheel Column */}
                <WheelColumn
                  items={hours}
                  selectedValue={selectedHour}
                  onSelect={setSelectedHour}
                />

                {/* Minute Wheel Column */}
                <WheelColumn
                  items={minutes}
                  selectedValue={selectedMinute}
                  onSelect={setSelectedMinute}
                />
              </View>
            </View>
          )}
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
    paddingVertical: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#2b2b2b',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
  },
  saveBtn: {
    backgroundColor: '#de4c4a',
    paddingHorizontal: 18,
    paddingVertical: 7,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#242424',
    borderRadius: 14,
    marginHorizontal: 16,
    marginTop: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 15,
  },
  rowLabel: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '400',
  },
  timePill: {
    backgroundColor: '#303030',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  timePillActive: {
    backgroundColor: '#322222',
    borderColor: 'rgba(222, 76, 74, 0.45)',
  },
  timePillText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '500',
    letterSpacing: 0.5,
  },
  timePillActiveText: {
    color: '#de4c4a',
    fontWeight: '700',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    marginLeft: 16,
  },
  rowLeftWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  starBadgeWrapper: {
    marginTop: 1,
  },
  durationValue: {
    color: '#e5e5e5',
    fontSize: 14,
  },
  rowRightWithChevron: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rowValueMuted: {
    color: '#8e8e93',
    fontSize: 15,
  },
  floatingWheelOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'flex-start',
    paddingTop: 130,
    zIndex: 100,
  },
  wheelBackdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'transparent',
  },
  wheelCard: {
    width: 220,
    height: ITEM_HEIGHT * VISIBLE_COUNT, // 200
    backgroundColor: '#262628',
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.65,
    shadowRadius: 20,
    elevation: 16,
    overflow: 'hidden',
  },
  wheelLens: {
    position: 'absolute',
    top: ITEM_HEIGHT * 2, // 80
    left: 12,
    right: 12,
    height: ITEM_HEIGHT,
    backgroundColor: 'rgba(255, 255, 255, 0.12)',
    borderRadius: 12,
    zIndex: 1,
  },
  wheelColumn: {
    flex: 1,
    height: '100%',
  },
  wheelItem: {
    height: ITEM_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wheelItemText: {
    color: '#ffffff',
    letterSpacing: 0.5,
  },
  reminderHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  reminderTitleLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  reminderCountText: {
    fontSize: 13,
    color: '#ff7066',
    fontWeight: '600',
  },
  reminderPillsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 6,
    flexWrap: 'wrap',
  },
  reminderPill: {
    backgroundColor: '#262626',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
  },
  reminderPillActive: {
    backgroundColor: 'rgba(222, 76, 74, 0.22)',
    borderColor: '#de4c4a',
  },
  reminderPillText: {
    color: '#8e8e93',
    fontSize: 13,
    fontWeight: '500',
  },
  reminderPillTextActive: {
    color: '#ffffff',
    fontWeight: '600',
  },
});
