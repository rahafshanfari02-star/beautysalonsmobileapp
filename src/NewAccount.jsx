import { View, ScrollView, Text, Image, TextInput, TouchableOpacity } from 'react-native'
import React, { useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { colors } from './Colors';
import { supabase } from './databaseConnection';

export default function NewAccount({ navigation }) {
    const [name, setName] = useState("");
    const [mobile, setMobile] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [repeatPassword, setRepeatPassword] = useState("");
    const [errorMessage, setErrorMessage] = useState(null);

    const handleCreateNewAccount = async () => {
        setErrorMessage(null);

        if(name == "" || mobile == "" || email == "" || password == ""){
            setErrorMessage("Enter your details.")
            return false
        }

        if(mobile.length < 7 || isNaN(mobile)){
            setErrorMessage("Enter a vaild mobile number.")
            return false
        }

        if(!email.includes("@") || !email.includes(".")){
            setErrorMessage("Enter a vaild email address.")
            return false
        }

        if(password != repeatPassword){
            setErrorMessage("Passwords does not match.")
            return false
        }

        const {data, error} = await supabase.auth.signUp({email: email, password: password});
        
        if(error){
            setErrorMessage("Error while creating new user account.")
        } else {
            const profile = await supabase.from("users").insert({
                name: name,
                mobile: mobile,
                email: email,
                user_id: data.user.id,
                user_type: 'customer'
            })
            if(profile.error){
                setErrorMessage("Error while creating new user account.")
            } else {
                navigation.navigate("Home");
            }
        }
        
    }

    return (<SafeAreaView style={{ backgroundColor: colors.secondary, padding: 15, flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ color: colors.primary, textAlign: 'center', fontSize: 26, margin: 15 }}>Create new account</Text>
        <TextInput style={{ borderWidth: 2, borderColor: colors.accent, color: colors.accent, backgroundColor: 'white', borderRadius: 15, width: '75%', margin: 15, padding: 15 }} placeholder="Full Name" onChangeText={setName} value={name} />
        <TextInput style={{ borderWidth: 2, borderColor: colors.accent, color: colors.accent, backgroundColor: 'white', borderRadius: 15, width: '75%', margin: 15, padding: 15 }} placeholder="Mobile" onChangeText={setMobile} value={mobile} />
        <TextInput style={{ borderWidth: 2, borderColor: colors.accent, color: colors.accent, backgroundColor: 'white', borderRadius: 15, width: '75%', margin: 15, padding: 15 }} placeholder="Email Address" onChangeText={setEmail} value={email} />
        <TextInput style={{ borderWidth: 2, borderColor: colors.accent, color: colors.accent, backgroundColor: 'white', borderRadius: 15, width: '75%', margin: 15, padding: 15 }} placeholder="Password *****" onChangeText={setPassword} value={password} secureTextEntry />
        <TextInput style={{ borderWidth: 2, borderColor: colors.accent, color: colors.accent, backgroundColor: 'white', borderRadius: 15, width: '75%', margin: 15, padding: 15 }} placeholder="Repeat Password *****" onChangeText={setRepeatPassword} value={repeatPassword} secureTextEntry />
        {errorMessage && <Text style={{ color: colors.accent, margin: 5, textAlign: 'center' }}>{errorMessage}</Text>}
        <TouchableOpacity style={{ width: '75%', backgroundColor: colors.accent, padding: 15, margin: 15, borderRadius: 15, elevation: 5 }} onPress={handleCreateNewAccount}>
            <Text style={{ color: colors.secondary, textAlign: 'center', fontSize: 18 }}>Create New Account</Text>
        </TouchableOpacity>
        <TouchableOpacity style={{ margin: 15,  }} onPress={() => navigation.navigate("Login")}>
            <Text style={{ color: colors.accent, textAlign: 'center', fontSize: 18, borderBottomWidth: 1, borderBottomColor: colors.accent }}>Login Instead</Text>
        </TouchableOpacity>
    </SafeAreaView>)
}