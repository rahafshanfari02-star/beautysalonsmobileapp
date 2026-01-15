import React, { useEffect, useState } from 'react'
import { View, Text, TextInput, TouchableOpacity, ScrollView, ActivityIndicator, Alert, Image, ToastAndroid } from 'react-native'
import { launchImageLibrary } from 'react-native-image-picker'
import { SafeAreaView } from 'react-native-safe-area-context'
import { colors } from '../Colors'
import { supabase } from '../databaseConnection'

export default function NewSection({ route, navigation }) {
    const editing = !!(route.params && route.params.section)
    const initial = route.params && route.params.section ? route.params.section : { id: null, title: '', thumbnail: null, description: '' }
    const [form, setForm] = useState(initial)
    const [saving, setSaving] = useState(false)
    const [image, setImage] = useState(null)

    async function save() {
        if (!form.title) {
            ToastAndroid.show("Title is required", ToastAndroid.SHORT)
            return
        }
        setSaving(true)
        try {
            if (editing && form.id) {
                const { error } = await supabase.from('sections').update({ title: form.title, thumbnail: form.thumbnail, description: form.description }).eq('id', form.id)
                if (error) throw error
            } else {
                const { error } = await supabase.from('sections').insert([{ title: form.title, thumbnail: form.thumbnail, description: form.description }])
                if (error) throw error
            }

            ToastAndroid.show("Section saved successfully", ToastAndroid.SHORT)
            navigation.goBack()
        } catch (err) {
            console.log('Error saving section', err)        
            ToastAndroid.show("Could not save section", ToastAndroid.SHORT)
            
        } finally {
            setSaving(false)
        }
    }

    useEffect(() => {
        if (image && image.fileName) {
            setForm(prev => ({ ...prev, thumbnail: image.fileName }))
        }
    }, [image])

    const handleUpload = async () => {
        launchImageLibrary({ mediaType: 'photo' }, async response => {
            if (response.didCancel) return
            if (response.errorCode) return ToastAndroid.show("Error while selecting image", ToastAndroid.SHORT)

            if (response.assets && response.assets.length > 0) {
                const asset = response.assets[0]
                
                const uri = asset.uri
                const extension = uri.split('.').pop()
                const fileName = Date.now() + '.' + extension
                try {
                    const formData = new FormData();
                    formData.append('file', {
                        uri,
                        name: fileName,
                        type: 'image/' + extension,
                    });
                    
                    const { data, error } = await supabase.storage.from('images').upload(fileName, formData, {
                        upsert: true,
                        contentType: 'image/'+extension,
                        cacheControl: '3600'
                    })
                    
                    console.log(data, error);
                    
                    setImage({ uri, fileName, extension })
                    if (error) throw error
                } catch (err) {
                    console.log(err);
                    
                    ToastAndroid.show("Upload error", ToastAndroid.SHORT)
                }
            }
        })
    }

    const thumbnailUrl = form.thumbnail ? `https://unjgonchaonqwwplbquy.supabase.co/storage/v1/object/public/images/${form.thumbnail}` : null

    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: colors.secondary }}>
            <ScrollView contentContainerStyle={{ padding: 20 }}>
                <Text style={{ color: colors.accent, fontSize: 22, fontWeight: '700', marginBottom: 12 }}>{editing ? 'Edit Section' : 'New Section'}</Text>

                <Text style={{ color: '#8b7f73', marginBottom: 6 }}>Title</Text>
                <TextInput value={form.title} onChangeText={t => setForm(prev => ({ ...prev, title: t }))} style={{ backgroundColor: '#fff', padding: 12, borderRadius: 8, marginBottom: 10 }} />

                <Text style={{ color: '#8b7f73', marginBottom: 6 }}>Thumbnail</Text>
                {thumbnailUrl && <Image source={{ uri: thumbnailUrl }} style={{ width: 120, height: 80, marginBottom: 8 }} />}
                <TouchableOpacity onPress={handleUpload} style={{ padding: 12, backgroundColor: colors.accent, borderRadius: 8, marginBottom: 10 }}>
                    <Text style={{ textAlign: 'center', color: '#fff' }}>{form.thumbnail ? 'Change Image' : 'Pick Image'}</Text>
                </TouchableOpacity>

                <Text style={{ color: '#8b7f73', marginBottom: 6 }}>Description</Text>
                <TextInput value={form.description} onChangeText={t => setForm(prev => ({ ...prev, description: t }))} multiline style={{ backgroundColor: '#fff', padding: 12, borderRadius: 8, minHeight: 100, marginBottom: 10 }} />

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
