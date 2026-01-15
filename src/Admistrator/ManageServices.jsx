import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Image, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../Colors';
import { supabase } from '../databaseConnection';

export default function ManageServices({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [services, setServices] = useState([]);
  const [sectionsMap, setSectionsMap] = useState({});

  useEffect(() => {
    // initial load and reload when screen gains focus
    load();
    const unsub = navigation.addListener('focus', () => {
      load();
    });
    return unsub;
  }, [navigation]);

  // Function to load services and sections from Supabase
  async function load() {
    setLoading(true);
    try {
      // Fetching services and sections in parallel
      const [{ data: servicesData, error: servicesError }, { data: sectionsData, error: sectionsError }] = await Promise.all([
        supabase.from('services').select('*').order('created_at', { ascending: false }),
        supabase.from('sections').select('id,title')
      ]);
      
      // Log responses to debug
      console.log("Services Data:", servicesData);
      console.log("Sections Data:", sectionsData);
      
      if (servicesError) throw servicesError;
      if (sectionsError) throw sectionsError;
      
      // Mapping section data
      const map = {};
      (sectionsData || []).forEach(s => { map[s.id] = s.title });
      setSectionsMap(map);

      // Set services data
      setServices(servicesData || []);
    } catch (err) {
      console.log('Error loading services', err);
      Alert.alert('Error', err.message || 'Could not load services');
    } finally {
      setLoading(false);
    }
  }

  // Function to handle navigation to create new service
  function openCreate() {
    navigation.navigate('NewService');
  }

  // Function to handle editing a service
  function openEdit(item) {
    navigation.navigate('NewService', { service: item });
  }

  // Function to handle removing a service
  async function remove(item) {
    Alert.alert('Delete service', 'Are you sure you want to delete this service?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try {
          const { error } = await supabase.from('services').delete().eq('id', item.id);
          if (error) throw error;
          load(); // Reload services after deletion
        } catch (err) {
          console.log('Error deleting service', err);
          Alert.alert('Error', err.message || 'Could not delete');
        }
      } }
    ]);
  }

  // Render each service item
  function renderItem(item) {
    return (
      <View key={String(item.id)} style={{ marginHorizontal: 15, marginBottom: 12, borderRadius: 12, backgroundColor: colors.secondary, padding: 14, borderWidth: 1, borderColor: colors.accent }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={{ color: colors.accent, fontSize: 16, fontWeight: '600' }}>{item.title}</Text>
            <Text style={{ color: '#8b7f73', marginTop: 6 }}>Price: OMR {item.price ?? '0'}</Text>
            {item.section_id && <Text style={{ color: '#8b7f73', marginTop: 6 }}>Section: {sectionsMap[item.section_id] ?? item.section_id}</Text>}
            {item.description ? <Text style={{ color: '#8b7f73', marginTop: 6 }}>{item.description}</Text> : null}
          </View>

          <View style={{ alignItems: 'flex-end' }}>
            <TouchableOpacity onPress={() => openEdit(item)} style={{ marginBottom: 8, paddingVertical: 6, paddingHorizontal: 10, backgroundColor: colors.accent, borderRadius: 8 }}>
              <Text style={{ color: colors.secondary }}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => remove(item)} style={{ paddingVertical: 6, paddingHorizontal: 10, backgroundColor: '#e74c3c', borderRadius: 8 }}>
              <Text style={{ color: '#fff' }}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.secondary }}>
      <View style={{ padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ margin: 15 }}>
            <Image source={require('../appbackicon.png')} style={{ resizeMode: 'contain', width: 30, height: 30 }} />
        </TouchableOpacity>
        <Text style={{ color: colors.accent, fontSize: 28, fontWeight: '700' }}>Manage Services</Text>
        <TouchableOpacity onPress={openCreate} style={{ margin: 15 }}>
          <Text style={{ color: colors.accent }}>Add</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={colors.accent} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView contentContainerStyle={{ paddingVertical: 10 }}>
          {services.length === 0 && <Text style={{ color: colors.accent, textAlign: 'center', marginTop: 20 }}>No services found.</Text>}
          {services.map(renderItem)}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
