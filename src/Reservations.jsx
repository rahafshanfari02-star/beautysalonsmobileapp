import React, { useEffect, useState } from 'react'
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, Image } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { colors } from './Colors'
import { supabase } from './databaseConnection'

export default function Reservations({ navigation }) {
  const [loading, setLoading] = useState(true)
  const [reservations, setReservations] = useState([])

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const user = await supabase.auth.getSession()
        
        const userId = user ? user.data.session.user.id : null
        if (!userId) {
          setReservations([])
          setLoading(false)
          return
        }

        const { data, error } = await supabase
          .from('reservations')
          .select('*')
          .eq('user_id', userId)
          .order('created_at', { ascending: false })

        if (error) throw error
        setReservations(data || [])
      } catch (err) {
        console.log('Error loading reservations', err)
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [])

  function renderItem(item) {
    return (
      <TouchableOpacity key={String(item.id)} style={{ marginHorizontal: 15, marginBottom: 12, borderRadius: 12, backgroundColor: colors.secondary, padding: 14, borderWidth: 1, borderColor: colors.accent }} onPress={() => navigation.navigate('Reservation Details', { reservation: item })}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={{ color: colors.accent, fontSize: 16, fontWeight: '600' }}>{item.service_name}</Text>
            <Text style={{ color: '#8b7f73', marginTop: 6 }}>{item.stylist_name} • {item.service_date} at {item.service_time}</Text>
          </View>

          <View style={{ alignItems: 'flex-end' }}>
            <Text style={{ color: colors.accent }}>OMR {item.total ? Math.round(item.total) : '0'}</Text>
            <Text style={{ color: '#8b7f73', marginTop: 6 }}>{item.status}</Text>
          </View>
        </View>
      </TouchableOpacity>
    )
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.secondary, }}>
      <View style={{ padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ margin: 15 }}>
            <Image source={require('./appbackicon.png')} style={{ resizeMode: 'contain', width: 30, height: 30 }} />
        </TouchableOpacity>
        <Text style={{ color: colors.accent, fontSize: 28, fontWeight: '700' }}>My Reservations</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={colors.accent} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView contentContainerStyle={{ paddingVertical: 10 }}>
          {reservations.length === 0 && <Text style={{ color: colors.accent, textAlign: 'center', marginTop: 20 }}>You have no reservations.</Text>}
          {reservations.map(renderItem)}
        </ScrollView>
      )}
    </SafeAreaView>
  )
}
