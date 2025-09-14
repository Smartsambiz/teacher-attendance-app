// src/screens/AttendanceScreen.js
import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import api from '../services/api';

const AttendanceScreen = ({ route, navigation }) => {
  const { classId, className } = route.params; // Get data passed from ClassList
  const [students, setStudents] = useState([]);
  const [attendance, setAttendance] = useState({}); // { studentId: 'present'/'absent' }
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [selectedDate] = useState(new Date().toISOString().split('T')[0]); // YYYY-MM-DD

  // Fetch students for this class
  const fetchStudents = async () => {
    try {
      console.log("Fetching students for class:", classId);
      const response = await api.get(`/classes/${classId}/`);
      console.log("Students data:", response.data);
      
      setStudents(response.data.students || []);
      
      // Initialize all students as 'absent' by default
      const initialAttendance = {};
      response.data.students?.forEach(student => {
        initialAttendance[student.id] = 'absent';
      });
      setAttendance(initialAttendance);
      
    } catch (error) {
      console.error('Failed to fetch students:', error);
      Alert.alert('Error', 'Failed to load student list. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
    // Set screen title to the class name
    navigation.setOptions({ title: `Attendance - ${className}` });
  }, [classId]);

  // Toggle attendance status for a student
  const toggleAttendance = (studentId) => {
    setAttendance(prev => ({
      ...prev,
      [studentId]: prev[studentId] === 'present' ? 'absent' : 'present'
    }));
  };

  // Save attendance to the server
  const saveAttendance = async () => {
    setSaving(true);
    try {
      // Prepare attendance data for API
      const attendanceData = Object.keys(attendance).map(studentId => ({
        student_id: parseInt(studentId),
        status: attendance[studentId]
      }));

      console.log("Saving attendance:", {
        class_id: classId,
        date: selectedDate,
        attendance: attendanceData
      });

      // Use the bulk_create endpoint we made earlier
      const response = await api.post('/attendance/bulk_create/', {
        class_id: classId,
        date: selectedDate,
        attendance: attendanceData
      });

      console.log("Save response:", response.data);
      Alert.alert('Success', 'Attendance saved successfully!');
      navigation.goBack(); // Go back to class list
      
    } catch (error) {
      console.error('Failed to save attendance:', error);
      Alert.alert('Error', 'Failed to save attendance. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  // Render each student item
  const renderStudentItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.studentItem,
        { backgroundColor: attendance[item.id] === 'present' ? '#d4edda' : '#f8d7da' }
      ]}
      onPress={() => toggleAttendance(item.id)}
    >
      <Text style={styles.studentName}>
        {item.first_name} {item.last_name}
      </Text>
      <Text style={styles.attendanceStatus}>
        {attendance[item.id] === 'present' ? 'PRESENT ✅' : 'ABSENT ❌'}
      </Text>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text>Loading students...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.dateText}>Date: {selectedDate}</Text>
        <Text style={styles.summaryText}>
          Present: {Object.values(attendance).filter(status => status === 'present').length} / {students.length}
        </Text>
      </View>

      <FlatList
        data={students}
        renderItem={renderStudentItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No students found in this class.</Text>
        }
      />

      <TouchableOpacity 
        style={[styles.saveButton, saving && styles.saveButtonDisabled]} 
        onPress={saveAttendance}
        disabled={saving}
      >
        {saving ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.saveButtonText}>Save Attendance</Text>
        )}
      </TouchableOpacity>
    </View>
  );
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
  header: {
    backgroundColor: 'white',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#dee2e6',
  },
  dateText: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  summaryText: {
    fontSize: 14,
    color: '#6c757d',
  },
  listContent: {
    padding: 16,
  },
  studentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
    borderRadius: 8,
    backgroundColor: 'white',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '500',
  },
  attendanceStatus: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  emptyText: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
    color: '#999',
  },
  saveButton: {
    backgroundColor: '#28a745',
    margin: 16,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    backgroundColor: '#6c757d',
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default AttendanceScreen;