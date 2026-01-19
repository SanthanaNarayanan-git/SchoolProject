import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert, ScrollView } from 'react-native';
import { Card, Text, TextInput, Button } from 'react-native-paper';
import { API_BASE } from '../config';

export default function StudentRequestLeaveScreen({ route }) {
  const studentId = route?.params?.studentId;
  const studentData = route?.params?.studentData;
  
  // Initialize form fields with student data if available
  const [rollNo, setRollNo] = useState(studentData?.rollNo || '');
  const [studentName, setStudentName] = useState(studentData?.name || '');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [reason, setReason] = useState('');
  const [loading, setLoading] = useState(false);

  // Update form fields when student data changes
  useEffect(() => {
    if (studentData) {
      setRollNo(studentData.rollNo || '');
      setStudentName(studentData.name || '');
    }
  }, [studentData]);

  async function submitLeave() {
    if (!studentId) {
      Alert.alert('Error', 'Student identity missing. Please re-login.');
      return;
    }
    if (!rollNo.trim() || !studentName.trim() || !from || !to || !reason.trim()) {
      Alert.alert('Validation', 'Please fill Roll No, Name, From, To and Reason');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/leaves`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          student: studentId,
          from: new Date(from),
          to: new Date(to),
          reason: `[roll:${rollNo.trim()}][name:${studentName.trim()}] ${reason.trim()}`
        })
      });
      if (!res.ok) throw new Error('Failed');
      setRollNo(''); setStudentName(''); setFrom(''); setTo(''); setReason('');
      Alert.alert('Submitted', 'Leave request sent to teacher for approval');
    } catch (e) {
      Alert.alert('Error', 'Unable to submit leave');
    } finally {
      setLoading(false);
    }
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.header}>Request Leave</Text>
      <Card style={styles.card}>
        <Card.Content>
          <Text style={{ fontWeight: '700', marginBottom: 8 }}>Fill leave details</Text>
          <TextInput 
            mode="outlined" 
            placeholder="Roll No" 
            value={rollNo} 
            onChangeText={setRollNo} 
            style={styles.readonlyInput}
            editable={false}
            label="Roll No (Auto-filled)"
          />
          <TextInput 
            mode="outlined" 
            placeholder="Student Name" 
            value={studentName} 
            onChangeText={setStudentName} 
            style={styles.readonlyInput}
            editable={false}
            label="Student Name (Auto-filled)"
          />
          <TextInput mode="outlined" placeholder="From (YYYY-MM-DD)" value={from} onChangeText={setFrom} style={styles.input} />
          <TextInput mode="outlined" placeholder="To (YYYY-MM-DD)" value={to} onChangeText={setTo} style={styles.input} />
          <TextInput mode="outlined" placeholder="Reason" value={reason} onChangeText={setReason} style={styles.input} />
          <Button mode="contained" onPress={submitLeave} loading={loading} disabled={loading} buttonColor="#ff7a00">Submit</Button>
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ffffff', padding: 16 },
  header: { fontSize: 22, textAlign: 'center', fontWeight: 'bold', color: '#ff7a00', marginBottom: 12 },
  card: { marginBottom: 10, borderRadius: 12, backgroundColor: '#fff', elevation: 2 },
  input: { backgroundColor: '#fff', marginBottom: 10 },
  readonlyInput: { backgroundColor: '#f5f5f5', marginBottom: 10 }
});


