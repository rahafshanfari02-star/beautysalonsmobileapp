import React, { useEffect, useState } from 'react'
import { View, Text, TouchableOpacity, Image, Alert, Switch, ActivityIndicator, ScrollView } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { colors } from '../Colors'
import { supabase } from '../databaseConnection'

export default function ManageEmployees({ navigation }) {
    const [loading, setLoading] = useState(true)
    const [employees, setEmployees] = useState([])

    useEffect(() => {
        load()
        const unsub = navigation.addListener('focus', () => load())
        return unsub
    }, [navigation])

    async function load() {
        setLoading(true)
        try {
            const { data, error } = await supabase
                .from('staff')
                .select('*') // Fetch section title
                .order('created_at', { ascending: false })
            if (error) throw error
            setEmployees(data || [])
        } catch (err) {
            console.log('Error loading employees', err)
            Alert.alert('Error', err.message || 'Could not load employees')
        } finally {
            setLoading(false)
        }
    }

    async function remove(item) {
        Alert.alert('Delete Employee', 'Are you sure you want to delete this employee?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete', style: 'destructive', onPress: async () => {
                    try {
                        // Delete from stylists table first
                        const { error: stylistError } = await supabase.from('stylists').delete().eq('user_id', item.id)
                        if (stylistError) throw stylistError

                        // Then delete from staff table
                        const { error: staffError } = await supabase.from('staff').delete().eq('id', item.id)
                        if (staffError) throw staffError

                        load()
                    } catch (err) {
                        console.log('Error deleting employee', err)
                        Alert.alert('Error', err.message || 'Could not delete employee')
                    }
                }
            }
        ])
    }

    async function toggleEmployeeStatus(item) {
        try {
            const newStatus = item.status === 'available' ? 'unavailable' : 'available'
            const { error } = await supabase.from('staff').update({ status: newStatus }).eq('id', item.id)
            if (error) throw error
            load()
        } catch (err) {
            console.log('Error updating employee status', err)
            Alert.alert('Error', err.message || 'Could not update employee status')
        }
    }

    function renderItem(item) {
        return (
            <View key={String(item.id)} style={{ marginHorizontal: 15, marginBottom: 12, borderRadius: 12, backgroundColor: colors.secondary, padding: 14, borderWidth: 1, borderColor: colors.accent }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <View>
                        <Text style={{ color: colors.accent, fontSize: 16, fontWeight: '600' }}>{item.name}</Text>
                    </View>

                    <View style={{ alignItems: 'flex-end', flexDirection: 'row' }}>
                        <Switch
                            value={item.status === 'available'}
                            onValueChange={() => toggleEmployeeStatus(item)}
                            thumbColor={item.status === 'available' ? colors.accent : colors.backdrop}
                            trackColor={{ false: colors.backdrop, true: colors.primary }}
                        />
                        <TouchableOpacity onPress={() => navigation.navigate('NewEmployee', { employee: item })} style={{ paddingVertical: 6, paddingHorizontal: 10, backgroundColor: colors.primary, borderRadius: 8, marginLeft: 10 }}>
                            <Text style={{ color: '#fff' }}>Edit</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => remove(item)} style={{ paddingVertical: 6, paddingHorizontal: 10, backgroundColor: '#e74c3c', borderRadius: 8, marginLeft: 10 }}>
                            <Text style={{ color: '#fff' }}>Delete</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        )
    }

    return (<SafeAreaView style={{ flex: 1, backgroundColor: colors.secondary }}>
        <View style={{ padding: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginBottom: 10 }}>
                <Image source={require('../appbackicon.png')} style={{ resizeMode: 'contain', width: 30, height: 30 }} />
            </TouchableOpacity>

            <TouchableOpacity onPress={() => navigation.navigate('NewEmployee')} style={{ margin: 15 }}>
                <Text style={{ color: colors.accent }}>Add</Text>
            </TouchableOpacity>
        </View>
        {loading ? (
            <ActivityIndicator size="large" color={colors.accent} style={{ marginTop: 40 }} />
        ) : (
            <ScrollView contentContainerStyle={{ paddingVertical: 10 }}>
                {employees.length === 0 && <Text style={{ color: colors.accent, textAlign: 'center', marginTop: 20 }}>No employees found.</Text>}
                {employees.map(renderItem)}
            </ScrollView>
        )}
    </SafeAreaView>)
}