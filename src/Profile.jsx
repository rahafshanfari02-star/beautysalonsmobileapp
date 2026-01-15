import React, { useEffect, useState } from 'react'
import { View, Text, TouchableOpacity, TextInput, ActivityIndicator, ScrollView, Image } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { colors } from './Colors'
import { supabase } from './databaseConnection'

export default function Profile({ navigation }) {
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [userRow, setUserRow] = useState({ name: '', mobile: '', email: '', user_type: '' })

    useEffect(() => {
        const load = async () => {
            setLoading(true)
            try {
                const authUser = await supabase.auth.getSession()
                if (!authUser) {
                    setLoading(false)
                    return
                }

                const { data, error } = await supabase
                    .from('users')
                    .select('*')
                    .eq('user_id', authUser.data.session.user.id)
                    .single()

                if (error && error.code !== 'PGRST116') { // ignore no rows code from PostgREST if present
                    throw error
                }

                if (data) {
                    setUserRow({ name: data.name || '', mobile: data.mobile || '', })
                } else {
                    // prefill email from auth
                    setUserRow({ ...userRow, email: authUser.email || '' })
                }
            } catch (err) {
                console.log('Error loading user row', err)
            } finally {
                setLoading(false)
            }
        }

        load()
    }, [])

    const onSave = async () => {
        const authUser = supabase.auth.user()
        if (!authUser) {
            alert('You must be logged in')
            return
        }

        setSaving(true)
        try {
            // upsert into users table by user_id
            const payload = { name: userRow.name, mobile: userRow.mobile, user_id: authUser.id, }
            const { data, error } = await supabase
                .from('users')
                .upsert(payload, { onConflict: 'user_id' })

            if (error) throw error

            alert('Profile saved')
            navigation.goBack()
        } catch (err) {
            console.log('Error saving user', err)
            alert('Failed to save profile')
        } finally {
            setSaving(false)
        }
    }

    if (loading) return <SafeAreaView style={{ flex: 1, backgroundColor: colors.secondary, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator color={colors.accent} /></SafeAreaView>

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.secondary }}>
                <View style={{ padding: 15, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={{ margin: 15 }}>
                        <Image source={require('./appbackicon.png')} style={{ resizeMode: 'contain', width: 30, height: 30 }} />
                    </TouchableOpacity>
                    <Text style={{ color: colors.accent, fontSize: 28, fontWeight: '700' }}>My Profile</Text>
                </View>

            <ScrollView contentContainerStyle={{ padding: 15 }}>
                <Text style={{ color: '#8b7f73', marginTop: 12 }}>Name</Text>
                <TextInput value={userRow.name} onChangeText={t => setUserRow({ ...userRow, name: t })} style={{ padding: 12, marginTop: 8, borderRadius: 10, backgroundColor: colors.secondary, borderWidth: 1, borderColor: colors.accent }} />

                <Text style={{ color: '#8b7f73', marginTop: 12 }}>Mobile</Text>
                <TextInput value={userRow.mobile} onChangeText={t => setUserRow({ ...userRow, mobile: t })} style={{ padding: 12, marginTop: 8, borderRadius: 10, backgroundColor: colors.secondary, borderWidth: 1, borderColor: colors.accent }} />

                <TouchableOpacity onPress={onSave} disabled={saving} style={{ marginTop: 24, backgroundColor: colors.accent, paddingVertical: 14, borderRadius: 12, alignItems: 'center' }}>
                    <Text style={{ color: colors.secondary }}>{saving ? 'Saving...' : 'Save'}</Text>
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    )
}
