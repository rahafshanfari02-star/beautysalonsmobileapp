import React, { useEffect, useState } from 'react'
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Alert, Image } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { colors } from '../Colors'
import { supabase } from '../databaseConnection'

export default function ManageStaffs({ navigation }) {
  const [loading, setLoading] = useState(true)
  const [staffs, setStaffs] = useState([])

  useEffect(() => {
    load()
    const unsub = navigation.addListener('focus', () => load())
    return unsub
  }, [navigation])

  async function load() {
    setLoading(true)
    try {
      const { data, error } = await supabase.from('users').select('*').eq('user_type', 'admin').order('created_at', { ascending: false })
      if (error) throw error
      setStaffs(data || [])
    } catch (err) {
      console.log('Error loading staffs', err)
      Alert.alert('Error', err.message || 'Could not load staffs')
    } finally {
      setLoading(false)
    }
  }

  async function remove(item) {
    Alert.alert('Delete staff', 'Are you sure you want to delete this user?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try {
          const { error } = await supabase.from('users').delete().eq('id', item.id)
          if (error) throw error
          load()
        } catch (err) {
          console.log('Error deleting staff', err)
          Alert.alert('Error', err.message || 'Could not delete')
        }
      }}
    ])
  }

  function renderItem(item) {
    return (
      <View key={String(item.id)} style={{ marginHorizontal: 15, marginBottom: 12, borderRadius: 12, backgroundColor: colors.secondary, padding: 14, borderWidth: 1, borderColor: colors.accent }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={{ color: colors.accent, fontSize: 16, fontWeight: '600' }}>{item.name || item.email || 'Unnamed'}</Text>
            <Text style={{ color: '#8b7f73', marginTop: 6 }}>{item.mobile ?? ''}</Text>
            <Text style={{ color: '#8b7f73', marginTop: 6 }}>{item.email ?? ''}</Text>
          </View>

          <View style={{ alignItems: 'flex-end' }}>
            <TouchableOpacity onPress={() => navigation.navigate('NewStaff', { user: item })} style={{ marginBottom: 8, paddingVertical: 6, paddingHorizontal: 10, backgroundColor: colors.accent, borderRadius: 8 }}>
              <Text style={{ color: colors.secondary }}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => remove(item)} style={{ paddingVertical: 6, paddingHorizontal: 10, backgroundColor: '#e74c3c', borderRadius: 8 }}>
              <Text style={{ color: '#fff' }}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    )
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.secondary }}>
      <View style={{ padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ margin: 15 }}>
          <Image source={require('../appbackicon.png')} style={{ resizeMode: 'contain', width: 30, height: 30 }} />
        </TouchableOpacity>
        <Text style={{ color: colors.accent, fontSize: 28, fontWeight: '700' }}>Manage Admin Staffs</Text>
        <TouchableOpacity onPress={() => navigation.navigate('NewStaff')} style={{ margin: 15 }}>
          <Text style={{ color: colors.accent }}>Add</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={colors.accent} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView contentContainerStyle={{ paddingVertical: 10 }}>
          {staffs.length === 0 && <Text style={{ color: colors.accent, textAlign: 'center', marginTop: 20 }}>No staffs found.</Text>}
          {staffs.map(renderItem)}
        </ScrollView>
      )}
    </SafeAreaView>
  )
}
