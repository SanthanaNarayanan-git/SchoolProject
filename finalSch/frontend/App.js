import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Provider as PaperProvider } from 'react-native-paper';
import theme from './theme';
import BottomTabs from './navigation/BottomTabs';
import TeacherTabs from './navigation/TeacherTabs';
import StudentTabs from './navigation/StudentTabs';

import LoginScreen from './screens/LoginScreen';
import FacultyDashboard from './screens/FacultyDashboard';
import StudentDashboard from './screens/StudentDashboard';
import ChangePasswordScreen from './screens/ChangePasswordScreen';

//Practicing git

const Stack = createNativeStackNavigator();

// theme centralized in ./theme

export default function App() {
  return (
    <PaperProvider theme={theme}>
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login" screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Admin" component={BottomTabs} />
        <Stack.Screen name="Teacher" component={TeacherTabs} />
        <Stack.Screen name="Student" component={StudentTabs} />
        <Stack.Screen name="ChangePassword" component={ChangePasswordScreen} />
      </Stack.Navigator>
    </NavigationContainer>
    </PaperProvider>
  );
}
