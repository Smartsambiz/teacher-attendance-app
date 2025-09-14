// src/screens/ReportScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, Alert, ActivityIndicator, ScrollView } from 'react-native';
import api from '../services/api';

const ReportScreen = ({ route, navigation }) => {
  const { classId, className } = route.params;
  const [weeklyReport, setWeeklyReport] = useState([]);
  const [termlyReport, setTermlyReport] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('weekly'); // 'weekly' or 'termly'

  // Fetch weekly report
  // In ReportScreen.js, replace fetchWeeklyReport with this version:
    const fetchWeeklyReport = async () => {
        try {
            // Let's try multiple approaches to find data
            const today = new Date();
            const oneWeekAgo = new Date(today);
            oneWeekAgo.setDate(today.getDate() - 7);
            
            const testDates = [
            { label: 'current week', year: today.getFullYear(), week: getWeekNumber(today) },
            { label: 'last week', year: oneWeekAgo.getFullYear(), week: getWeekNumber(oneWeekAgo) }
            ];
            
            let foundData = [];
            
            // Try both current week and previous week
            for (const testDate of testDates) {
            console.log(`Trying ${testDate.label}:`, testDate);
            
            const response = await api.get(
                `/attendance/weekly_report/?class_id=${classId}&year=${testDate.year}&week=${testDate.week}`
            );
            
            console.log(`${testDate.label} response:`, response.data);
            
            if (response.data.report && response.data.report.length > 0) {
                foundData = response.data.report;
                console.log(`Found data in ${testDate.label}!`);
                break;
            }
            }
            
            setWeeklyReport(foundData);
            
            if (foundData.length === 0) {
            Alert.alert('Info', 'No attendance data found for recent weeks.');
            }
            
        } catch (error) {
            console.error('Failed to fetch weekly report:', error);
            Alert.alert('Error', 'Failed to load weekly report.');
        }
    };

  // Fetch termly report (you'll need to create this endpoint)
  const fetchTermlyReport = async () => {
    try {
      // This endpoint doesn't exist yet - we'll create it next
      const response = await api.get(`/attendance/termly_report/?class_id=${classId}`);
      setTermlyReport(response.data);
    } catch (error) {
      console.error('Failed to fetch termly report:', error);
      // Alert.alert('Error', 'Failed to load termly report.');
    }
  };

  useEffect(() => {
    navigation.setOptions({ title: `Reports - ${className}` });
    loadReports();
  }, [classId]);

  const loadReports = async () => {
    setLoading(true);
    await fetchWeeklyReport();
    await fetchTermlyReport();
    setLoading(false);
  };

  const renderWeeklyItem = ({ item }) => (
    <View style={styles.reportItem}>
      <Text style={styles.studentName}>{item.student_name}</Text>
      <View style={styles.attendanceStats}>
        <Text style={styles.statText}>{item.presents}/{item.school_days}</Text>
        <Text style={[styles.percentageText, {color: getPercentageColor(item.percentage)}]}>
          {item.percentage}%
        </Text>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text>Loading reports...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Tab Selector */}
      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'weekly' && styles.activeTab]}
          onPress={() => setActiveTab('weekly')}
        >
          <Text style={[styles.tabText, activeTab === 'weekly' && styles.activeTabText]}>
            Weekly Report
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'termly' && styles.activeTab]}
          onPress={() => setActiveTab('termly')}
        >
          <Text style={[styles.tabText, activeTab === 'termly' && styles.activeTabText]}>
            Termly Report
          </Text>
        </TouchableOpacity>
      </View>

      {/* Report Content */}
      <ScrollView style={styles.reportContent}>
        {activeTab === 'weekly' ? (
          <>
            <Text style={styles.sectionTitle}>Weekly Attendance Summary</Text>
            <FlatList
              data={weeklyReport}
              renderItem={renderWeeklyItem}
              keyExtractor={(item) => item.student_id.toString()}
              scrollEnabled={false}
            />
          </>
        ) : (
          <View style={styles.comingSoonContainer}>
            <Text style={styles.comingSoonText}>Termly Report Coming Soon!</Text>
            <Text style={styles.infoText}>
              This will show total attendance for the entire term, including:
              • Overall class attendance
              • Individual student totals
              • School days vs. holidays
            </Text>
          </View>
        )}
      </ScrollView>

      <TouchableOpacity 
        style={styles.refreshButton}
        onPress={loadReports}
      >
        <Text style={styles.refreshButtonText}>Refresh Reports</Text>
      </TouchableOpacity>
    </View>
  );
};

// Helper functions
const getWeekNumber = (date) => {
  // Simple implementation - you might want a more robust one
  const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
  const pastDaysOfYear = (date - firstDayOfYear) / 86400000;
  return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
};

const getPercentageColor = (percentage) => {
  if (percentage >= 90) return '#28a745'; // Green
  if (percentage >= 75) return '#ffc107'; // Yellow
  return '#dc3545'; // Red
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'white',
    margin: 16,
    borderRadius: 8,
    overflow: 'hidden',
  },
  tab: {
    flex: 1,
    padding: 16,
    alignItems: 'center',
  },
  activeTab: {
    backgroundColor: '#007AFF',
  },
  tabText: {
    fontWeight: '500',
    color: '#6c757d',
  },
  activeTabText: {
    color: 'white',
    fontWeight: 'bold',
  },
  reportContent: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  reportItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: 16,
    marginBottom: 8,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '500',
    flex: 2,
  },
  attendanceStats: {
    flex: 1,
    alignItems: 'flex-end',
  },
  statText: {
    fontSize: 14,
    color: '#6c757d',
  },
  percentageText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  comingSoonContainer: {
    alignItems: 'center',
    padding: 40,
  },
  comingSoonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 16,
  },
  infoText: {
    textAlign: 'center',
    color: '#6c757d',
    lineHeight: 20,
  },
  refreshButton: {
    backgroundColor: '#6c757d',
    margin: 16,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  refreshButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
});

export default ReportScreen;