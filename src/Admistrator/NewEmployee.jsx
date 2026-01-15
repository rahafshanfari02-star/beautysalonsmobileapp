import React, { useEffect, useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { colors } from '../Colors'
import { supabase } from '../databaseConnection'

export default function NewEmployee({ route, navigation }) {
    const editing = !!(route.params && route.params.employee)
    const initial = route.params && route.params.employee ? { ...route.params.employee, section_ids: route.params.employee.stylists ? route.params.employee.stylists.map(s => s.section_id) : [] } : { id: null, name: '', status: 'available', section_ids: [] }
    const [form, setForm] = useState(initial)
    const [saving, setSaving] = useState(false)
    const [loadingSections, setLoadingSections] = useState(true)
    const [sections, setSections] = useState([])
    const [showStatusPicker, setShowStatusPicker] = useState(false)
    const [showSectionPicker, setShowSectionPicker] = useState(false)

    useEffect(() => {
        loadSections()
    }, [])

    async function loadSections() {
        setLoadingSections(true)
        try {
            const { data, error } = await supabase.from('sections').select('*').order('title', { ascending: true })
            if (error) throw error
            setSections(data || [])
            if (data && data.length > 0 && form.section_ids.length === 0 && !editing) {
                // If no sections are pre-selected and not editing, select the first one by default
                setForm(prev => ({ ...prev, section_ids: [data[0].id] }))
            }
        } catch (err) {
            console.log('Error loading sections', err)
            Alert.alert('Error', err.message || 'Could not load sections')
        } finally {
            setLoadingSections(false)
        }
    }

    function toggleSectionSelection(sectionId) {
        setForm(prev => {
            const newSectionIds = prev.section_ids.includes(sectionId)
                ? prev.section_ids.filter(id => id !== sectionId)
                : [...prev.section_ids, sectionId]
            return { ...prev, section_ids: newSectionIds }
        })
    }

    async function save() {
        if (!form.name || !form.status || form.section_ids.length === 0) {
            Alert.alert('Validation', 'All fields are required')
            return
        }
        setSaving(true)
        try {
            let employeeId = form.id
            if (editing && form.id) {
                const { error } = await supabase.from('staff').update({ name: form.name, status: form.status }).eq('id', form.id)
                if (error) throw error
            } else {
                const { data, error } = await supabase.from('staff').insert([{ name: form.name, status: form.status }]).select()
                if (error) throw error
                employeeId = data[0].id
            }

            // Delete existing stylist entries for this employee
            const { error: deleteError } = await supabase.from('stylists').delete().eq('user_id', employeeId)
            if (deleteError) throw deleteError

            // Insert new stylist entries for selected sections
            const newStylistEntries = form.section_ids.map(section_id => ({
                user_id: employeeId,
                section_id: section_id,
            }))
            const { error: insertError } = await supabase.from('stylists').insert(newStylistEntries)
            if (insertError) throw insertError

            Alert.alert('Saved', 'Employee saved successfully')
            navigation.goBack()
        } catch (err) {
            console.log('Error saving employee', err)
            Alert.alert('Error', err.message || 'Could not save employee')
        } finally {
            setSaving(false)
        }
    }

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.secondary }}>
            <ScrollView contentContainerStyle={{ padding: 20 }}>
                <Text style={{ color: colors.accent, fontSize: 22, fontWeight: '700', marginBottom: 12 }}>{editing ? 'Edit Employee' : 'New Employee'}</Text>

                <Text style={{ color: '#8b7f73', marginBottom: 6 }}>Name</Text>
                <TextInput value={form.name} onChangeText={t => setForm(prev => ({ ...prev, name: t }))} style={{ backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 10 }} />

                <Text style={{ color: '#8b7f73', marginBottom: 6 }}>Status</Text>
                <TouchableOpacity
                    onPress={() => setShowStatusPicker(!showStatusPicker)}
                    style={{ backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
                >
                    <Text>{form.status === 'available' ? 'Available' : 'Unavailable'}</Text>
                    <Text>▼</Text>
                </TouchableOpacity>
                {showStatusPicker && (
                    <View style={{ backgroundColor: '#fff', borderRadius: 8, marginBottom: 10, borderWidth: 1, borderColor: colors.backdrop }}>
                        <TouchableOpacity onPress={() => { setForm(prev => ({ ...prev, status: 'available' })); setShowStatusPicker(false); }} style={{ padding: 12 }}>
                            <Text>Available</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => { setForm(prev => ({ ...prev, status: 'unavailable' })); setShowStatusPicker(false); }} style={{ padding: 12, borderTopWidth: 1, borderColor: colors.backdrop }}>
                            <Text>Unavailable</Text>
                        </TouchableOpacity>
                    </View>
                )}

                <Text style={{ color: '#8b7f73', marginBottom: 6 }}>Sections</Text>
                {loadingSections ? (
                    <ActivityIndicator size="small" color={colors.accent} />
                ) : (
                    <>
                        <TouchableOpacity
                            onPress={() => setShowSectionPicker(!showSectionPicker)}
                            style={{ backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
                        >
                            <Text>{form.section_ids.length > 0 ? sections.filter(s => form.section_ids.includes(s.id)).map(s => s.title).join(', ') : 'Select Sections'}</Text>
                            <Text>▼</Text>
                        </TouchableOpacity>
                        {showSectionPicker && (
                            <View style={{ backgroundColor: '#fff', borderRadius: 8, marginBottom: 10, borderWidth: 1, borderColor: colors.backdrop }}>
                                {sections.map(section => (
                                    <TouchableOpacity
                                        key={section.id}
                                        onPress={() => toggleSectionSelection(section.id)}
                                        style={{ padding: 12, borderTopWidth: sections.indexOf(section) === 0 ? 0 : 1, borderColor: colors.backdrop, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}
                                    >
                                        <Text>{section.title}</Text>
                                        {form.section_ids.includes(section.id) && <Text style={{ color: colors.accent }}>✓</Text>}
                                    </TouchableOpacity>
                                ))}
                            </View>
                        )}
                    </>
                )}

                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={{ flex: 1, marginRight: 8, paddingVertical: 12, backgroundColor: '#bdc3c7', borderRadius: 8 }}>
                        <Text style={{ textAlign: 'center' }}>Cancel</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={save} disabled={saving} style={{ flex: 1, marginLeft: 8, paddingVertical: 12, backgroundColor: colors.accent, borderRadius: 8 }}>
                        <Text style={{ textAlign: 'center', color: '#fff' }}>{saving ? 'Saving...' : 'Save'}</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    )
}