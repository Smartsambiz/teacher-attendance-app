import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import api from '../services/api';


const ClassListScreen = ({ navigation }) => {
    const [classes, setClasses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    //function to fetch classes from API
    const fetchClasses = async () =>{
        try {
            console.log("Fetching classes...");
            const response = await api.get('/classes/');
            console.log("Classes data:", response.data);
            setClasses(response.data);

        } catch(error){
            console.error('Failed to fetch classes:', error);
            Alert.alert('Error', 'Failed to load your classes. Please try again.');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // Load classes when screen opens
    useEffect(() => {
        fetchClasses();
    }, []);

    // Pull-to-refresh functionality
    const handleRefresh = () =>{
        setRefreshing(true);
        fetchClasses();
    };

    // Render each class item
    const renderClassItem = ({ item }) => (
        <View style={styles.classCard}>
            <TouchableOpacity
            onPress={() => navigation.navigate('Attendance', { 
                classId: item.id, 
                className: item.name + ' - ' + item.section 
            })}
            >
                <Text style={styles.className}>{item.name}</Text>
                <Text style={styles.section}>{item.section}</Text>
                <Text style={styles.studentCount}>
                    {item.students ? item.students.length : 0} students
                </Text>
            </TouchableOpacity>
            {/* Add Manage Button */}
            <TouchableOpacity
              style={[styles.reportButton, { backgroundColor: '#6c63ff', marginTop: 8 }]}
              onPress={() => navigation.navigate('ClassManagement', { classId: item.id, className: item.name + ' - ' + item.section })}
            >
              <Text style={styles.reportButtonText}>Manage</Text>
            </TouchableOpacity>
            {/* Add Report Button */}
            <TouchableOpacity
            style={styles.reportButton}
            onPress={() => navigation.navigate('Report', { 
                classId: item.id, 
                className: item.name + ' - ' + item.section 
            })}
            >
                <Text style={styles.reportButtonText}>View Reports</Text>
            </TouchableOpacity>
            {/* Delete Class Button */}
            <TouchableOpacity
              style={[styles.reportButton, { backgroundColor: '#FF3B30', marginTop: 8 }]}
              onPress={() => {
                Alert.alert('Delete Class', 'Are you sure you want to delete this class and all its data?', [
                  { text: 'Cancel' },
                  { text: 'Delete', style: 'destructive', onPress: async () => {
                    try {
                      await api.delete(`/classes/${item.id}/`);
                      setClasses(classes.filter(c => c.id !== item.id));
                      Alert.alert('Success', 'Class deleted.');
                    } catch (error) {
                      Alert.alert('Error', 'Failed to delete class.');
                    }
                  }}
                ]);
              }}
            >
              <Text style={styles.reportButtonText}>Delete Class</Text>
            </TouchableOpacity>

            <View style={styles.actionButtons}>
                <TouchableOpacity
                style={[styles.actionButton, styles.attendanceButton]}
                onPress={() => navigation.navigate('Attendance', { 
                    classId: item.id, 
                    className: item.name + ' - ' + item.section 
                })}
                >
                <Text style={styles.actionButtonText}>Take Attendance</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                style={[styles.actionButton, styles.reportButton]}
                onPress={() => navigation.navigate('TermlyReport', { 
                    classId: item.id, 
                    className: item.name + ' - ' + item.section 
                })}
                >
                <Text style={styles.actionButtonText}>Term Report</Text>
                </TouchableOpacity>
            </View>

        </View>
    );

    if (loading){

        return (
            <View style={styles.centerContainer}>
                <ActivityIndicator size="large" color="#007AFF" />
                <Text>Loading your classes...</Text>
            </View>
        );
    }
    return (
        <View style={styles.container}>
            <Text style={styles.header}>My Classes</Text>
            <TouchableOpacity
                style={styles.calendarButton}
                onPress={() => navigation.navigate('SchoolCalendar')}
            >
                <Text style={styles.calendarButtonText}>School Calendar</Text>
            </TouchableOpacity>
            <TouchableOpacity
                style={styles.addClassButton}
                onPress={() => navigation.navigate('AddClass')}
            >
                <Text style={styles.addClassButtonText}>Add New Class</Text>
            </TouchableOpacity>
            <FlatList
                data={classes}
                renderItem={renderClassItem}
                keyExtractor={(item) => item.id.toString()}
                refreshing={refreshing}
                onRefresh={handleRefresh}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>No classes found. Create your first class in the admin site.</Text>
                }
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 16,
        backgroundColor: '#f8f9fa',
    },
    centerContainer : {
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
    classCard: {
        backgroundColor: 'white',
        padding: 16,
        marginBottom: 12,
        borderRadius: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.2,
        shadowRadius: 2,
        elevation: 2,
    },
    className: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#666',
        marginTop: 4,
    },
    section: {
        fontSize: 14, 
        color: '#666',
        marginTop: 8,
    },
    studentCount: {
        fontSize: 12,
        color: '#888',
        marginTop: 8,
    },
    emptyText: {
        textAlign: 'center',
        marginTop: 40,
        fontSize: 16,
        color: '#999',
    },
    fab: {
        position: 'absolute',
        right: 20,
        bottom: 20,
        backgroundColor: '#007AFF',
        width: 60,
        height: 60,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 5,
    },
    fabText: {
        color: 'white',
        fontSize: 24,
        fontWeight: 'bold',
    },
    reportButton: {
        backgroundColor: '#17a2b8',
        padding: 8,
        borderRadius: 4,
        marginTop: 8,
        alignItems: 'center',
    },
    reportButtonText: {
        color: 'white',
        fontSize: 12,
        fontWeight: '500',
    },

    actionButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 12,
    },
        actionButton: {
        flex: 1,
        padding: 8,
        borderRadius: 6,
        marginHorizontal: 4,
        alignItems: 'center',
    },
        attendanceButton: {
        backgroundColor: '#28a745',
    },
        reportButton: {
        backgroundColor: '#17a2b8',
    },
        actionButtonText: {
        color: 'white',
        fontSize: 12,
        fontWeight: '500',
    },
    calendarButton: {
        backgroundColor: '#6c63ff',
        padding: 10,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 12,
    },
    calendarButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
    addClassButton: {
        backgroundColor: '#28a745',
        padding: 10,
        borderRadius: 8,
        alignItems: 'center',
        marginBottom: 12,
    },
    addClassButtonText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16,
    },
});

export default ClassListScreen;