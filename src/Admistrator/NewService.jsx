import React, { useEffect, useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { colors } from '../Colors'
import { supabase } from '../databaseConnection'

export default function NewService({ route, navigation }) {
  const editing = !!(route.params && route.params.service)
  const initial = route.params && route.params.service ? route.params.service : { id: null, title: '', price: '', section_id: null, description: '' }
  const [form, setForm] = useState(initial)
  const [sections, setSections] = useState([])
  const [loadingSections, setLoadingSections] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadSections()
  }, [])

  async function loadSections() {
    setLoadingSections(true)
    try {
      const { data, error } = await supabase.from('sections').select('*').order('title', { ascending: true })
      if (error) throw error
      setSections(data || [])
    } catch (err) {
      console.log('Error loading sections', err)
      Alert.alert('Error', err.message || 'Could not load sections')
    } finally {
      setLoadingSections(false)
    }
  }

  async function save() {
    if (!form.title) {
      Alert.alert('Validation', 'Title is required')
      return
    }
    setSaving(true)
    try {
      if (form.id) {
        const { error } = await supabase.from('services').update({ title: form.title, price: parseFloat(form.price || 0), section_id: form.section_id, description: form.description }).eq('id', form.id)
        if (error) throw error
      } else {
        const { error } = await supabase.from('services').insert([{ title: form.title, price: parseFloat(form.price || 0), section_id: form.section_id, description: form.description }])
        if (error) throw error
      }

      Alert.alert('Saved', 'Service saved successfully')
      navigation.goBack()
    } catch (err) {
      console.log('Error saving service', err)
      Alert.alert('Error', err.message || 'Could not save service')
    } finally {
      setSaving(false)
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.secondary }}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text style={{ color: colors.accent, fontSize: 22, fontWeight: '700', marginBottom: 12 }}>{editing ? 'Edit Service' : 'New Service'}</Text>

        <Text style={{ color: '#8b7f73', marginBottom: 6 }}>Title</Text>
        <TextInput value={form.title} onChangeText={t => setForm(prev => ({ ...prev, title: t }))} style={{ backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 10 }} />

        <Text style={{ color: '#8b7f73', marginBottom: 6 }}>Price (OMR)</Text>
        <TextInput keyboardType="numeric" value={String(form.price || '')} onChangeText={t => setForm(prev => ({ ...prev, price: t }))} style={{ backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 10 }} />

        <Text style={{ color: '#8b7f73', marginBottom: 6 }}>Section</Text>
        {loadingSections ? (
          <ActivityIndicator color={colors.accent} />
        ) : (
          sections.map(s => (
            <TouchableOpacity key={s.id} onPress={() => setForm(prev => ({ ...prev, section_id: s.id }))} style={{ padding: 10, borderRadius: 8, backgroundColor: form.section_id === s.id ? colors.backdrop : '#fff', marginBottom: 8 }}>
              <Text style={{ color: colors.accent }}>{s.title}</Text>
            </TouchableOpacity>
          ))
        )}

        <Text style={{ color: '#8b7f73', marginBottom: 6 }}>Description</Text>
        <TextInput value={form.description} onChangeText={t => setForm(prev => ({ ...prev, description: t }))} multiline style={{ backgroundColor: '#fff', padding: 12, borderRadius: 8, minHeight: 100, marginBottom: 10 }} />

        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={{ flex: 1, marginRight: 8, paddingVertical: 12, backgroundColor: '#bdc3c7', borderRadius: 8 }}>
            <Text style={{ textAlign: 'center' }}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={save} disabled={saving} style={{ flex: 1, marginLeft: 8, paddingVertical: 12, backgroundColor: colors.accent, borderRadius: 8 }}>
            <Text style={{ textAlign: 'center', color: '#fff' }}>{saving ? 'Saving...' : 'Save'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}
