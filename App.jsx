import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
} from 'react-native';

import InboxScreen from './screens/inbox';
import TodayScreen from './screens/today';
import UpcomingScreen from './screens/upcomming';
import StatisticScreen from './screens/statistic';
import BottomNav from './components/BottomNav';
import QuickAddTaskModal from './components/QuickAddTaskModal';
import CreateProjectModal from './components/CreateProjectModal';
import EditTaskModal from './components/EditTaskModal';
import AIChatModal from './components/AIChatModal';
import { TaskProvider, useTasks } from './context/TaskContext';

function AppContent() {
  const [currentTab, setCurrentTab] = useState('inbox');
  const [modalVisible, setModalVisible] = useState(false);
  const [createProjectVisible, setCreateProjectVisible] = useState(false);
  const [chatVisible, setChatVisible] = useState(false);

  const { addTask } = useTasks();

  const handleOpenAddTask = () => setModalVisible(true);
  const handleOpenCreateProject = () => setCreateProjectVisible(true);

  const handleSaveTask = (task) => {
    addTask(task);
  };

  const handleSaveProject = (project) => {
    addTask({ ...project, isProject: true });
  };

  const renderActiveScreen = () => {
    switch (currentTab) {
      case 'inbox':
        return (
          <InboxScreen
            onAddTask={handleOpenAddTask}
            onOpenCreateProject={handleOpenCreateProject}
          />
        );
      case 'today':
        return (
          <TodayScreen
            onAddTask={handleOpenAddTask}
            onOpenCreateProject={handleOpenCreateProject}
          />
        );
      case 'upcoming':
        return (
          <UpcomingScreen
            onAddTask={handleOpenAddTask}
            onOpenCreateProject={handleOpenCreateProject}
          />
        );
      case 'browse':
        return (
          <StatisticScreen
            onAddTask={handleOpenAddTask}
            onOpenCreateProject={handleOpenCreateProject}
            onSelectTab={setCurrentTab}
          />
        );
      default:
        return (
          <InboxScreen
            onAddTask={handleOpenAddTask}
            onOpenCreateProject={handleOpenCreateProject}
          />
        );
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1e1e1e" />

      {/* Active Screen View */}
      <View style={styles.screenWrapper}>{renderActiveScreen()}</View>

      {/* Floating AI Assistant Button */}
      <TouchableOpacity
        style={styles.aiFab}
        activeOpacity={0.85}
        onPress={() => setChatVisible(true)}>
        <View style={styles.aiFabBadge}>
          <Text style={styles.aiFabIcon}>🤖</Text>
          <Text style={styles.aiFabText}>Trợ lý AI</Text>
          <View style={styles.aiFabDot} />
        </View>
      </TouchableOpacity>

      {/* Floating Bottom Navigation */}
      <BottomNav currentTab={currentTab} onSelectTab={setCurrentTab} />

      {/* Quick Add Task Modal */}
      <QuickAddTaskModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSaveTask={handleSaveTask}
        onOpenCreateProject={handleOpenCreateProject}
        defaultProject="Inbox"
      />

      {/* Fullscreen Create Project Modal */}
      <CreateProjectModal
        visible={createProjectVisible}
        onClose={() => setCreateProjectVisible(false)}
        onSaveProject={handleSaveProject}
      />

      {/* Global Edit & Delete Task Modal */}
      <EditTaskModal />

      {/* AI Assistant Chat Modal */}
      <AIChatModal
        visible={chatVisible}
        onClose={() => setChatVisible(false)}
      />
    </View>
  );
}

export default function App() {
  return (
    <TaskProvider>
      <AppContent />
    </TaskProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e1e1e',
  },
  screenWrapper: {
    flex: 1,
  },
  aiFab: {
    position: 'absolute',
    left: 18,
    bottom: 92,
    zIndex: 99,
  },
  aiFabBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#271f33',
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: '#9d4edd',
    shadowColor: '#9d4edd',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.45,
    shadowRadius: 8,
    elevation: 8,
    gap: 7,
  },
  aiFabIcon: {
    fontSize: 17,
  },
  aiFabText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  aiFabDot: {
    width: 6.5,
    height: 6.5,
    borderRadius: 3.5,
    backgroundColor: '#2ecc71',
  },
});