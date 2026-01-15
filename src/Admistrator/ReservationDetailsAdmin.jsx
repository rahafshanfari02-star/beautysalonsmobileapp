import React, { useState } from 'react'
import { View, Text, TouchableOpacity, Image, ScrollView, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { colors } from '../Colors'
import { supabase } from '../databaseConnection'

export default function ReservationDetailsAdmin({ route, navigation }) {
  const { reservation } = route.params || {}
  const [updating, setUpdating] = useState(false)

  if (!reservation) {
    return (
      <SafeAreaView style={{ backgroundColor: colors.secondary, padding: 15, flex: 1 }}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: colors.accent, fontSize: 18 }}>No reservation data.</Text>
        </View>
      </SafeAreaView>
    )
  }

  async function updateStatus(newStatus) {
    if (!reservation || !reservation.id) return
    setUpdating(true)
    try {
      const { data, error } = await supabase
        .from('reservations')
        .update({ status: newStatus })
        .eq('id', reservation.id)

      if (error) throw error

      Alert.alert('Status updated', `Reservation marked as ${newStatus}`)
      navigation.goBack()
    } catch (err) {
      console.log('Error updating status', err)
      Alert.alert('Update failed', err.message || 'Could not update status')
    } finally {
      setUpdating(false)
    }
  }

  return (
    <SafeAreaView style={{ backgroundColor: colors.secondary, padding: 15, flex: 1 }}>
      <ScrollView>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <TouchableOpacity style={{ margin: 15 }} onPress={() => navigation.goBack()}>
            <Image source={require('../appbackicon.png')} style={{ resizeMode: 'contain', width: 30, height: 30 }} />
          </TouchableOpacity>
          <Text style={{ color: colors.accent, fontSize: 26, fontWeight: 'bold', margin: 15 }}>Reservation (Admin)</Text>
        </View>

        <View style={{ borderWidth: 1, borderColor: colors.accent, backgroundColor: colors.backdrop, padding: 20, borderRadius: 15, margin: 15 }}>
          <Text style={{ color: colors.accent, fontSize: 18, marginBottom: 10 }}>{reservation.service_name}</Text>
          <Text style={{ color: 'gray', fontSize: 14, marginBottom: 8 }}>With: <Text style={{ color: colors.accent }}>{reservation.stylist_name}</Text></Text>
          <Text style={{ color: 'gray', fontSize: 14, marginBottom: 8 }}>Date: <Text style={{ color: colors.accent }}>{reservation.service_date}</Text></Text>
          <Text style={{ color: 'gray', fontSize: 14, marginBottom: 8 }}>Time: <Text style={{ color: colors.accent }}>{reservation.service_time}</Text></Text>
          <Text style={{ color: 'gray', fontSize: 14, marginBottom: 8 }}>Reservation #: <Text style={{ color: colors.accent }}>{reservation.reservation_no ?? '—'}</Text></Text>
          <Text style={{ color: 'gray', fontSize: 14, marginBottom: 8 }}>Status: <Text style={{ color: colors.accent }}>{reservation.status}</Text></Text>
          <Text style={{ color: 'gray', fontSize: 14, marginBottom: 8 }}>Payment: <Text style={{ color: colors.accent }}>{reservation.payment_method ?? '—'}</Text></Text>
          <Text style={{ color: 'gray', fontSize: 14, marginBottom: 8 }}>Total: <Text style={{ color: colors.accent }}>{reservation.total ? `KD ${reservation.total}` : '—'}</Text></Text>
        </View>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: 15 }}>
          <TouchableOpacity disabled={updating} onPress={() => updateStatus('Completed')} style={{ flex: 1, marginRight: 8, paddingVertical: 12, backgroundColor: '#2ecc71', borderRadius: 10 }}>
            <Text style={{ color: '#fff', textAlign: 'center' }}>{updating ? 'Updating...' : 'Mark Completed'}</Text>
          </TouchableOpacity>

          <TouchableOpacity disabled={updating} onPress={() => updateStatus('Canceled')} style={{ flex: 1, marginLeft: 8, paddingVertical: 12, backgroundColor: '#e74c3c', borderRadius: 10 }}>
            <Text style={{ color: '#fff', textAlign: 'center' }}>{updating ? 'Updating...' : 'Mark Canceled'}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  )
}
