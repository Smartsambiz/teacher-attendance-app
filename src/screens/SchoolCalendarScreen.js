import React, { useState } from 'react';
import { View, Text, Button, Switch, TextInput, Alert, StyleSheet } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import api from '../services/api';

const SchoolCalendarScreen = () => {
  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [isSchoolDay, setIsSchoolDay] = useState(true);
  const [notes, setNotes] = useState('');

  const handleDateChange = (event, selectedDate) => {
    setShowPicker(false);
    if (selectedDate) {
      setDate(selectedDate);
      // Default: weekends are not school days
      const weekday = selectedDate.getDay();
      setIsSchoolDay(!(weekday === 6 || weekday === 0)); // 0=Sunday, 6=Saturday
    }
  };

  const handleSubmit = async () => {
    const dateStr = date.toISOString().slice(0, 10);
    try {
      await api.post('/schoolcalender/set_day/', {
        date: dateStr,
        is_school_day: isSchoolDay,
        notes,
      });
      Alert.alert('Success', 'School day status updated!');
    } catch (e) {
      Alert.alert('Error', 'Could not update school day.');
    }
  };

  const weekday = date.getDay();
  const isWeekend = weekday === 6 || weekday === 0;

  return (
    <View style={styles.container}>
      <Text style={styles.header}>School Calendar Management</Text>
      <Button title="Select Date" onPress={() => setShowPicker(true)} />
      <Text style={styles.dateText}>Selected Date: {date.toDateString()}</Text>
      {showPicker && (
        <DateTimePicker
          value={date}
          mode="date"
          display="default"
          onChange={handleDateChange}
        />
      )}
      <View style={styles.row}>
        <Text>Is School Day?</Text>
        <Switch
          value={isSchoolDay}
          onValueChange={val => setIsSchoolDay(val)}
          disabled={isWeekend && !isSchoolDay} // Prevent marking Sat/Sun as school day by default, but allow override
        />
      </View>
      {isWeekend && !isSchoolDay && (
        <Text style={styles.warning}>Weekends are not school days by default. Toggle to override.</Text>
      )}
      <TextInput
        style={styles.input}
        placeholder="Add a note (e.g. Public holiday)"
        value={notes}
        onChangeText={setNotes}
      />
      <Button title="Save" onPress={handleSubmit} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, backgroundColor: '#f8f9fa' },
  header: { fontSize: 22, fontWeight: 'bold', marginBottom: 16 },
  dateText: { fontSize: 16, marginVertical: 8 },
  row: { flexDirection: 'row', alignItems: 'center', marginVertical: 12 },
  input: { backgroundColor: 'white', padding: 12, borderRadius: 8, marginBottom: 12, borderWidth: 1, borderColor: '#ccc' },
  warning: { color: 'red', marginBottom: 8 },
});

export default SchoolCalendarScreen;
