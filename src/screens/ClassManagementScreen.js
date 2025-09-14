import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, Button, Alert, StyleSheet, ActivityIndicator, ScrollView } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import api from '../services/api';


const ClassManagementScreen = ({ route, navigation }) => {
  const { classId, className } = route.params;
  const [students, setStudents] = useState([]);
  const [classDetails, setClassDetails] = useState({ name: '', section: '' });
  const [editingStudent, setEditingStudent] = useState(null);
  const [newStudent, setNewStudent] = useState({ first_name: '', last_name: '', gender: '', parent_name: '', parent_phone: '', date_of_birth: new Date() });
  const [editingClass, setEditingClass] = useState(false);
  const [loading, setLoading] = useState(true);
  const [newClass, setNewClass] = useState({ name: '', section: '', teacher: null });
  const [showDOBPicker, setShowDOBPicker] = useState(false);
  const [editingDOBPicker, setEditingDOBPicker] = useState(false);

  useEffect(() => {
    setStudents([]); // Clear students when class changes
    fetchClassDetails();
    fetchStudents();
  }, [classId]);

  const fetchClassDetails = async () => {
    try {
      const res = await api.get(`/classes/${classId}/`);
      setClassDetails(res.data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load class details.');
    }
  };

  const fetchStudents = async () => {
    try {
      // GET /api/students/?klass=<class_id>
      const response = await api.get(`/students/?klass=${classId}`);
      setStudents(response.data);
    } catch (error) {
      Alert.alert('Error', 'Failed to load students.');
    } finally {
      setLoading(false);
    }
  };

  // Student CRUD
  const handleEditStudent = (student) => setEditingStudent({ ...student });
  const handleSaveStudent = () => {
    api.put(`/students/${editingStudent.id}/`, {
      ...editingStudent,
      klass: classId,
      date_of_birth: editingStudent.date_of_birth instanceof Date ? editingStudent.date_of_birth.toISOString().slice(0, 10) : editingStudent.date_of_birth
    })
      .then(() => {
        setEditingStudent(null);
        fetchStudents();
      });
  };
  const handleDeleteStudent = (student_id) => {
    Alert.alert('Delete Student', 'Are you sure?', [
      { text: 'Cancel' },
      { text: 'Delete', onPress: () => {
        api.delete(`/students/${student_id}/`).then(() => {
          setStudents(students.filter(s => s.id !== student_id));
        });
      }}
    ]);
  };
  const handleAddStudent = () => {
    // POST /api/students/ with all required fields
    const { first_name, last_name, gender, date_of_birth, parent_name, parent_phone } = newStudent;
    // Ensure gender is trimmed and valid
    const validGender = gender.trim();
    const allowedGenders = ['Male', 'Female'];
    
    // Format date_of_birth as YYYY-MM-DD
    let dobFormatted = date_of_birth;
    if (date_of_birth instanceof Date) {
      dobFormatted = date_of_birth.toISOString().slice(0, 10);
    }
    const payload = {
      klass: classId,
      first_name,
      last_name,
      gender: validGender,
      date_of_birth: dobFormatted,
      parent_name,
      parent_phone
    };
    api.post('/students/', payload)
      .then(res => {
        setStudents([...students, res.data]);
        setNewStudent({ first_name: '', last_name: '', gender: '', parent_name: '', parent_phone: '', date_of_birth: new Date() });
      })
      .catch(error => {
        const err = error.response?.data;
        let msg = 'Unknown error';
        if (err) {
          if (err.date_of_birth) msg = err.date_of_birth.join(', ');
          else if (err.gender) msg = err.gender.join(', ');
          else if (err.detail) msg = err.detail;
        }
        Alert.alert('Error', `Failed to add student: ${msg}`);
      });
  };

  // Class edit
  const handleEditClass = () => setEditingClass(true);
  const handleSaveClass = () => {
    api.put(`/classes/${classId}/`, classDetails)
      .then(() => setEditingClass(false));
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text>Loading class management...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
        <Text style={styles.header}>Class Management</Text>
        <View style={styles.classDetailsCard}>
          <Text style={styles.classTitle}>{classDetails.name} - {classDetails.section}</Text>
          {editingClass ? (
            <View>
              <TextInput placeholder="Class Name" value={classDetails.name} onChangeText={t => setClassDetails({ ...classDetails, name: t })} style={styles.input} />
              <TextInput placeholder="Section" value={classDetails.section} onChangeText={t => setClassDetails({ ...classDetails, section: t })} style={styles.input} />
              <Button title="Save" onPress={handleSaveClass} />
              <Button title="Cancel" onPress={() => setEditingClass(false)} color="#888" />
            </View>
          ) : (
            <Button title="Edit Class Details" onPress={handleEditClass} />
          )}
        </View>
        <Text style={styles.sectionTitle}>Students</Text>
      </ScrollView>
      <FlatList
        data={students}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.studentCard}>
            <Text style={styles.studentName}>{item.first_name} {item.last_name} ({item.gender})</Text>
            <Text style={styles.detailText}>Parent: {item.parent_name} | Phone: {item.parent_phone}</Text>
            <Text style={styles.detailText}>DOB: {item.date_of_birth}</Text>
            <View style={styles.studentActions}>
              <TouchableOpacity onPress={() => setEditingStudent({ ...item, date_of_birth: new Date(item.date_of_birth) })} style={styles.actionButton}><Text>Edit</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => handleDeleteStudent(item.id)} style={[styles.actionButton, styles.deleteButton]}><Text style={{ color: 'white' }}>Delete</Text></TouchableOpacity>
            </View>
          </View>
        )}
        ListFooterComponent={
          <View>
            {/* Edit Student Modal */}
            {editingStudent && (
              <View style={styles.modal}>
                <Text style={styles.modalTitle}>Edit Student</Text>
                <TextInput placeholder="First Name" value={editingStudent.first_name} onChangeText={t => setEditingStudent({ ...editingStudent, first_name: t })} style={styles.input} />
                <TextInput placeholder="Last Name" value={editingStudent.last_name} onChangeText={t => setEditingStudent({ ...editingStudent, last_name: t })} style={styles.input} />
                <TextInput placeholder="Gender" value={editingStudent.gender} onChangeText={t => setEditingStudent({ ...editingStudent, gender: t })} style={styles.input} />
                <TextInput placeholder="Parent Name" value={editingStudent.parent_name} onChangeText={t => setEditingStudent({ ...editingStudent, parent_name: t })} style={styles.input} />
                <TextInput placeholder="Parent Phone" value={editingStudent.parent_phone} onChangeText={t => setEditingStudent({ ...editingStudent, parent_phone: t })} style={styles.input} keyboardType="phone-pad" />
                <TouchableOpacity onPress={() => setEditingDOBPicker(true)} style={styles.input}><Text>Select Date of Birth: {editingStudent.date_of_birth instanceof Date ? editingStudent.date_of_birth.toDateString() : editingStudent.date_of_birth}</Text></TouchableOpacity>
                {editingDOBPicker && (
                  <DateTimePicker
                    value={editingStudent.date_of_birth instanceof Date ? editingStudent.date_of_birth : new Date(editingStudent.date_of_birth)}
                    mode="date"
                    display="default"
                    onChange={(e, d) => { setEditingDOBPicker(false); if (d) setEditingStudent({ ...editingStudent, date_of_birth: d }); }}
                  />
                )}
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
              <TextInput placeholder="Parent Name" value={newStudent.parent_name} onChangeText={t => setNewStudent({ ...newStudent, parent_name: t })} style={styles.input} />
              <TextInput placeholder="Parent Phone" value={newStudent.parent_phone} onChangeText={t => setNewStudent({ ...newStudent, parent_phone: t })} style={styles.input} keyboardType="phone-pad" />
              <TouchableOpacity onPress={() => setShowDOBPicker(true)} style={styles.input}><Text>Select Date of Birth: {newStudent.date_of_birth.toDateString()}</Text></TouchableOpacity>
              {showDOBPicker && (
                <DateTimePicker
                  value={newStudent.date_of_birth}
                  mode="date"
                  display="default"
                  onChange={(e, d) => { setShowDOBPicker(false); if (d) setNewStudent({ ...newStudent, date_of_birth: d }); }}
                />
              )}
              <Button title="Add Student" onPress={handleAddStudent} />
            </View>
          </View>
        }
      />
    </View>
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
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#333',
  },
  classDetailsCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  classTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 12,
    color: '#333',
  },
  studentCard: {
    backgroundColor: 'white',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  studentName: {
    fontSize: 16,
    fontWeight: '600',
  },
  detailText: {
    fontSize: 13,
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
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    marginLeft: 8,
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

export default ClassManagementScreen;
