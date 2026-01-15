import { View, ScrollView, Text, Image, TextInput, TouchableOpacity, ToastAndroid } from 'react-native'
import React, { useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { colors } from './Colors';
import { supabase } from './databaseConnection';

export default function SendFeedback({ navigation, route }) {
    const [name, setName] = useState("");
    const [mobile, setMobile] = useState("");
    const [message, setMessage] = useState("");
    const [errorMessage, setErrorMessage] = useState(null);
    const { user_id } = route.params || {}

    const handleSend = async () => {
        setErrorMessage(null);

        if(message == "" || mobile == ""){
            setErrorMessage("Enter your details.")
            return false
        }

        if(mobile.length < 7 || isNaN(mobile)){
            setErrorMessage("Enter a vaild mobile number.")
            return false
        }

        const profile = await supabase.from("customers_feedback").insert({
            name: name,
            mobile: mobile,
            message: message,
            user_id: user_id,
        })
        if(profile.error){
            setErrorMessage("Error while sending feedback.")
        } else {
            ToastAndroid.show("Message sended successfuly.", ToastAndroid.SHORT);

            navigation.navigate("Home");
        }
    }

    return (<SafeAreaView style={{ backgroundColor: colors.secondary, padding: 15, flex: 1, }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={{ margin: 15 }}>
                <Image source={require('./appbackicon.png')} style={{ resizeMode: 'contain', width: 30, height: 30 }} />
            </TouchableOpacity>
            <Text style={{ color: colors.accent, fontSize: 28, fontWeight: '700' }}>Send your feedback</Text>
        </View>

        <TextInput style={{ borderWidth: 2, borderColor: colors.accent, color: colors.accent, backgroundColor: 'white', borderRadius: 15, margin: 15, padding: 15 }} placeholder="Full name" onChangeText={setName} value={name} />
        <TextInput style={{ borderWidth: 2, borderColor: colors.accent, color: colors.accent, backgroundColor: 'white', borderRadius: 15, margin: 15, padding: 15 }} placeholder="Mobile" onChangeText={setMobile} value={mobile} />
        <TextInput style={{ borderWidth: 2, borderColor: colors.accent, color: colors.accent, backgroundColor: 'white', borderRadius: 15, margin: 15, padding: 15 }} placeholder="Message" onChangeText={setMessage} value={message} multiline />
        {errorMessage && <Text style={{ color: colors.accent, margin: 5, textAlign: 'center' }}>{errorMessage}</Text>}
        <TouchableOpacity style={{ width: '75%', backgroundColor: colors.accent, padding: 15, margin: 15, borderRadius: 15, elevation: 5, alignSelf: 'center' }} onPress={handleSend}>
            <Text style={{ color: colors.secondary, textAlign: 'center', fontSize: 18 }}>Send</Text>
        </TouchableOpacity>
    </SafeAreaView>)
}