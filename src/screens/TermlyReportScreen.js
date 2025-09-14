// src/screens/TermlyReportScreen.js
import React, { useEffect, useState } from 'react';
import { View, Text, Button, FlatList, TouchableOpacity, TextInput, Alert, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { exportTermlyReportPDF, exportTermlyReportCSV } from '../services/pdfExport';
import api from '../services/api';

const TermlyReportScreen = ({ route, navigation }) => {
  const { classId, className } = route.params;
  const [report, setReport] = useState(null);
  const [students, setStudents] = useState([]);
  const [editingStudent, setEditingStudent] = useState(null);
  const [newStudent, setNewStudent] = useState({ first_name: '', last_name: '', gender: '' });
  const [newClass, setNewClass] = useState({ name: '', section: '' });
  const [loading, setLoading] = useState(true);

  const fetchTermlyReport = async () => {
    try {
      const response = await api.get(`/attendance/termly_report/?class_id=${classId}`);
      setReport(response.data);
      setStudents(response.data.students);
    } catch (error) {
      console.error('Failed to fetch termly report:', error);
      Alert.alert('Error', 'Failed to load termly report.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTermlyReport();
  }, [classId]);

  const handleExportPDF = () => {
    if (report) exportTermlyReportPDF(report);
  };
  const handleExportCSV = () => {
    if (report) exportTermlyReportCSV(report);
  };

  // Student CRUD
  const handleEditStudent = (student) => setEditingStudent(student);
  const handleSaveStudent = () => {
    api.put(`/students/${editingStudent.student_id}/`, editingStudent)
      .then(() => {
        setEditingStudent(null);
        // Refresh list
        fetchTermlyReport();
      });
  };
  const handleDeleteStudent = (student_id) => {
    Alert.alert('Delete Student', 'Are you sure?', [
      { text: 'Cancel' },
      { text: 'Delete', onPress: () => {
        api.delete(`/students/${student_id}/`).then(() => {
          setStudents(students.filter(s => s.student_id !== student_id));
        });
      }}
    ]);
  };
  const handleAddStudent = () => {
    api.post('/students/', { ...newStudent, klass: classId })
      .then(res => {
        setStudents([...students, res.data]);
        setNewStudent({ first_name: '', last_name: '', gender: '' });
      });
  };

  // Add new class
  const handleAddClass = () => {
    api.post('/klasses/', newClass)
      .then(() => setNewClass({ name: '', section: '' }));
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text>Loading termly report...</Text>
      </View>
    );
  }

  if (!report) {
    return (
      <View style={styles.centerContainer}>
        <Text>No report data available.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{report.class_name}</Text>
        <Text style={styles.subtitle}>Termly Attendance Report</Text>
        <Text style={styles.period}>{report.term_period}</Text>
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Summary</Text>
        <View style={styles.summaryGrid}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>{report.attendance_summary.total_school_days}</Text>
            <Text style={styles.summaryLabel}>School Days</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>{report.attendance_summary.total_non_school_days}</Text>
            <Text style={styles.summaryLabel}>Holidays/Breaks</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>{report.class_totals.total_students}</Text>
            <Text style={styles.summaryLabel}>Students</Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryNumber}>{report.class_totals.class_average}</Text>
            <Text style={styles.summaryLabel}>Class Average</Text>
          </View>
        </View>
      </View>

      <View style={styles.actions}>
        <Button title="Export PDF" onPress={handleExportPDF} />
        <Button title="Export CSV" onPress={handleExportCSV} />
      </View>

      <View style={styles.studentsSection}>
        <Text style={styles.sectionTitle}>Student Attendance</Text>
        <FlatList
          data={students}
          keyExtractor={item => item.student_id.toString()}
          renderItem={({ item }) => (
            <View style={styles.studentCard}>
              <View style={styles.studentHeader}>
                <Text style={styles.studentName}>
                  {item.student_name}
                </Text>
                <Text style={[styles.statusBadge, 
                  item.status === 'Excellent' ? styles.statusExcellent :
                  item.status === 'Good' ? styles.statusGood :
                  styles.statusPoor
                ]}>
                  {item.status}
                </Text>
              </View>
              <View style={styles.studentDetails}>
                <Text style={styles.detailText}>
                  📊 {item.presents} presents / {item.presents + item.absences} total days
                </Text>
                <Text style={styles.detailText}>
                  🎯 {item.attendance_rate} attendance rate
                </Text>
                <Text style={styles.detailText}>
                  👤 {item.gender}
                </Text>
              </View>
              <View style={styles.studentActions}>
                <TouchableOpacity onPress={() => handleEditStudent(item)} style={styles.actionButton}>
                  <Text style={styles.actionButtonText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDeleteStudent(item.student_id)} style={[styles.actionButton, styles.deleteButton]}>
                  <Text style={styles.actionButtonText}>Delete</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
      </View>

      {/* Edit Student Modal */}
      {editingStudent && (
        <View style={styles.modal}>
          <Text style={styles.modalTitle}>Edit Student</Text>
          <TextInput placeholder="First Name" value={editingStudent.first_name} onChangeText={t => setEditingStudent({ ...editingStudent, first_name: t })} style={styles.input} />
          <TextInput placeholder="Last Name" value={editingStudent.last_name} onChangeText={t => setEditingStudent({ ...editingStudent, last_name: t })} style={styles.input} />
          <TextInput placeholder="Gender" value={editingStudent.gender} onChangeText={t => setEditingStudent({ ...editingStudent, gender: t })} style={styles.input} />
          <View style={styles.modalActions}>
            <Button title="Save" onPress={handleSaveStudent} />
            <Button title="Cancel" onPress={() => setEditingStudent(null)} color="#888" />
          </View>
        </View>
      )}

      {/* Add Student */}
      <View style={styles.modal}>
        <Text style={styles.modalTitle}>Add New Student</Text>
        <TextInput placeholder="First Name" value={newStudent.first_name} onChangeText={t => setNewStudent({ ...newStudent, first_name: t })} style={styles.input} />
        <TextInput placeholder="Last Name" value={newStudent.last_name} onChangeText={t => setNewStudent({ ...newStudent, last_name: t })} style={styles.input} />
        <TextInput placeholder="Gender" value={newStudent.gender} onChangeText={t => setNewStudent({ ...newStudent, gender: t })} style={styles.input} />
        <Button title="Add Student" onPress={handleAddStudent} />
      </View>

      {/* Add Class */}
      <View style={styles.modal}>
        <Text style={styles.modalTitle}>Add New Class</Text>
        <TextInput placeholder="Class Name" value={newClass.name} onChangeText={t => setNewClass({ ...newClass, name: t })} style={styles.input} />
        <TextInput placeholder="Section" value={newClass.section} onChangeText={t => setNewClass({ ...newClass, section: t })} style={styles.input} />
        <Button title="Add Class" onPress={handleAddClass} />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
    padding: 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 4,
  },
  period: {
    fontSize: 14,
    color: '#888',
    marginTop: 8,
  },
  summaryCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginBottom: 16,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  summaryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  summaryItem: {
    width: '48%',
    alignItems: 'center',
    marginBottom: 16,
    padding: 12,
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
  },
  summaryNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#007AFF',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    marginTop: 4,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  studentsSection: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
    color: '#333',
  },
  studentCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    marginBottom: 12,
  },
  studentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    fontSize: 12,
    fontWeight: 'bold',
  },
  statusExcellent: {
    backgroundColor: '#d4edda',
    color: '#155724',
  },
  statusGood: {
    backgroundColor: '#fff3cd',
    color: '#856404',
  },
  statusPoor: {
    backgroundColor: '#f8d7da',
    color: '#721c24',
  },
  studentDetails: {
    marginLeft: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#555',
    marginBottom: 4,
  },
  studentActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 8,
  },
  actionButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginLeft: 8,
  },
  actionButtonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
  },
  modal: {
    backgroundColor: '#eee',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
  },
  input: {
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#ccc',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});

export default TermlyReportScreen;