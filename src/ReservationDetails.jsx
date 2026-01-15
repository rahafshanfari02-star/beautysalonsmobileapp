import React from 'react'
import { View, Text, TouchableOpacity, Image, ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { colors } from './Colors'

export default function ReservationDetails({ route, navigation }) {
  const { reservation } = route.params || {}

  if (!reservation) {
    return (
      <SafeAreaView style={{ backgroundColor: colors.secondary, padding: 15, flex: 1 }}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text style={{ color: colors.accent, fontSize: 18 }}>No reservation data.</Text>
        </View>
      </SafeAreaView>
    )
  }

  // Helper to format date similar to Home.jsx
  function formatDateWithOrdinal(reservation_date) {
    if (!reservation_date) return ''
    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const date = new Date(reservation_date)
    const day = date.getDate();
    const dayName = dayNames[date.getDay()];
    const monthName = monthNames[date.getMonth()];

    const ordinalSuffix = (day) => {
      if (day >= 11 && day <= 13) return 'th'
      switch (day % 10) {
        case 1: return 'st'
        case 2: return 'nd'
        case 3: return 'rd'
        default: return 'th'
      }
    }

    return `${dayName}, ${monthName} ${day}${ordinalSuffix(day)}`
  }

  return (
    <SafeAreaView style={{ backgroundColor: colors.secondary, padding: 15, flex: 1 }}>
      <ScrollView>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <TouchableOpacity style={{ margin: 15 }} onPress={() => navigation.goBack()}>
            <Image source={require('./appbackicon.png')} style={{ resizeMode: 'contain', width: 30, height: 30 }} />
          </TouchableOpacity>
          <Text style={{ color: colors.accent, fontSize: 26, fontWeight: 'bold', margin: 15 }}>Reservation Details</Text>
        </View>

        <View style={{ borderWidth: 1, borderColor: colors.accent, backgroundColor: colors.backdrop, padding: 20, borderRadius: 15, margin: 15 }}>
          <Text style={{ color: colors.accent, fontSize: 18, marginBottom: 10 }}>{reservation.service_name}</Text>
          <Text style={{ color: 'gray', fontSize: 14, marginBottom: 8 }}>With: <Text style={{ color: colors.accent }}>{reservation.stylist_name}</Text></Text>
          <Text style={{ color: 'gray', fontSize: 14, marginBottom: 8 }}>Date: <Text style={{ color: colors.accent }}>{formatDateWithOrdinal(reservation.service_date)}</Text></Text>
          <Text style={{ color: 'gray', fontSize: 14, marginBottom: 8 }}>Time: <Text style={{ color: colors.accent }}>{reservation.service_time}</Text></Text>
          <Text style={{ color: 'gray', fontSize: 14, marginBottom: 8 }}>Reservation #: <Text style={{ color: colors.accent }}>{reservation.reservation_no ?? '—'}</Text></Text>
          <Text style={{ color: 'gray', fontSize: 14, marginBottom: 8 }}>Status: <Text style={{ color: colors.accent }}>{reservation.status}</Text></Text>
          <Text style={{ color: 'gray', fontSize: 14, marginBottom: 8 }}>Payment: <Text style={{ color: colors.accent }}>{reservation.payment_method ?? '—'}</Text></Text>
          <Text style={{ color: 'gray', fontSize: 14, marginBottom: 8 }}>Total: <Text style={{ color: colors.accent }}>{reservation.total ? `KD ${reservation.total}` : '—'}</Text></Text>
          <Text style={{ color: 'gray', fontSize: 12, marginTop: 10 }}>Booked on: <Text style={{ color: colors.accent }}>{reservation.created_at ? new Date(reservation.created_at).toLocaleString() : '—'}</Text></Text>
        </View>

        <TouchableOpacity style={{ backgroundColor: colors.accent, paddingVertical: 12, borderRadius: 12, margin: 15 }} onPress={() => navigation.navigate('Home')}>
          <Text style={{ color: colors.secondary, textAlign: 'center', fontSize: 16 }}>Back to Home</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}
