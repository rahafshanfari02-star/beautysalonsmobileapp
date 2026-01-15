import React, { useEffect, useState } from 'react'
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Alert, Image } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { colors } from '../Colors'
import { supabase } from '../databaseConnection'

export default function ManageFeedback({ navigation }) {
  const [loading, setLoading] = useState(true)
  const [feedback, setFeedback] = useState([])

  useEffect(() => {
    load()
    const unsub = navigation.addListener('focus', () => load())
    return unsub
  }, [navigation])

  async function load() {
    setLoading(true)
    try {
      const { data, error } = await supabase.from('customers_feedback').select('*').order('created_at', { ascending: false })
      if (error) throw error
      setFeedback(data || [])
    } catch (err) {
      console.log('Error loading feedback', err)
      Alert.alert('Error', err.message || 'Could not load feedback')
    } finally {
      setLoading(false)
    }
  }

  function renderItem(item) {
    return (
      <View key={String(item.id)} style={{ marginHorizontal: 15, marginBottom: 12, borderRadius: 12, backgroundColor: colors.secondary, padding: 14, borderWidth: 1, borderColor: colors.accent }}>
        <View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <Text style={{ color: colors.accent, fontSize: 16, fontWeight: '600' }}>{item.name || 'Anonymous'}</Text>
            <Text style={{ color: '#8b7f73', fontSize: 12 }}>{new Date(item.created_at).toLocaleDateString()}</Text>
          </View>
          <Text style={{ color: '#8b7f73', marginTop: 6 }}>{item.mobile ?? ''}</Text>
          <Text style={{ color: colors.accent, marginTop: 10 }}>{item.message}</Text>
        </View>
      </View>
    )
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.secondary }}>
      <View style={{ padding: 20, flexDirection: 'row', alignItems: 'center' }}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginRight: 15 }}>
          <Image source={require('../appbackicon.png')} style={{ resizeMode: 'contain', width: 30, height: 30 }} />
        </TouchableOpacity>
        <Text style={{ color: colors.accent, fontSize: 28, fontWeight: '700' }}>Customer Feedback</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={colors.accent} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView contentContainerStyle={{ paddingVertical: 10 }}>
          {feedback.length === 0 && <Text style={{ color: colors.accent, textAlign: 'center', marginTop: 20 }}>No feedback found.</Text>}
          {feedback.map(renderItem)}
        </ScrollView>
      )}
    </SafeAreaView>
  )
}
