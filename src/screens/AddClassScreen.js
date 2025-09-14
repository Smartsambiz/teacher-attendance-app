import React, { useState } from 'react';
import { View, Text, TextInput, Button, Alert, StyleSheet } from 'react-native';
import api from '../services/api';

const AddClassScreen = ({ navigation }) => {
  const [name, setName] = useState('');
  const [section, setSection] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAddClass = async () => {
    setLoading(true);
    try {
      // POST to /api/classes/ with { name, section }
      const payload = { name, section };
      const res = await api.post('/classes/', payload);
      Alert.alert('Success', 'Class created!');
      setName('');
      setSection('');
      navigation.goBack();
    } catch (error) {
      const err = error.response?.data;
      let msg = 'Unknown error';
      if (err) {
        if (err.name) msg = err.name.join(', ');
        else if (err.section) msg = err.section.join(', ');
        else if (err.teacher) msg = 'Teacher field should not be sent from frontend.';
      }
      console.error('Failed to create class:', err);
      Alert.alert('Error', `Failed to create class: ${msg}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.header}>Add New Class</Text>
      <TextInput
        style={styles.input}
        placeholder="Class Name"
        value={name}
        onChangeText={setName}
      />
      <TextInput
        style={styles.input}
        placeholder="Section"
        value={section}
        onChangeText={setSection}
      />
      <Button title={loading ? 'Saving...' : 'Add Class'} onPress={handleAddClass} disabled={loading} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f8f9fa' },
  header: { fontSize: 22, fontWeight: 'bold', marginBottom: 16 },
  input: { backgroundColor: 'white', padding: 12, borderRadius: 8, marginBottom: 12, borderWidth: 1, borderColor: '#ccc' },
});

export default AddClassScreen;
