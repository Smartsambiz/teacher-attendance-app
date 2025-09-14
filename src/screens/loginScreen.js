import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import api from '../services/api';

const LoginScreen = ({ navigation }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        setLoading(true);
        try{
            // This sends a POST request to your DJANGO login endpoint
            const response = await api.post('/auth/login/', { username, password });
            console.log("Server response:", response.data);
            Alert.alert('Success', 'Login Successful!');
            navigation.navigate('ClassList'); // Navigate to the class list

        } catch (error){
            console.error('Login error:', error);
            const errorMessage = error.response?.data?.detail || 'Login failed. Please try again.';
            Alert.alert('Login failed', errorMessage);

        } finally{
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Smart Register</Text>

            <View style={styles.inputContainer}>
                <TextInput style={styles.input} placeholder="Username"
                    value={username}
                    onChangeText={setUsername}
                    autoCapitalize="none"
                />
            
                <TextInput
                    style={styles.input}
                    placeholder="Password"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                />
            </View>
            <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
                {loading ? (
                    <ActivityIndicator color="white"/>
                ): (
                    <Text style={styles.buttonText}>Log In</Text>
                )}
            </TouchableOpacity>
        </View>
    );
};


const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', padding: 20 },
    title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 30 },
    input: { height: 50, borderColor: '#ccc', borderWidth: 1, borderRadius: 5 },
    buttonText: { color: 'black', textAlign: 'center', fontWeight: 'bold', backgroundColor: 'blue' },

});

export default LoginScreen;