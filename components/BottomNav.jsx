import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import {
  InboxIcon,
  CalendarTodayIcon,
  CalendarUpcomingIcon,
  BrowseIcon,
} from './Icons';

export default function BottomNav({ currentTab, onSelectTab }) {
  const currentDateStr = `${new Date().getDate()}`;
  const tabs = [
    {
      key: 'inbox',
      label: 'Inbox',
      icon: (active) => <InboxIcon color={active ? '#e05452' : '#9e9e9e'} size={20} />,
    },
    {
      key: 'today',
      label: 'Today',
      icon: (active) => <CalendarTodayIcon active={active} color={active ? '#ffffff' : '#9e9e9e'} size={20} date={currentDateStr} />,
    },
    {
      key: 'upcoming',
      label: 'Upcoming',
      icon: (active) => <CalendarUpcomingIcon color={active ? '#ffffff' : '#9e9e9e'} size={20} />,
    },
    {
      key: 'browse',
      label: 'Browse',
      icon: (active) => <BrowseIcon color={active ? '#e05452' : '#9e9e9e'} size={20} />,
    },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.navBar}>
        {tabs.map((tab) => {
          const isActive = currentTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              activeOpacity={0.8}
              onPress={() => onSelectTab && onSelectTab(tab.key)}
              style={[styles.tabItem, isActive && styles.activeTabItem]}>
              {tab.icon(isActive)}
              <Text style={[styles.tabLabel, isActive && styles.activeTabLabel]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      <View style={styles.homeIndicator} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 6,
    left: 16,
    right: 16,
    zIndex: 100,
    alignItems: 'center',
  },
  navBar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#252525',
    borderRadius: 32,
    paddingVertical: 5,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.08)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.45,
    shadowRadius: 16,
    elevation: 12,
  },
  tabItem: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 6,
    borderRadius: 24,
  },
  activeTabItem: {
    backgroundColor: '#383838',
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: '#8f8f8f',
    marginTop: 2,
  },
  activeTabLabel: {
    color: '#ffffff',
    fontWeight: '600',
  },
  homeIndicator: {
    width: 120,
    height: 4,
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    borderRadius: 2,
    marginTop: 8,
  },
});
