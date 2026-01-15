import React, { useEffect, useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { colors } from '../Colors'
import { supabase } from '../databaseConnection'

export default function NewStaff({ route, navigation }) {
  const editing = !!(route.params && route.params.user)
  const initial = route.params && route.params.user ? route.params.user : { id: null, name: '', mobile: '', email: '' }
  const [form, setForm] = useState(initial)
  const [password, setPassword] = useState('')
  const [repeatPassword, setRepeatPassword] = useState('')
  const [errorMessage, setErrorMessage] = useState(null)
  const [saving, setSaving] = useState(false)

  async function save() {
    setErrorMessage(null)
    if (!form.name || !form.email || (!editing && !password)) {
      setErrorMessage('Name, email and password are required')
      return
    }

    if (form.mobile && (form.mobile.length < 7 || isNaN(form.mobile))) {
      setErrorMessage('Enter a valid mobile number')
      return
    }

    if (!form.email.includes('@') || !form.email.includes('.')) {
      setErrorMessage('Enter a valid email address')
      return
    }

    if (!editing) {
      if (password !== repeatPassword) {
        setErrorMessage('Passwords do not match')
        return
      }
    }

    setSaving(true)
    try {
      if (editing && form.id) {
        // update profile only
        const { error } = await supabase.from('users').update({ name: form.name, mobile: form.mobile, email: form.email }).eq('id', form.id)
        if (error) throw error
        Alert.alert('Saved', 'Staff profile updated')
        navigation.goBack()
      } else {
        // create auth user
        const { data, error } = await supabase.auth.signUp({ email: form.email, password })
        if (error) {
          setErrorMessage('Error while creating new staff account.')
          throw error
        }

        const userId = data.user?.id || null
        const { error: profileError } = await supabase.from('users').insert([{ name: form.name, mobile: form.mobile, email: form.email, user_id: userId, user_type: 'admin' }])
        if (profileError) {
          setErrorMessage('Error while creating new staff account.')
          throw profileError
        }

        navigation.goBack()
      }
    } catch (err) {
      console.log('Error saving staff', err)
      Alert.alert('Error', err.message || 'Could not save staff')
    } finally {
      setSaving(false)
    }
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.secondary }}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text style={{ color: colors.accent, fontSize: 22, fontWeight: '700', marginBottom: 12 }}>{editing ? 'Edit Admin Staff' : 'New Admin Staff'}</Text>

        <Text style={{ color: '#8b7f73', marginBottom: 6 }}>Name</Text>
        <TextInput value={form.name} onChangeText={t => setForm(prev => ({ ...prev, name: t }))} style={{ backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 10 }} />

        <Text style={{ color: '#8b7f73', marginBottom: 6 }}>Mobile</Text>
        <TextInput value={form.mobile} onChangeText={t => setForm(prev => ({ ...prev, mobile: t }))} style={{ backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 10 }} />

        <Text style={{ color: '#8b7f73', marginBottom: 6 }}>Email</Text>
        <TextInput value={form.email} onChangeText={t => setForm(prev => ({ ...prev, email: t }))} style={{ backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 10 }} />

        {!editing && (
          <>
            <Text style={{ color: '#8b7f73', marginBottom: 6 }}>Password</Text>
            <TextInput value={password} onChangeText={setPassword} secureTextEntry style={{ backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 10 }} />
          </>
        )}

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
