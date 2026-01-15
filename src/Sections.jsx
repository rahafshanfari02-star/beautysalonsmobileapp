import React, { useEffect, useState } from 'react'
import { View, Text, TouchableOpacity, Image, ScrollView, ActivityIndicator } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { colors } from './Colors'
import { supabase } from './databaseConnection'

export default function Sections({ route, navigation }) {
  const { section_id } = route.params || {}
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [section, setSection] = useState(null)

  useEffect(() => {
    if (!section_id) return

    // load section title (optional) and services
    const load = async () => {
      setLoading(true)
      try {
        const { data: servicesData, error: servicesError } = await supabase
          .from('services')
          .select('*')
          .eq('section_id', section_id)
          .order('id', { ascending: true })

        if (servicesError) throw servicesError

        setServices(servicesData || [])

        // try loading section title from sections table if exists
        const { data: sectionData } = await supabase
          .from('sections')
          .select('*')
          .eq('id', section_id)
          .single()

        if (sectionData) setSection(sectionData)
      } catch (err) {
        console.log('Error loading services', err)
      } finally {
        setLoading(false)
      }
    }

    load()
  }, [section_id])

  function renderServiceItem(item) {
    return (
      <TouchableOpacity key={String(item.id)} style={{ marginHorizontal: 15, marginBottom: 12, borderRadius: 12, backgroundColor: colors.secondary, padding: 14, borderWidth: 1, borderColor: colors.accent, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }} onPress={() => navigation.navigate('Checkout', { service: item })}>
        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
          {/* Placeholder icon circle */}
          <View style={{ width: 46, height: 46, borderRadius: 10, backgroundColor: colors.backdrop, alignItems: 'center', justifyContent: 'center', marginRight: 12 }}>
            <Image source={{ uri: "https://unjgonchaonqwwplbquy.supabase.co/storage/v1/object/public/images/" + section.thumbnail }}  style={{ width: 24, height: 24, resizeMode: 'contain', tintColor: colors.accent }} />
          </View>

          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.accent, fontSize: 18, fontWeight: '600' }}>{item.title}</Text>
            <Text style={{ color: '#8b7f73', fontSize: 13, marginTop: 4 }}>{item.description}</Text>
          </View>
        </View>

        <View style={{ marginLeft: 10, alignItems: 'flex-end' }}>
          <Text style={{ color: colors.accent, fontSize: 16, fontWeight: '600' }}>OMR {item.price ? Math.round(item.price) : '0'}</Text>
        </View>
      </TouchableOpacity>
    )
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.secondary }}>
      <View style={{ padding: 20 }}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginBottom: 10 }}>
            <Image source={require('./appbackicon.png')} style={{ resizeMode: 'contain', width: 30, height: 30 }} />
        </TouchableOpacity>

        <Text style={{ color: colors.accent, fontSize: 34, fontWeight: '700', marginBottom: 6 }}>{section && section.title}</Text>
        <Text style={{ color: '#8b7f73', fontSize: 16, marginBottom: 16 }}>{section && section.description}</Text>
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={colors.accent} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView contentContainerStyle={{ paddingVertical: 10 }}>
          {services.length === 0 && <Text style={{ color: colors.accent, textAlign: 'center', marginTop: 20 }}>No services found.</Text>}
          {services.map(renderServiceItem)}
        </ScrollView>
      )}
    </SafeAreaView>
  )
}
