import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

export const InboxIcon = ({ color = '#e05452', size = 20 }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View
      style={{
        width: size * 0.85,
        height: size * 0.7,
        borderWidth: 1.8,
        borderColor: color,
        borderRadius: 3,
        justifyContent: 'flex-end',
      }}>
      <View
        style={{
          width: '60%',
          height: 1.8,
          backgroundColor: color,
          alignSelf: 'center',
          marginBottom: -1,
        }}
      />
    </View>
  </View>
);

export const CalendarTodayIcon = ({ color = '#9e9e9e', active = false, size = 20, date = '29' }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View
      style={{
        width: size * 0.85,
        height: size * 0.85,
        borderWidth: 1.6,
        borderColor: active ? '#de4c40' : color,
        borderRadius: 4,
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 1,
      }}>
      <View
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 2.5,
          backgroundColor: active ? '#de4c40' : color,
          borderTopLeftRadius: 2,
          borderTopRightRadius: 2,
        }}
      />
      <Text
        style={{
          fontSize: size * 0.42,
          fontWeight: '700',
          color: active ? '#de4c40' : color,
          lineHeight: size * 0.46,
        }}>
        {date}
      </Text>
    </View>
  </View>
);

export const CalendarUpcomingIcon = ({ color = '#9e9e9e', size = 20 }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View
      style={{
        width: size * 0.85,
        height: size * 0.85,
        borderWidth: 1.6,
        borderColor: color,
        borderRadius: 4,
        paddingTop: 4,
        alignItems: 'center',
      }}>
      <View
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 2,
          backgroundColor: color,
          borderTopLeftRadius: 2,
          borderTopRightRadius: 2,
        }}
      />
      <View style={{ flexDirection: 'row', gap: 2, marginTop: 1 }}>
        <View style={{ width: 2, height: 2, borderRadius: 1, backgroundColor: color }} />
        <View style={{ width: 2, height: 2, borderRadius: 1, backgroundColor: color }} />
        <View style={{ width: 2, height: 2, borderRadius: 1, backgroundColor: color }} />
      </View>
      <View style={{ flexDirection: 'row', gap: 2, marginTop: 2 }}>
        <View style={{ width: 2, height: 2, borderRadius: 1, backgroundColor: color }} />
        <View style={{ width: 2, height: 2, borderRadius: 1, backgroundColor: color }} />
        <View style={{ width: 2, height: 2, borderRadius: 1, backgroundColor: color }} />
      </View>
    </View>
  </View>
);

export const BrowseIcon = ({ color = '#9e9e9e', size = 20 }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View
      style={{
        width: size * 0.85,
        height: size * 0.85,
        borderWidth: 1.6,
        borderColor: color,
        borderRadius: 4,
        justifyContent: 'space-evenly',
        paddingHorizontal: 2,
      }}>
      <View style={{ height: 1.5, backgroundColor: color, width: '100%', borderRadius: 1 }} />
      <View style={{ height: 1.5, backgroundColor: color, width: '100%', borderRadius: 1 }} />
      <View style={{ height: 1.5, backgroundColor: color, width: '70%', borderRadius: 1 }} />
    </View>
  </View>
);

export const CheckCircle = ({ checked = false, size = 20, color = '#6b6b6b' }) => (
  <View
    style={[
      styles.center,
      {
        width: size,
        height: size,
        borderRadius: size / 2,
        borderWidth: 1.8,
        borderColor: checked ? '#de4c4a' : color,
        backgroundColor: checked ? '#de4c4a' : 'transparent',
      },
    ]}>
    {checked && (
      <Text style={{ color: '#fff', fontSize: size * 0.6, fontWeight: 'bold', marginTop: -2 }}>
        ✓
      </Text>
    )}
  </View>
);

export const OptionsIcon = ({ color = '#d4d4d4', size = 18 }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View
      style={{
        width: size * 0.9,
        height: size * 0.8,
        borderWidth: 1.6,
        borderColor: color,
        borderRadius: 3,
        justifyContent: 'space-evenly',
        paddingHorizontal: 2,
      }}>
      <View style={{ height: 1.2, backgroundColor: color, width: '100%' }} />
      <View style={{ height: 1.2, backgroundColor: color, width: '100%' }} />
      <View style={{ height: 1.2, backgroundColor: color, width: '100%' }} />
    </View>
  </View>
);

export const MoreDotsIcon = ({ color = '#d4d4d4', size = 18 }) => (
  <View style={[styles.center, { width: size, height: size, flexDirection: 'row', gap: 2.5 }]}>
    <View style={{ width: 3.5, height: 3.5, borderRadius: 2, backgroundColor: color }} />
    <View style={{ width: 3.5, height: 3.5, borderRadius: 2, backgroundColor: color }} />
    <View style={{ width: 3.5, height: 3.5, borderRadius: 2, backgroundColor: color }} />
  </View>
);

export const PlusIcon = ({ color = '#ffffff', size = 24 }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View
      style={{
        position: 'absolute',
        width: size * 0.65,
        height: 2.4,
        backgroundColor: color,
        borderRadius: 1.2,
      }}
    />
    <View
      style={{
        position: 'absolute',
        height: size * 0.65,
        width: 2.4,
        backgroundColor: color,
        borderRadius: 1.2,
      }}
    />
  </View>
);

export const CalendarMiniIcon = ({ color = '#d97706', size = 13 }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View
      style={{
        width: size * 0.9,
        height: size * 0.9,
        borderWidth: 1.2,
        borderColor: color,
        borderRadius: 2.5,
      }}>
      <View
        style={{
          width: '100%',
          height: 2,
          backgroundColor: color,
          borderTopLeftRadius: 1.5,
          borderTopRightRadius: 1.5,
        }}
      />
    </View>
  </View>
);

export const BellMiniIcon = ({ color = '#d97706', size = 13 }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View
      style={{
        width: size * 0.75,
        height: size * 0.75,
        borderRadius: size * 0.38,
        borderWidth: 1.2,
        borderColor: color,
      }}
    />
  </View>
);

export const SearchIcon = ({ color = '#b0b0b0', size = 20 }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View
      style={{
        width: size * 0.6,
        height: size * 0.6,
        borderRadius: size * 0.3,
        borderWidth: 1.8,
        borderColor: color,
        marginTop: -2,
        marginLeft: -2,
      }}
    />
    <View
      style={{
        position: 'absolute',
        bottom: 2,
        right: 2,
        width: size * 0.35,
        height: 1.8,
        backgroundColor: color,
        transform: [{ rotate: '45deg' }],
        borderRadius: 1,
      }}
    />
  </View>
);

export const CloseIcon = ({ color = '#ffffff', size = 16 }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View
      style={{
        position: 'absolute',
        width: size * 0.8,
        height: 1.8,
        backgroundColor: color,
        borderRadius: 1,
        transform: [{ rotate: '45deg' }],
      }}
    />
    <View
      style={{
        position: 'absolute',
        width: size * 0.8,
        height: 1.8,
        backgroundColor: color,
        borderRadius: 1,
        transform: [{ rotate: '-45deg' }],
      }}
    />
  </View>
);

export const CheckIcon = ({ color = '#ffffff', size = 16 }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View
      style={{
        position: 'absolute',
        width: size * 0.35,
        height: 2,
        backgroundColor: color,
        borderRadius: 1,
        transform: [{ rotate: '45deg' }],
        left: size * 0.15,
        bottom: size * 0.32,
      }}
    />
    <View
      style={{
        position: 'absolute',
        width: size * 0.65,
        height: 2,
        backgroundColor: color,
        borderRadius: 1,
        transform: [{ rotate: '-45deg' }],
        right: size * 0.15,
        bottom: size * 0.42,
      }}
    />
  </View>
);

export const BackIcon = ({ color = '#ffffff', size = 18 }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View
      style={{
        position: 'absolute',
        width: size * 0.42,
        height: 2,
        backgroundColor: color,
        borderRadius: 1,
        transform: [{ rotate: '-45deg' }],
        top: size * 0.31,
        left: size * 0.28,
      }}
    />
    <View
      style={{
        position: 'absolute',
        width: size * 0.42,
        height: 2,
        backgroundColor: color,
        borderRadius: 1,
        transform: [{ rotate: '45deg' }],
        bottom: size * 0.31,
        left: size * 0.28,
      }}
    />
  </View>
);

export const ChevronRightIcon = ({ color = '#8e8e93', size = 14 }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View
      style={{
        position: 'absolute',
        width: size * 0.4,
        height: 1.8,
        backgroundColor: color,
        borderRadius: 1,
        transform: [{ rotate: '45deg' }],
        top: size * 0.32,
        right: size * 0.3,
      }}
    />
    <View
      style={{
        position: 'absolute',
        width: size * 0.4,
        height: 1.8,
        backgroundColor: color,
        borderRadius: 1,
        transform: [{ rotate: '-45deg' }],
        bottom: size * 0.32,
        right: size * 0.3,
      }}
    />
  </View>
);

export const ChevronUpDownIcon = ({ color = '#8e8e93', size = 14 }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <Text style={{ color, fontSize: size * 0.85, fontWeight: '700' }}>⇅</Text>
  </View>
);

export const TodayGreenIcon = ({ color = '#22c55e', size = 20 }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View
      style={{
        width: size * 0.9,
        height: size * 0.9,
        borderWidth: 1.6,
        borderColor: color,
        borderRadius: 4,
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 2,
      }}>
      <View
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 2.5,
          backgroundColor: color,
          borderTopLeftRadius: 2,
          borderTopRightRadius: 2,
        }}
      />
      <Text
        style={{
          color: color,
          fontSize: size * 0.45,
          fontWeight: '700',
        }}>
        1
      </Text>
    </View>
  </View>
);

export const SunIcon = ({ color = '#f59e0b', size = 20 }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View
      style={{
        width: size * 0.45,
        height: size * 0.45,
        borderRadius: (size * 0.45) / 2,
        borderWidth: 1.6,
        borderColor: color,
      }}
    />
    <View style={{ position: 'absolute', top: 1, width: 1.8, height: 3, backgroundColor: color, borderRadius: 1 }} />
    <View style={{ position: 'absolute', bottom: 1, width: 1.8, height: 3, backgroundColor: color, borderRadius: 1 }} />
    <View style={{ position: 'absolute', left: 1, width: 3, height: 1.8, backgroundColor: color, borderRadius: 1 }} />
    <View style={{ position: 'absolute', right: 1, width: 3, height: 1.8, backgroundColor: color, borderRadius: 1 }} />
    <View style={{ position: 'absolute', top: 3, left: 3, width: 2.5, height: 1.6, backgroundColor: color, transform: [{ rotate: '45deg' }] }} />
    <View style={{ position: 'absolute', top: 3, right: 3, width: 2.5, height: 1.6, backgroundColor: color, transform: [{ rotate: '-45deg' }] }} />
    <View style={{ position: 'absolute', bottom: 3, left: 3, width: 2.5, height: 1.6, backgroundColor: color, transform: [{ rotate: '-45deg' }] }} />
    <View style={{ position: 'absolute', bottom: 3, right: 3, width: 2.5, height: 1.6, backgroundColor: color, transform: [{ rotate: '45deg' }] }} />
  </View>
);

export const CouchIcon = ({ color = '#3b82f6', size = 20 }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View
      style={{
        width: size * 0.85,
        height: size * 0.52,
        borderWidth: 1.6,
        borderColor: color,
        borderRadius: 4,
        borderBottomWidth: 0,
        alignItems: 'center',
      }}>
      <View style={{ width: 1.2, height: '100%', backgroundColor: color }} />
    </View>
    <View
      style={{
        width: size * 0.95,
        height: size * 0.28,
        borderWidth: 1.6,
        borderColor: color,
        borderRadius: 3,
        marginTop: -1,
      }}
    />
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', width: size * 0.75, marginTop: 1 }}>
      <View style={{ width: 1.8, height: 2.5, backgroundColor: color }} />
      <View style={{ width: 1.8, height: 2.5, backgroundColor: color }} />
    </View>
  </View>
);

export const NextWeekIcon = ({ color = '#a855f7', size = 20 }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View
      style={{
        width: size * 0.9,
        height: size * 0.9,
        borderWidth: 1.6,
        borderColor: color,
        borderRadius: 4,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <View
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 2.5,
          backgroundColor: color,
          borderTopLeftRadius: 2,
          borderTopRightRadius: 2,
        }}
      />
      <Text style={{ color, fontSize: size * 0.52, fontWeight: 'bold', marginTop: 1 }}>
        →
      </Text>
    </View>
  </View>
);

export const ClockIcon = ({ color = '#9e9e9e', size = 18 }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View
      style={{
        width: size * 0.9,
        height: size * 0.9,
        borderRadius: (size * 0.9) / 2,
        borderWidth: 1.6,
        borderColor: color,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <View
        style={{
          position: 'absolute',
          top: size * 0.16,
          width: 1.6,
          height: size * 0.32,
          backgroundColor: color,
          borderRadius: 1,
        }}
      />
      <View
        style={{
          position: 'absolute',
          left: size * 0.4,
          top: size * 0.42,
          width: size * 0.25,
          height: 1.6,
          backgroundColor: color,
          borderRadius: 1,
        }}
      />
    </View>
  </View>
);

export const RepeatIcon = ({ color = '#9e9e9e', size = 18 }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <Text style={{ color, fontSize: size * 0.95, fontWeight: '700' }}>↻</Text>
  </View>
);

export const WaveformIcon = ({ color = '#ffffff', size = 18 }) => (
  <View
    style={[
      styles.center,
      {
        width: size,
        height: size,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
      },
    ]}>
    <View style={{ width: 2, height: size * 0.35, backgroundColor: color, borderRadius: 1 }} />
    <View style={{ width: 2, height: size * 0.7, backgroundColor: color, borderRadius: 1 }} />
    <View style={{ width: 2, height: size * 0.9, backgroundColor: color, borderRadius: 1 }} />
    <View style={{ width: 2, height: size * 0.6, backgroundColor: color, borderRadius: 1 }} />
    <View style={{ width: 2, height: size * 0.3, backgroundColor: color, borderRadius: 1 }} />
  </View>
);

export const ArrowUpIcon = ({ color = '#ffffff', size = 18 }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View
      style={{
        width: 2.2,
        height: size * 0.6,
        backgroundColor: color,
        borderRadius: 1,
        marginTop: 2,
      }}
    />
    <View
      style={{
        position: 'absolute',
        top: size * 0.18,
        width: size * 0.35,
        height: size * 0.35,
        borderTopWidth: 2.2,
        borderLeftWidth: 2.2,
        borderColor: color,
        transform: [{ rotate: '45deg' }],
      }}
    />
  </View>
);

export const StarBadgeIcon = ({ size = 15 }) => (
  <View
    style={[
      styles.center,
      {
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: '#ea580c',
        justifyContent: 'center',
        alignItems: 'center',
      },
    ]}>
    <Text style={{ color: '#fff', fontSize: size * 0.65, fontWeight: 'bold', marginTop: -1 }}>
      ★
    </Text>
  </View>
);

export const InboxTrayIcon = ({ color = '#a3a3a3', size = 15 }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View
      style={{
        width: size * 0.85,
        height: size * 0.65,
        borderWidth: 1.5,
        borderColor: color,
        borderRadius: 3,
        justifyContent: 'flex-end',
      }}>
      <View
        style={{
          width: '50%',
          height: 1.6,
          backgroundColor: color,
          alignSelf: 'center',
          marginBottom: -1,
        }}
      />
    </View>
  </View>
);

export const FolderIcon = ({ color = '#a3a3a3', size = 16 }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View
      style={{
        position: 'absolute',
        top: size * 0.16,
        left: size * 0.12,
        width: size * 0.38,
        height: size * 0.22,
        backgroundColor: color,
        borderTopLeftRadius: 2,
        borderTopRightRadius: 2,
      }}
    />
    <View
      style={{
        position: 'absolute',
        bottom: size * 0.14,
        left: size * 0.12,
        width: size * 0.76,
        height: size * 0.54,
        borderWidth: 1.5,
        borderColor: color,
        borderRadius: 2.5,
      }}
    />
  </View>
);

export const ChevronDownIcon = ({ color = '#8e8e93', size = 14 }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View
      style={{
        position: 'absolute',
        width: size * 0.38,
        height: 1.8,
        backgroundColor: color,
        borderRadius: 1,
        transform: [{ rotate: '45deg' }],
        left: size * 0.22,
        top: size * 0.44,
      }}
    />
    <View
      style={{
        position: 'absolute',
        width: size * 0.38,
        height: 1.8,
        backgroundColor: color,
        borderRadius: 1,
        transform: [{ rotate: '-45deg' }],
        right: size * 0.22,
        top: size * 0.44,
      }}
    />
  </View>
);

export const ChevronUpIcon = ({ color = '#8e8e93', size = 14 }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View
      style={{
        position: 'absolute',
        width: size * 0.38,
        height: 1.8,
        backgroundColor: color,
        borderRadius: 1,
        transform: [{ rotate: '-45deg' }],
        left: size * 0.22,
        top: size * 0.44,
      }}
    />
    <View
      style={{
        position: 'absolute',
        width: size * 0.38,
        height: 1.8,
        backgroundColor: color,
        borderRadius: 1,
        transform: [{ rotate: '45deg' }],
        right: size * 0.22,
        top: size * 0.44,
      }}
    />
  </View>
);

export const TrashMiniIcon = ({ color = '#8e8e93', size = 14 }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View
      style={{
        width: size * 0.72,
        height: 1.6,
        backgroundColor: color,
        borderRadius: 1,
        marginBottom: 1.5,
      }}
    />
    <View
      style={{
        width: size * 0.54,
        height: size * 0.55,
        borderWidth: 1.4,
        borderTopWidth: 0,
        borderColor: color,
        borderBottomLeftRadius: 2,
        borderBottomRightRadius: 2,
      }}
    />
  </View>
);

export const TrashIcon = ({ color = '#ef4444', size = 18 }) => (
  <View style={[styles.center, { width: size, height: size }]}>
    <View
      style={{
        position: 'absolute',
        top: size * 0.12,
        width: size * 0.78,
        height: 1.8,
        backgroundColor: color,
        borderRadius: 1,
      }}
    />
    <View
      style={{
        position: 'absolute',
        top: size * 0.05,
        width: size * 0.32,
        height: 1.6,
        backgroundColor: color,
        borderTopLeftRadius: 1,
        borderTopRightRadius: 1,
      }}
    />
    <View
      style={{
        position: 'absolute',
        bottom: size * 0.1,
        width: size * 0.58,
        height: size * 0.65,
        borderWidth: 1.6,
        borderTopWidth: 0,
        borderColor: color,
        borderBottomLeftRadius: 3,
        borderBottomRightRadius: 3,
        justifyContent: 'space-evenly',
        alignItems: 'center',
        flexDirection: 'row',
        paddingHorizontal: 2,
      }}>
      <View style={{ width: 1.2, height: '60%', backgroundColor: color }} />
      <View style={{ width: 1.2, height: '60%', backgroundColor: color }} />
    </View>
  </View>
);

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
