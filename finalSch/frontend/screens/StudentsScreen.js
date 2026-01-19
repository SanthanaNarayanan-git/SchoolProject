// frontend/screens/StudentsScreen.js
import React, { useEffect, useState, useMemo } from 'react';
import { View, FlatList, StyleSheet, Alert } from 'react-native';
import {
  Appbar,
  Card,
  Text,
  TextInput,
  Button,
  IconButton,
  Divider,
  ActivityIndicator
} from 'react-native-paper';
import axios from 'axios';
import { API_BASE } from '../config';
import { useNavigation } from '@react-navigation/native';
import { logout } from '../services/auth';

export default function StudentsScreen() {
  const navigation = useNavigation();
  // gradient fallback
  let LinearGradientComp = View;
  try {
    LinearGradientComp = require('expo-linear-gradient').LinearGradient || View;
  } catch (e) {
    LinearGradientComp = View;
  }

  // API base (fallback to localhost if config missing)
  const API = (API_BASE ? API_BASE.replace(/\/$/, '') : 'http://localhost:5000/api');

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // form state
  const [name, setName] = useState('');
  const [rollNo, setRollNo] = useState('');
  const [stuClass, setStuClass] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [editingId, setEditingId] = useState(null);

  // filter state
  const [filterName, setFilterName] = useState('');
  const [filterClass, setFilterClass] = useState('');

  // validation errors
  const [errors, setErrors] = useState({});

  function handleClearAll() {
    setEditingId(null);
    setName('');
    setRollNo('');
    setStuClass('');
    setMobile('');
    setPassword('');
    setFilterName('');
    setFilterClass('');
    setErrors({});
  }

  useEffect(() => {
    loadStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadStudents() {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/students`);
      setStudents(res.data || []);
    } catch (err) {
      console.warn('Load students failed, using local fallback', err?.message || err);
      setStudents([]);
      Alert.alert('Network', 'Unable to load students from server. Check backend or network.');
    } finally {
      setLoading(false);
    }
  }

  function validate() {
    const e = {};
    if (!name.trim()) e.name = 'Name required';
    if (!rollNo.trim()) e.rollNo = 'Roll number required'; // allow alphanumeric
    if (!stuClass.trim() || isNaN(stuClass) || +stuClass < 1 || +stuClass > 10) {
      e.stuClass = 'Class must be between 1–10';
    }
    if (!/^[6-9]\d{9}$/.test(mobile)) e.mobile = 'Enter valid 10-digit mobile';
    if (!password.trim() || password.trim().length < 4) e.password = 'Password min 4 chars';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function saveStudent() {
    if (!validate()) return;

    // Normalize values
    const normalizedRoll = rollNo.trim();
    const normalizedClass = String(stuClass).trim();
    const normalizedName = name.trim();
    const normalizedMobile = mobile.trim();
    const normalizedPassword = password.trim();

    // Quick client-side duplicate check (prevent obvious duplicate before POST)
    const duplicate = students.find(s => String(s.rollNo) === normalizedRoll && s._id !== editingId);
    if (duplicate) {
      setErrors(prev => ({ ...prev, rollNo: 'Roll number already exists' }));
      Alert.alert('Duplicate', 'A student with this roll number already exists.');
      return;
    }

    const payload = {
      name: normalizedName,
      rollNo: normalizedRoll,
      stuClass: normalizedClass,
      mobile: normalizedMobile,
      password: normalizedPassword
    };

    setSaving(true);
    try {
      if (editingId) {
        // update
        const res = await axios.put(`${API}/students/${editingId}`, payload);
        setStudents(prev => prev.map(s => (s._id === editingId ? { ...s, ...payload } : s)));
      } else {
        // create
        const res = await axios.post(`${API}/students`, payload);
        // server should return created student (with _id). If not, append payload.
        setStudents(prev => [...prev, res.data || payload]);
      }

      handleClearAll();
    } catch (err) {
      console.error('Save student error ->', err?.response || err?.message || err);
      const srv = err.response?.data;

      // Common pattern: Mongo duplicate index returns E11000 in details
      if (srv?.details && typeof srv.details === 'string' && srv.details.toLowerCase().includes('e11000')) {
        setErrors(prev => ({ ...prev, rollNo: 'Roll number already exists (server)' }));
        Alert.alert('Duplicate', 'Roll number already exists (server).');
      } else if (srv?.error) {
        // If backend sends { error: '...', details: '...' }
        Alert.alert('Error', srv.error);
      } else if (err.response?.status === 409) {
        // conflict
        setErrors(prev => ({ ...prev, rollNo: 'Roll number already exists' }));
        Alert.alert('Conflict', 'Roll number already exists.');
      } else {
        Alert.alert('Error', 'Unable to save student. Check server logs and network.');
      }
    } finally {
      setSaving(false);
    }
  }

  function editStudent(s) {
    setEditingId(s._id);
    setName(s.name || '');
    setRollNo(String(s.rollNo || ''));
    setStuClass(String(s.stuClass || ''));
    setMobile(s.mobile || '');
    setPassword('');
    setErrors({});
  }

  function confirmDelete(s) {
    Alert.alert('Delete', `Delete ${s.name}?`, [
      { text: 'Cancel' },
      {
        text: 'Delete', style: 'destructive', onPress: async () => {
          try {
            await axios.delete(`${API}/students/${s._id}`, {
              headers: { "Content-Type": "application/json" }
            });
            setStudents(prev => prev.filter(x => x._id !== s._id));
          } catch (err) {
            console.error('Delete failed ->', err?.response || err?.message || err);
            Alert.alert('Error', 'Delete failed. Check server or network.');
          }
        }
      }
    ]);
  }

  // filtering and sorting
  const filtered = useMemo(() => {
    let list = (students || []).slice();
    if (filterName.trim()) list = list.filter(s => (s.name || '').toLowerCase().includes(filterName.toLowerCase()));
    if (filterClass.trim()) list = list.filter(s => String(s.stuClass) === filterClass);
    list.sort((a, b) => (parseInt(a.rollNo, 10) || 0) - (parseInt(b.rollNo, 10) || 0));
    return list;
  }, [students, filterName, filterClass]);

  if (loading) return <ActivityIndicator style={{ marginTop: 40 }} />;

  return (
    <View style={{ flex: 1, backgroundColor: '#fdfdfd' }}>
      <LinearGradientComp colors={['#ff7a00', '#ff3d00']} style={{ paddingTop: 40, paddingBottom: 16, backgroundColor: '#ff7a00' }}>
        <Appbar.Header style={{ backgroundColor: 'transparent', elevation: 0 }}>
          <Appbar.Content
            title="📘 Students"
            subtitle={`Total: ${students.length}`}
            titleStyle={{ color: '#fff', fontWeight: 'bold' }}
            subtitleStyle={{ color: '#f1f1f1' }}
          />
          <Appbar.Action icon="logout" color="#fff" onPress={() => logout(navigation)} />
        </Appbar.Header>
      </LinearGradientComp>

      <FlatList
        style={styles.container}
        contentContainerStyle={{ padding: 12, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={true}
        data={filtered}
        keyExtractor={item => item._id || item.id || String(item?.rollNo)}
        ListHeaderComponent={
          <View style={styles.content}>
            {/* Add/Edit form */}
            <Card style={styles.card}>
              <Card.Title title={editingId ? '✏️ Edit Student' : '➕ Add Student'} titleStyle={{ fontWeight: 'bold' }} />
              <Card.Content>
                <TextInput label="Student Name" mode="outlined" value={name} onChangeText={setName} error={!!errors.name} style={styles.input} />
                {errors.name && <Text style={styles.err}>{errors.name}</Text>}

                <TextInput label="Roll No" mode="outlined" value={rollNo} onChangeText={setRollNo} error={!!errors.rollNo} style={styles.input} />
                {errors.rollNo && <Text style={styles.err}>{errors.rollNo}</Text>}

                <TextInput label="Class (1-10)" mode="outlined" keyboardType="numeric" value={stuClass} onChangeText={setStuClass} error={!!errors.stuClass} style={styles.input} />
                {errors.stuClass && <Text style={styles.err}>{errors.stuClass}</Text>}

                <TextInput label="Mobile No" mode="outlined" keyboardType="phone-pad" value={mobile} onChangeText={setMobile} error={!!errors.mobile} style={styles.input} />
                {errors.mobile && <Text style={styles.err}>{errors.mobile}</Text>}

                <TextInput
                  label="Password"
                  mode="outlined"
                  secureTextEntry={!passwordVisible}
                  value={password}
                  onChangeText={setPassword}
                  error={!!errors.password}
                  style={styles.input}
                  right={<TextInput.Icon icon={passwordVisible ? 'eye-off' : 'eye'} onPress={() => setPasswordVisible(v => !v)} />}
                />
                {errors.password && <Text style={styles.err}>{errors.password}</Text>} 

                <View style={styles.btnRow}>
                  <Button mode="contained" onPress={handleClearAll} style={styles.clearButton} labelStyle={{ color: '#fff', fontWeight: 'bold' }} disabled={saving}>Clear All</Button>
                  {editingId && <Button onPress={() => handleClearAll()} style={{ marginLeft: 6 }} disabled={saving}>Cancel</Button>}
                  <Button
                    mode="contained"
                    onPress={saveStudent}
                    style={styles.addButton}
                    loading={saving}
                    disabled={saving}
                    labelStyle={{ color: '#fff', fontWeight: 'bold' }}
                  >
                    {editingId ? 'Save' : 'Add'}
                  </Button>
                </View>
              </Card.Content>
            </Card>

            {/* Filters */}
            <Card style={styles.filterCard}>
              <Card.Content>
                <TextInput placeholder="🔍 Search by name" mode="outlined" value={filterName} onChangeText={setFilterName} style={styles.input} />
                <TextInput placeholder="🏫 Filter by class (1-10)" mode="outlined" keyboardType="numeric" value={filterClass} onChangeText={setFilterClass} style={styles.input} />
              </Card.Content>
            </Card>

            <Divider style={{ marginVertical: 12 }} />
            <Text style={styles.sectionTitle}>👨‍🎓 Students (sorted by roll)</Text>
          </View>
        }
        renderItem={({ item }) => (
          <Card style={styles.itemCard}>
            <Card.Content>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                <View>
                  <Text style={styles.studentName}>{item.name}</Text>
                  <Text style={styles.studentDetails}>Roll: {item.rollNo} • Class: {item.stuClass}</Text>
                  <Text style={styles.studentDetails}>📱 {item.mobile}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <IconButton icon="pencil" iconColor="#ff7a00" onPress={() => editStudent(item)} />
                  <IconButton icon="delete" iconColor="#d32f2f" onPress={() => confirmDelete(item)} />
                </View>
              </View>
            </Card.Content>
          </Card>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>No students found. Add one using the form above.</Text>}
        ListFooterComponent={<View style={{ height: 24 }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 12 },
  content: { width: '100%', maxWidth: 960, alignSelf: 'center' },
  card: { marginBottom: 12, borderRadius: 14, backgroundColor: '#fff', elevation: 3 },
  filterCard: { marginBottom: 16, borderRadius: 12, backgroundColor: '#fff', elevation: 2 },
  itemCard: { marginBottom: 10, borderRadius: 10, backgroundColor: '#fff', elevation: 2 },
  input: { marginBottom: 10, backgroundColor: '#fff' },
  err: { color: '#d32f2f', fontSize: 12, marginBottom: 6 },
  btnRow: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 6 },
  clearButton: { backgroundColor: '#000', marginRight: 6, borderRadius: 25, elevation: 4 },
  addButton: { backgroundColor: '#ff7a00', borderRadius: 25 },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 8, color: '#444' },
  studentName: { fontSize: 16, fontWeight: 'bold', marginBottom: 2 },
  studentDetails: { color: '#666', fontSize: 14 },
  emptyText: { textAlign: 'center', marginTop: 30, color: '#90caf9', fontWeight: '600' },
});
