import React, { useEffect, useState } from 'react'
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator, TextInput, FlatList, Image, ToastAndroid } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import DateTimePicker from '@react-native-community/datetimepicker'
import { colors } from './Colors'
import { supabase } from './databaseConnection'

export default function Checkout({ route, navigation }) {
  const { service, section } = route.params || {}
  const [staffList, setStaffList] = useState([])
  const [selectedStaff, setSelectedStaff] = useState(null)
  const [loading, setLoading] = useState(true)
  const [date, setDate] = useState(new Date())
  const [showPicker, setShowPicker] = useState(false)
  const [time, setTime] = useState('10:00')
  const [paymentMethod, setPaymentMethod] = useState('Card')
  const [submitting, setSubmitting] = useState(false)
  const [user, setUser] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        checkUserData(session);
      }
    })

    supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        checkUserData(session);
      }
    })
  }, []);

  const checkUserData = (session) => {
    supabase
      .from("users")
      .select("*")
      .eq("user_id", session.user.id)
      .single()
      .then(res => {
        setUser(res.data)
      })
      .catch(error => {
        //
      })
  }

  useEffect(() => {
    // fetch staff that are in staff table and also appear in stylists with this section
    const loadStaff = async () => {
      setLoading(true)
      try {
        // first get stylists entries for this section
        const { data: stylistsData, error: stylistsError } = await supabase
          .from('stylists')
          .select('user_id')
          .eq('section_id', service.section_id)

        if (stylistsError) throw stylistsError

        const userIds = (stylistsData || []).map(s => s.user_id).filter(Boolean)

        if (userIds.length === 0) {
          setStaffList([])
          setLoading(false)
          return
        }

        // now fetch staff rows where user_id is in that list
        const { data: staffData, error: staffError } = await supabase
          .from('staff')
          .select('*')
          .eq("status", "available")
          .in('id', userIds)

        if (staffError) throw staffError

        setStaffList(staffData || [])
      } catch (err) {
        console.log('Error loading staff', err)
      } finally {
        setLoading(false)
      }
    }

    if (service) loadStaff()
  }, [service])

  const onConfirm = async () => {
    // basic validation: require selectedStaff
    if (!selectedStaff) {
      alert('Please select a staff')
      return
    }

    setSubmitting(true)
    try {
      // check availability: ensure the selected staff doesn't have a booked reservation at same date & time
      const serviceDate = date.toISOString().split('T')[0]
      const { data: existing, error: existingError } = await supabase
        .from('reservations')
        .select('*')
        .eq('stylist_id', String(selectedStaff.id))
        .eq('service_date', serviceDate)
        .eq('service_time', time)
        .neq('status', 'Canceled')

      if (existingError) throw existingError

      if (existing && existing.length > 0) {
        alert('Selected staff is already booked for this date and time. Please choose another time or staff.')
        setSubmitting(false)
        return
      }

      const reservation_no = Date.now()
      const total = service.price || 0

      const { data, error } = await supabase
        .from('reservations')
        .insert([{ total, user_id: user.user_id, reservation_no, payment_method: paymentMethod, status: 'Booked', stylist_name: selectedStaff.name, stylist_id: String(selectedStaff.id), user_name: user.name, service_name: service.title, service_date: date.toISOString().split('T')[0], service_time: time }])

      if (error) throw error

      ToastAndroid.show("Booking completed successfuly.", ToastAndroid.SHORT);
      // navigate to Reservation Details or Home
      navigation.replace('Home')
    } catch (err) {
      console.log('Error creating reservation', err)
      alert('Failed to create reservation')
    } finally {
      setSubmitting(false)
    }
  }

  if (!service) return null

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.secondary }}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>    
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginBottom: 10 }}>
            <Image source={require('./appbackicon.png')} style={{ resizeMode: 'contain', width: 30, height: 30 }} />
        </TouchableOpacity>

        <Text style={{ color: colors.accent, fontSize: 28, fontWeight: '700', marginBottom: 6 }}>Checkout</Text>

        <View style={{ marginTop: 12, borderRadius: 12, backgroundColor: colors.secondary, padding: 14, borderWidth: 1, borderColor: colors.accent }}>
          <Text style={{ color: colors.accent, fontSize: 18, fontWeight: '600' }}>{service.title}</Text>
          <Text style={{ color: '#8b7f73', marginTop: 6 }}>Stylist: {selectedStaff ? selectedStaff.name : 'Select a staff'}</Text>
        </View>

        <Text style={{ color: colors.accent, fontSize: 18, marginTop: 18, marginBottom: 8 }}>Select Staff</Text>

        {loading ? (
          <ActivityIndicator size="large" color={colors.accent} />
        ) : (
          <View>
            {staffList.length === 0 && <Text style={{ color: colors.accent }}>No staff available for this service.</Text>}
            {staffList.map(s => (
              <TouchableOpacity key={String(s.id)} onPress={() => setSelectedStaff(s)} style={{ padding: 12, marginBottom: 8, borderRadius: 10, backgroundColor: selectedStaff && selectedStaff.id === s.id ? colors.accent : colors.secondary, borderWidth: 1, borderColor: colors.accent }}>
                <Text style={{ color: selectedStaff && selectedStaff.id === s.id ? colors.secondary : colors.accent, fontSize: 16 }}>{s.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <Text style={{ color: colors.accent, fontSize: 18, marginTop: 18 }}>Select Date & Time</Text>
        <TouchableOpacity onPress={() => setShowPicker(true)} style={{ padding: 12, marginTop: 8, borderRadius: 10, backgroundColor: colors.secondary, borderWidth: 1, borderColor: colors.accent }}>
          <Text style={{ color: colors.accent }}>{date.toDateString()} at {time}</Text>
        </TouchableOpacity>

        {showPicker && (
          <DateTimePicker value={date} mode="date" display="default" onChange={(e, d) => { if (d) setDate(d); setShowPicker(false) }} />
        )}

        <Text style={{ color: colors.accent, fontSize: 18, marginTop: 18 }}>Payment Method</Text>
        <View style={{ flexDirection: 'row', marginTop: 8 }}>
          <TouchableOpacity onPress={() => setPaymentMethod('Card')} style={{ flex: 1, padding: 12, borderRadius: 10, backgroundColor: paymentMethod === 'Card' ? colors.accent : colors.secondary, borderWidth: 1, borderColor: colors.accent, marginRight: 8, alignItems: 'center' }}>
            <Text style={{ color: paymentMethod === 'Card' ? colors.secondary : colors.accent }}>Card</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setPaymentMethod('Cash')} style={{ flex: 1, padding: 12, borderRadius: 10, backgroundColor: paymentMethod === 'Cash' ? colors.accent : colors.secondary, borderWidth: 1, borderColor: colors.accent, marginLeft: 8, alignItems: 'center' }}>
            <Text style={{ color: paymentMethod === 'Cash' ? colors.secondary : colors.accent }}>Cash</Text>
          </TouchableOpacity>
        </View>

        <View style={{ marginTop: 24, borderRadius: 12, padding: 16, backgroundColor: colors.backdrop, borderWidth: 1, borderColor: colors.accent }}>
          <Text style={{ color: '#8b7f73' }}>Payment Summary</Text>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 }}>
            <Text style={{ color: colors.accent }}>{service.title}</Text>
            <Text style={{ color: colors.accent }}>OMR {service.price ? Math.round(service.price) : '0'}</Text>
          </View>
        </View>

        <TouchableOpacity onPress={onConfirm} disabled={submitting} style={{ marginTop: 24, backgroundColor: colors.accent, paddingVertical: 14, borderRadius: 12, alignItems: 'center' }}>
          <Text style={{ color: colors.secondary, fontSize: 16 }}>{submitting ? 'Booking...' : 'Confirm & Book'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  )
}
