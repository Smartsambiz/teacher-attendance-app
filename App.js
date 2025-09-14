import 'react-native-gesture-handler';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import LoginScreen from './src/screens/loginScreen';
import ClassListScreen from './src/screens/ClassListScreen';
import AttendanceScreen from './src/screens/AttendanceScreen';
import ReportScreen from './src/screens/ReportScreen';
import TermlyReportScreen from './src/screens/TermlyReportScreen';
import ClassManagementScreen from './src/screens/ClassManagementScreen';
import SchoolCalendarScreen from './src/screens/SchoolCalendarScreen';
import AddClassScreen from './src/screens/AddClassScreen';


const Stack = createStackNavigator();


export default function App(){
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen 
          name="Login"
          component={LoginScreen}
          options={{ title: 'Smart Register Login', headerShown: false }} // Hide header on login
        />
        <Stack.Screen
          name="ClassList"
          component={ClassListScreen}
          options={{
            title: 'My Classes',
            headerLeft: null, // Remove back button to prevent going back to login
            gestureEnabled: false // disabled swipe back on ios
          }}
        />
        <Stack.Screen
          name="Attendance"
          component={AttendanceScreen}
          options={{
            title: 'Take Attendance',
            gestureEnabled: true // enabled swipe back on ios
          }}
        />
        <Stack.Screen
          name="Report"
          component={ReportScreen}
          options={{
            title: 'Attendance Reports',
            gestureEnabled: true // enabled swipe back on ios
          }}
        />

        <Stack.Screen 
          name="TermlyReport" 
          component={TermlyReportScreen}
          options={{ 
            title: 'Termly Report',
            gestureEnabled: true
          }}
        />
        <Stack.Screen
          name="ClassManagement"
          component={ClassManagementScreen}
          options={{
            title: 'Manage Class',
            gestureEnabled: true
          }}
        />
        <Stack.Screen
          name="SchoolCalendar"
          component={SchoolCalendarScreen}
          options={{
            title: 'School Calendar',
            gestureEnabled: true
          }}
        />
        <Stack.Screen
          name="AddClass"
          component={AddClassScreen}
          options={{
            title: 'Add New Class',
            gestureEnabled: true
          }}
        />
        {/* We will add more screens here later */}
      </Stack.Navigator>
    </NavigationContainer>
  );
}