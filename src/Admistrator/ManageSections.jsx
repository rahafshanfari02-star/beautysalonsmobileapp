import React, { useEffect, useState } from 'react'
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Image, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { colors } from '../Colors'
import { supabase } from '../databaseConnection'

export default function ManageSections({ navigation }) {
  const [loading, setLoading] = useState(true)
  const [sections, setSections] = useState([])

  useEffect(() => {
    load()
    const unsub = navigation.addListener('focus', () => load())
    return unsub
  }, [navigation])

  async function load() {
    setLoading(true)
    try {
      const { data, error } = await supabase.from('sections').select('*').order('created_at', { ascending: false })
      if (error) throw error
      setSections(data || [])
    } catch (err) {
      console.log('Error loading sections', err)
      Alert.alert('Error', err.message || 'Could not load sections')
    } finally {
      setLoading(false)
    }
  }

  async function remove(item) {
    Alert.alert('Delete section', 'Are you sure you want to delete this section?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try {
          const { error } = await supabase.from('sections').delete().eq('id', item.id)
          if (error) throw error
          load()
        } catch (err) {
          console.log('Error deleting section', err)
          Alert.alert('Error', err.message || 'Could not delete')
        }
      }}
    ])
  }

  function renderItem(item) {
    const imageUrl = item.thumbnail ? `https://unjgonchaonqwwplbquy.supabase.co/storage/v1/object/public/images/${item.thumbnail}` : null
    return (
      <TouchableOpacity key={String(item.id)} onPress={() => navigation.navigate('NewSection', { section: item })} style={{ marginHorizontal: 15, marginBottom: 12, borderRadius: 12, backgroundColor: colors.secondary, padding: 14, borderWidth: 1, borderColor: colors.accent }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            {imageUrl && <Image source={{ uri: imageUrl }} style={{ width: 60, height: 60, borderRadius: 8, marginRight: 12 }} />}
            <View>
              <Text style={{ color: colors.accent, fontSize: 16, fontWeight: '600' }}>{item.title}</Text>
              <Text style={{ color: '#8b7f73', marginTop: 6 }}>{item.description ?? ''}</Text>
            </View>
          </View>

          <View style={{ alignItems: 'flex-end' }}>
            <TouchableOpacity onPress={() => navigation.navigate('NewSection', { section: item })} style={{ marginBottom: 8, paddingVertical: 6, paddingHorizontal: 10, backgroundColor: colors.accent, borderRadius: 8 }}>
              <Text style={{ color: colors.secondary }}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => remove(item)} style={{ paddingVertical: 6, paddingHorizontal: 10, backgroundColor: '#e74c3c', borderRadius: 8 }}>
              <Text style={{ color: '#fff' }}>Delete</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>
    )
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.secondary }}>
      <View style={{ padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ margin: 15 }}>
          <Image source={require('../appbackicon.png')} style={{ resizeMode: 'contain', width: 30, height: 30 }} />
        </TouchableOpacity>
        <Text style={{ color: colors.accent, fontSize: 28, fontWeight: '700' }}>Manage Sections</Text>
        <TouchableOpacity onPress={() => navigation.navigate('NewSection')} style={{ margin: 15 }}>
          <Text style={{ color: colors.accent }}>Add</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={colors.accent} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView contentContainerStyle={{ paddingVertical: 10 }}>
          {sections.length === 0 && <Text style={{ color: colors.accent, textAlign: 'center', marginTop: 20 }}>No sections found.</Text>}
          {sections.map(renderItem)}
        </ScrollView>
      )}
    </SafeAreaView>
  )
}
