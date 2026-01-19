import React, { useState } from "react";
import { View, KeyboardAvoidingView, Platform, Alert, StyleSheet } from "react-native";
import { TextInput, Button, Text, Card, Divider } from "react-native-paper";
import axios from "axios";
import { BASE_URL } from "../config";

export default function LoginScreen({ navigation }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert("Error", "Please enter both username and password");
      return;
    }
    const demoUsers = [
      { username: "admin", password: "admin123", role: "admin" },
      { username: "teacher1", password: "teacher123", role: "teacher" },
      { username: "student1", password: "student123", role: "student" },
      { username: "test1", password: "test1", role: "student" }, 
    ];
    const match = demoUsers.find(
      (u) => u.username === username && u.password === password
    );
    if (match) {
      if (match.role === "admin") navigation.replace("Admin");
      if (match.role === "teacher") navigation.navigate("Teacher", { teacherId: match.username });
      if (match.role === "student") navigation.replace("Student", { classNo: 6 });
      return;
    }

    // 2) Backend auth with a short timeout so the app doesn't hang
    try {
      const cleanUsername = (username || '').trim();
      const cleanPassword = (password || '').trim();
      const response = await axios.post(
        `${BASE_URL}/login`,
        { username: cleanUsername, password: cleanPassword },
        { timeout: 5000 }
      );

      const role = response?.data?.role;
      const userId = response?.data?._id;
      const passwordIsDefault = !!response?.data?.passwordIsDefault;
      const studentData = response?.data?.studentData;
      
      if (role === "admin") navigation.replace("Admin");
      else if (role === "teacher") navigation.navigate("Teacher", { teacherId: userId });
      else if (role === "student") {
        if (passwordIsDefault) {
          navigation.navigate('ChangePassword', { _id: userId });
          return;
        }
        // Use student data from login response or fetch if not available
        let classNo = 6;
        let studentInfo = studentData;
        
        if (!studentData) {
          try {
            const studentResponse = await axios.get(`${BASE_URL}/api/students/${userId}`);
            studentInfo = studentResponse?.data;
            classNo = studentInfo?.stuClass || 6;
          } catch (studentError) {
            // If student info not found, use default class
            console.log('Student info not found, using defaults');
          }
        } else {
          classNo = studentData.stuClass || 6;
        }
        
        navigation.replace("Student", { 
          classNo, 
          _id: userId, 
          studentId: userId,
          studentData: studentInfo
        });
      }
      else Alert.alert("Login Failed", "Unknown role");
    } catch (error) {
      if (error?.response?.status === 401) {
        Alert.alert("Login Failed", "Invalid username or password");
      } else {
        Alert.alert("Login Failed", "Cannot reach server. Try demo creds above.");
      }
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <View style={styles.inner}>
        <Card style={styles.card} elevation={6}>
          <Card.Content>
            <Text variant="headlineMedium" style={styles.title}>
              📚 School App
            </Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              Sign in to continue
            </Text>

            <TextInput
              label="Username"
              mode="outlined"
              value={username}
              onChangeText={setUsername}
              style={styles.input}
              left={<TextInput.Icon icon="account" />}
              outlineColor="#ff7a00"
              activeOutlineColor="#ff7a00"
              theme={{ roundness: 10 }}
            />

            <View style={styles.passwordContainer}>
              <TextInput
                label="Password"
                mode="outlined"
                secureTextEntry={!passwordVisible}
                value={password}
                onChangeText={setPassword}
                style={styles.input}
                left={<TextInput.Icon icon="lock" />}
                outlineColor="#ff7a00"
                activeOutlineColor="#ff7a00"
                theme={{ roundness: 10 }}
              />
              <Button
                mode="text"
                onPress={() => setPasswordVisible(!passwordVisible)}
                style={styles.eyeButton}
                icon={passwordVisible ? 'eye-off' : 'eye'}
                textColor="#ff7a00"
              />
            </View>

            <Button
              mode="contained"
              onPress={handleLogin}
              style={styles.button}
              icon="login"
              buttonColor="#ff7a00"
              textColor="#ffffff"
            >
              Sign In
            </Button>

            {/* removed demo credentials block */}
          </Card.Content>
        </Card>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "#fef6f0", // soft background shade
  },
  inner: {
    padding: 20,
    alignItems: "center",
  },
  card: {
    borderRadius: 20,
    paddingVertical: 20,
    backgroundColor: "#ffffff",
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 5,
    width: "100%",
    maxWidth: 380,
  },
  title: {
    textAlign: "center",
    marginBottom: 6,
    fontWeight: "bold",
    color: "#ff7a00",
  },
  subtitle: {
    textAlign: "center",
    marginBottom: 20,
    color: "#555",
  },
  input: {
    marginBottom: 15,
    backgroundColor: "#ffffff",
  },
  button: {
    paddingVertical: 8,
    borderRadius: 12,
    marginTop: 10,
    elevation: 3,
  },
    eyeButton: {
    position: 'absolute',
    right: 8,
    top: 15,
    zIndex: 1,
    minWidth: 40,
  },
  
});
