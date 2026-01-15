import React, { useEffect } from 'react'
import { View, Text, Image } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { supabase } from './databaseConnection'
import { colors } from './Colors'

export default function SplashScreen({ navigation }) {
    useEffect(() => {
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (session) {
                checkUserData(session);
            } else {
                navigation.navigate("Login")
            }
        })

        supabase.auth.onAuthStateChange((_event, session) => {
            if (session) {
                checkUserData(session);
            } else {
                navigation.navigate("Login")
            }
        })
    }, [])

    const checkUserData = (session) => {
        supabase
            .from("users")
            .select("user_type")
            .eq("user_id", session.user.id)
            .single()
            .then(res => {
                if (res.data.user_type == "customer") {
                    navigation.navigate("Home");
                } else if (res.data.user_type == "admin") {
                    navigation.navigate("Dashboard");
                }
            })
            .catch(error => {
                navigation.navigate("Login")
            })
    }

    return (<SafeAreaView style={{ backgroundColor: colors.secondary, padding: 15, flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Image source={require('./logobgless.png')} style={{ width: 300, height: 300, resizeMode: 'contain', }} />
    </SafeAreaView>
    )
}