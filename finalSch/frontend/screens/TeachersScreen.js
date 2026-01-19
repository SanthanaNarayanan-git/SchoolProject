import React, { useEffect, useState, useMemo } from 'react';
import { View, FlatList, StyleSheet, Alert } from 'react-native';
import { Appbar, Card, TextInput, Button, Text, IconButton, ActivityIndicator,Divider } from 'react-native-paper';
import axios from 'axios';
import { API_BASE } from '../config';
import { useNavigation } from '@react-navigation/native';
import { logout } from '../services/auth';

export default function TeachersScreen() {
  const navigation = useNavigation();
  // Optional gradient header support (falls back to View if module missing)
  let LinearGradientComp = View;
  try {
    LinearGradientComp = require('expo-linear-gradient').LinearGradient || View;
  } catch (e) {
    LinearGradientComp = View;
  }
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);

  // form
  const [teacherId, setTeacherId] = useState('');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [homeAddress, setHomeAddress] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [errors, setErrors] = useState({});

  function handleClearAll() {
    setEditingId(null);
    setTeacherId('');
    setName('');
    setMobile('');
    setEmail('');
    setPassword('');
    setHomeAddress('');
    setErrors({});
  }

  useEffect(() => { loadTeachers(); }, []);

  async function loadTeachers() {
    setLoading(true);
    try {
      const res = await axios.get(`${API_BASE}/teachers`);
      setTeachers(res.data || []);
    } catch (err) {
      console.warn('Teachers load failed', err.message);
      setTeachers([]);
    } finally { setLoading(false); }
  }

  function validate() {
    const e = {};
    if (!teacherId.trim()) e.teacherId = 'Teacher ID required';
    if (!name.trim()) e.name = 'Name required';
    if (!/^[6-9]\d{9}$/.test(mobile)) e.mobile = 'Enter valid 10-digit mobile';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = 'Valid email required';
    if (!password || password.length < 6) e.password = 'Min 6 characters password';
    if (!homeAddress.trim()) e.homeAddress = 'Home address required';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function saveTeacher() {
    if (!validate()) return;
    // Generate a simple verification code (client-side for demo). In real apps, send email.
    const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
    const payload = { 
      teacherId: teacherId.trim(), 
      name: name.trim(), 
      mobile,
      email: email.trim(),
      homeAddress: homeAddress.trim(),
      password,
      emailVerificationCode: verificationCode,
      emailVerified: false,
    };
    try {
      if (editingId) {
        await axios.put(`${API_BASE}/teachers/${editingId}`, payload);
        setTeachers(prev => prev.map(t => t._id === editingId ? { ...t, ...payload } : t));
      } else {
        const res = await axios.post(`${API_BASE}/teachers`, payload);
        setTeachers(prev => [...prev, res.data]);
      }
      // Show success (removed prompt which is not available in React Native)
      Alert.alert('Success', 'Teacher saved successfully.');
      setTeacherId(''); setName(''); setMobile(''); setEmail(''); setPassword(''); setHomeAddress(''); setEditingId(null);
    } catch (err) {
      Alert.alert('Error', 'Save failed');
    }
  }

  function startEdit(t) { setEditingId(t._id); setTeacherId(t.teacherId); setName(t.name); setMobile(t.mobile); }

  function confirmDelete(t) {
    Alert.alert('Delete', `Delete ${t.name}?`, [
      { text: 'Cancel' }, { text: 'Delete', style: 'destructive', onPress: async () => {
        try {
          await axios.delete(`${API_BASE}/teachers/${t._id}`);
          setTeachers(prev => prev.filter(x => x._id !== t._id));
        } catch (err) { Alert.alert('Error', 'Delete failed'); }
      } }
    ]);
  }

  const sorted = useMemo(() => (teachers || []).slice().sort((a,b) => a.name.localeCompare(b.name)), [teachers]);

  if (loading) return <ActivityIndicator style={{ marginTop: 40 }} color="#ff7a00" />;

  return (
    <View style={{ flex:1, backgroundColor: '#ffffff' }}>
      <LinearGradientComp colors={['#ff7a00', '#ff3d00']} style={{ paddingTop: 40, paddingBottom: 16, backgroundColor: '#ff7a00' }}>
        <Appbar.Header style={{ backgroundColor: 'transparent', elevation: 0 }}>
          <Appbar.Content title="👨‍🏫 Teachers" subtitle={`Total: ${teachers.length}`} titleStyle={{ color: '#ffffff', fontWeight: 'bold' }} subtitleStyle={{ color: '#f1f1f1' }} />
          <Appbar.Action icon="logout" color="#fff" onPress={() => logout(navigation)} />
        </Appbar.Header>
      </LinearGradientComp>
      <FlatList
        style={styles.container}
        contentContainerStyle={{ padding: 12, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator
        data={sorted}
        keyExtractor={item => item._id || item.id}
        ListHeaderComponent={
          <View style={styles.content}>
        <Card style={styles.card}>
          <Card.Title title={editingId ? '✏️ Edit Teacher' : '➕ Add Teacher'} titleStyle={{ fontWeight: 'bold' }} />
          <Card.Content>
            <TextInput label="Teacher ID" mode="outlined" value={teacherId} onChangeText={setTeacherId} style={styles.input} error={!!errors.teacherId} />
            {errors.teacherId && <Text style={styles.err}>{errors.teacherId}</Text>}
            <TextInput label="Name" mode="outlined" value={name} onChangeText={setName} style={styles.input} error={!!errors.name} />
            {errors.name && <Text style={styles.err}>{errors.name}</Text>}
            <TextInput label="Email" mode="outlined" keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} style={styles.input} error={!!errors.email} />
            {errors.email && <Text style={styles.err}>{errors.email}</Text>}
            <TextInput label="Password" mode="outlined" secureTextEntry value={password} onChangeText={setPassword} style={styles.input} error={!!errors.password} />
            {errors.password && <Text style={styles.err}>{errors.password}</Text>}
            <TextInput label="Home Address" mode="outlined" multiline value={homeAddress} onChangeText={setHomeAddress} style={styles.input} error={!!errors.homeAddress} />
            {errors.homeAddress && <Text style={styles.err}>{errors.homeAddress}</Text>}
            <TextInput label="Mobile" mode="outlined" keyboardType="phone-pad" value={mobile} onChangeText={setMobile} style={styles.input} error={!!errors.mobile} />
            {errors.mobile && <Text style={styles.err}>{errors.mobile}</Text>}
            <View style={styles.btnRow}>
              <Button mode="contained" onPress={handleClearAll} style={styles.clearButton} labelStyle={{ color: '#fff', fontWeight: 'bold' }}>Clear All</Button>
              {editingId && <Button onPress={handleClearAll} style={{ marginLeft:6 }}>Cancel</Button>}
              <Button mode="contained" onPress={saveTeacher} style={styles.addButton}>{editingId ? 'Save' : 'Add Teacher'}</Button>
            </View>
          </Card.Content>
        </Card>

        <Divider style={{ marginVertical:12 }} />
        <Text style={styles.sectionTitle}>👨‍🏫 Teachers</Text>
          </View>
        }
        renderItem={({ item }) => (
          <Card style={styles.itemCard}>
            <Card.Content>
              <View style={{ flexDirection:'row', justifyContent:'space-between', alignItems:'center' }}>
                <View>
                  <Text style={styles.itemName}>{item.name}</Text>
                  <Text style={styles.itemDetails}>ID: {item.teacherId} • Mob: {item.mobile}</Text>
                </View>
                <View style={{ alignItems:'flex-end' }}>
                  <IconButton icon="pencil" onPress={() => startEdit(item)} />
                  <IconButton icon="delete" onPress={() => confirmDelete(item)} />
                </View>
              </View>
            </Card.Content>
          </Card>
        )}
        ListEmptyComponent={<Text style={styles.empty}>No teachers yet. Tap Add Teacher to create one.</Text>}
        ListFooterComponent={<View style={{ height: 24 }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex:1, 
    padding:12, 
    backgroundColor: '#ffffff' 
  },
  content: {
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center'
  },
  card: { 
    marginBottom: 12, 
    borderRadius: 14,
    backgroundColor: '#fff',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  itemCard: { 
    marginBottom:8, 
    borderRadius: 10,
    backgroundColor: '#fff',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
  },
  input: { 
    marginBottom:8, 
    backgroundColor: '#ffffff' 
  },
  err: { 
    color:'#f44336', 
    fontSize:12 
  },
  btnRow: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 6 },
  clearButton: { backgroundColor: '#000', marginRight: 6, borderRadius: 25, elevation: 4 },
  addButton: { backgroundColor: '#ff7a00', borderRadius: 25 },
  sectionTitle: { fontSize: 16, fontWeight: '600', marginBottom: 8, color: '#444' },
  itemName: { fontSize: 16, fontWeight: 'bold' },
  itemDetails: { color: '#666' },
  empty: {
    textAlign:'center',
    marginTop: 30,
    color: '#90caf9',
    fontWeight: '600'
  }
});
