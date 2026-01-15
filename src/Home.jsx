import { View, Text, TouchableOpacity, Image, Modal, ScrollView, Pressable, ActivityIndicator, TextInput } from 'react-native'
import React, { useEffect, useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { colors } from './Colors'
import { supabase } from './databaseConnection';

export default function Home({ navigation }) {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [reservations, setReservations] = useState(null);
  const [recomandedations, setRecomandedations] = useState(null);
  const [services, setServices] = useState(null);
  const [sections, setSections] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [featured, setFeatured] = useState([]);
  const [sectionsMap, setSectionsMap] = useState({});
  const [menuVisible, setMenuVisible] = useState(false);

  
  async function callGemini() {
    const GEMINI_API_KEY = "AIzaSyBuMckNBskIgiLWcfczpvn95Eo8RYMQEsU"
    const prompet = `You are given:
1) The user's current reservations
2) A full list of available services

Your task:
- Analyze the user's reservations
- Recommend the most relevant services based on similarity, complementarity, or logical add-ons
- Return ONLY a JSON array
- Do NOT include explanations, comments, or extra text

Rules:
- Output must be valid JSON
- Each item must include exactly these fields:
  id, title, thumbnail, price
- Do not add extra fields
- Do not repeat services already reserved
- If no services are relevant, return an empty array []

User Reservations:
${JSON.stringify(reservations)}

Available Services:
${JSON.stringify(services)}}

Output format:
[
  {
    "id": "",
    "title": "",
    "thumbnail": "",
    "price": 0,
    section_id: "
  }
]`
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": GEMINI_API_KEY
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompet }
              ]
            }
          ]
        }),
      }
    );

    const data = await response.json();
    
    try {
      const json = JSON.parse(data.candidates[0].content.parts[0].text)
      setRecomandedations(json);
    } catch (error) {
      console.log(error);
    }

  }

  useEffect(() => {
    loadSections();
    loadFeaturedServices();
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        checkUserData(session);
      } else {
        setLoading(false)
      }
    })

    supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        checkUserData(session);
      } else {
        setLoading(false)
      }
    })
  }, []);

  useEffect(() => {
    if (user) {
      supabase
        .from("reservations")
        .select("*")
        .eq("status", "Booked")
        .eq("user_id", user.user_id)
        .gte("service_date", new Date().toDateString("en-GB"))
        //.order("service_date", {ascending: false})
        .single()
        .then(res => {
          setLoading(false)
          setReservations(res.data)
        })
        .catch(error => {
          setLoading(false)
        })
    }
  }, [user])

  useEffect(() => {
    if (services && reservations) {
      callGemini()
    }
  }, [services, reservations])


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


  const loadSections = (session) => {
    supabase
      .from("sections")
      .select("*")
      .then(res => {
        setSections(res.data)
        const map = {};
        (res.data || []).forEach(s => { map[s.id] = s.title });
        setSectionsMap(map);
      })
      .catch(error => {
        //
      })
  }

  const loadFeaturedServices = async () => {
    try {
      const { data } = await supabase.from('services').select('*').order('created_at', { ascending: false })
      if (data) {
        setFeatured(data.slice(0, 8) || [])
      }
      setServices(data || [])
    } catch (err) {
      // ignore
    }
  }

  function formatDateWithOrdinal(reservation_date) {
    const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const date = new Date(reservation_date)
    const day = date.getDate();
    const dayName = dayNames[date.getDay()];
    const monthName = monthNames[date.getMonth()];

    const ordinalSuffix = (day) => {
      if (day >= 11 && day <= 13) {
        return 'th';
      }
      switch (day % 10) {
        case 1: return 'st';
        case 2: return 'nd';
        case 3: return 'rd';
        default: return 'th';
      }
    };

    return `${dayName}, ${monthName} ${day}${ordinalSuffix(day)}`;
  }

  return (
    <SafeAreaView style={{ backgroundColor: colors.secondary, padding: 15, flex: 1 }}>
      <ScrollView>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <View>
            <Text style={{ color: colors.accent, fontSize: 20 }}>Hello,</Text>
            <Text style={{ color: colors.accent, fontSize: 26, fontWeight: '700' }}>{user ? user.name : 'Guest'}</Text>
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TouchableOpacity onPress={() => setMenuVisible(true)}>
              <Image source={require('./menuicon.png')} style={{ resizeMode: 'contain', width: 30, height: 30 }} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={{ marginVertical: 8 }}>
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search services, stylists, offers..."
            placeholderTextColor="#aaa"
            style={{ backgroundColor: colors.backdrop, padding: 12, borderRadius: 12, color: colors.accent }}
            onSubmitEditing={() => navigation.navigate('Sections', { query: searchQuery })}
          />
        </View>

        <Image source={require('./mainpicture.png')} style={{ width: '100%', height: 180, borderRadius: 16, resizeMode: 'cover', marginVertical: 8 }} />

        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginVertical: 10 }}>
          <TouchableOpacity onPress={() => navigation.navigate('Reservations')} style={{ flex: 1, marginRight: 8, backgroundColor: colors.backdrop, padding: 12, borderRadius: 12, alignItems: 'center' }}>
            <Text style={{ color: colors.accent, fontWeight: '700' }}>My Bookings</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('Sections')} style={{ flex: 1, marginLeft: 8, backgroundColor: colors.backdrop, padding: 12, borderRadius: 12, alignItems: 'center' }}>
            <Text style={{ color: colors.accent, fontWeight: '700' }}>Browse</Text>
          </TouchableOpacity>
        </View>

        <Text style={{ color: colors.accent, fontSize: 20, marginVertical: 8 }}>Categories</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 12 }}>
          {(sections || []).map(section => (
            <TouchableOpacity key={section.id} onPress={() => navigation.navigate('Sections', { section_id: section.id })} style={{ width: 110, marginRight: 10, backgroundColor: colors.backdrop, borderRadius: 12, padding: 10, alignItems: 'center' }}>
              <Image source={section.thumbnail ? { uri: "https://unjgonchaonqwwplbquy.supabase.co/storage/v1/object/public/images/" + section.thumbnail } : require('./mainpicture.png')} style={{ width: 56, height: 56, borderRadius: 8, marginBottom: 8 }} />
              <Text style={{ color: colors.accent, textAlign: 'center' }}>{section.title}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12, marginBottom: 24 }}>
          {(featured || []).map(item => (
            <TouchableOpacity key={String(item.id)} onPress={() => navigation.navigate('Checkout', { service: item })} style={{ width: 220, marginRight: 12, backgroundColor: colors.secondary, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: colors.accent }}>
              <Image source={item.thumbnail ? { uri: "https://unjgonchaonqwwplbquy.supabase.co/storage/v1/object/public/images/" + item.thumbnail } : require('./mainpicture.png')} style={{ width: '100%', height: 110, borderRadius: 8, marginBottom: 8 }} />
              <Text style={{ color: colors.accent, fontSize: 16, fontWeight: '700' }}>{item.title}</Text>
              <Text style={{ color: '#8b7f73', marginTop: 6 }}>OMR {item.price ?? '0'}</Text>
              <Text style={{ color: '#8b7f73', marginTop: 6 }}>{sectionsMap[item.section_id] ?? ''}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <Modal
          visible={menuVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setMenuVisible(false)}
        >
          <Pressable
            style={{ flex: 1, justifyContent: 'flex-start' }}
            onPress={() => setMenuVisible(false)}
          >
            <View style={{ position: 'absolute', right: 15, top: 70, width: 200, borderRadius: 12, paddingVertical: 10, backgroundColor: colors.backdrop, borderWidth: 1, borderColor: colors.accent, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.25, shadowRadius: 4, elevation: 5 }}>
              <TouchableOpacity style={{ paddingVertical: 10, paddingHorizontal: 15 }} onPress={() => { setMenuVisible(false); navigation.navigate('Profile') }}>
                <Text style={{ color: colors.accent, fontSize: 16 }}>Profile</Text>
              </TouchableOpacity>

              <View style={{ height: 1, backgroundColor: '#333', marginHorizontal: 10, opacity: 0.12 }} />

              <TouchableOpacity style={{ paddingVertical: 10, paddingHorizontal: 15 }} onPress={() => { setMenuVisible(false); navigation.navigate('Reservations') }}>
                <Text style={{ color: colors.accent, fontSize: 16 }}>My Reservations</Text>
              </TouchableOpacity>

              <View style={{ height: 1, backgroundColor: '#333', marginHorizontal: 10, opacity: 0.12 }} />

              <TouchableOpacity style={{ paddingVertical: 10, paddingHorizontal: 15 }} onPress={() => { setMenuVisible(false); navigation.navigate('SendFeedback', { user_id: user && user.user_id }) }}>
                <Text style={{ color: colors.accent, fontSize: 16 }}>Send your feedback</Text>
              </TouchableOpacity>

              <View style={{ height: 1, backgroundColor: '#333', marginHorizontal: 10, opacity: 0.12 }} />

              <View style={{ height: 1, backgroundColor: '#333', marginHorizontal: 10, opacity: 0.12 }} />
              <TouchableOpacity style={{ paddingVertical: 10, paddingHorizontal: 15 }} onPress={async () => {
                setMenuVisible(false);
                await supabase.auth.signOut();
                navigation.replace('Login');
              }}>
                <Text style={{ color: colors.accent, fontSize: 16 }}>Logout</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Modal>

        {reservations && <View style={{ borderWidth: 1, borderColor: colors.accent, backgroundColor: colors.backdrop, padding: 15, borderRadius: 15, margin: 15 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <Text style={{ color: colors.accent, fontSize: 18, marginBottom: 15 }}>{reservations.service_name} with {reservations.stylist_name}</Text>
            <Image source={require("./calendaricon.png")} style={{ resizeMode: 'contain', width: 35, height: 35 }} />
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
            <Text style={{ color: 'gray', fontSize: 13 }}>{formatDateWithOrdinal(reservations.service_date)} at {reservations.service_time}</Text>
            <TouchableOpacity style={{ backgroundColor: colors.accent, paddingVertical: 4, borderRadius: 15, paddingHorizontal: 10 }} onPress={() => navigation.navigate("Reservation Details", { reservation: reservations })}>
              <Text style={{ color: colors.secondary, textAlign: 'center', fontSize: 16 }}>View Details</Text>
            </TouchableOpacity>
          </View>
        </View>}

        {!loading && !reservations && <Text style={{ color: colors.accent, fontSize: 17, margin: 15 }}>No Reservations soon, Book Now!</Text>}

        <Text style={{ color: colors.accent, fontSize: 26, margin: 15 }}>Recomanded Services</Text>
        {!loading && !recomandedations && <Text style={{ color: colors.accent, fontSize: 17, margin: 15 }}>No recomendations yet, use the app so we can give the best offers.</Text>}

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12, marginBottom: 24 }}>
          {(recomandedations || []).map(item => (
            <TouchableOpacity key={String(item.id)} onPress={() => navigation.navigate('Checkout', { service: item })} style={{ width: 220, marginRight: 12, backgroundColor: colors.secondary, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: colors.accent }}>
              <Image source={item.thumbnail ? { uri: "https://unjgonchaonqwwplbquy.supabase.co/storage/v1/object/public/images/" + item.thumbnail } : require('./mainpicture.png')} style={{ width: '100%', height: 110, borderRadius: 8, marginBottom: 8 }} />
              <Text style={{ color: colors.accent, fontSize: 16, fontWeight: '700' }}>{item.title}</Text>
              <Text style={{ color: '#8b7f73', marginTop: 6 }}>OMR {item.price ?? '0'}</Text>
              <Text style={{ color: '#8b7f73', marginTop: 6 }}>{sectionsMap[item.section_id] ?? ''}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

      </ScrollView>
      {loading && <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: 'rgba(255,255,255,0.6)', alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>}
    </SafeAreaView>
  )
}