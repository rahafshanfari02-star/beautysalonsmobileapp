import { View, ScrollView, Text, Image, TextInput, TouchableOpacity } from 'react-native'
import React, { useState } from 'react'
import { SafeAreaView } from 'react-native-safe-area-context'
import { colors } from './Colors';
import { supabase } from './databaseConnection';

export default function Login({ navigation }) {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [errorMessage, setErrorMessage] = useState(null);

    const handleLogin = async () => {
        setErrorMessage(null);

        if(email == "" || password == ""){
            setErrorMessage("Enter your email and password.")
            return false
        }

        const {data, error} = await supabase.auth.signInWithPassword({email: email, password: password});
        
        if(error){
            setErrorMessage("Wrong email or password.")
            return false
        } else {
            const checkUser = await supabase
            .from("users")
            .select("user_type")
            .eq("user_id", data.user.id)
            .single();
            
            if(error || !checkUser.data){
                setErrorMessage("Wrong email or password.");
                return false;
            }

            if(checkUser.data.user_type == "customer"){
                navigation.navigate("Home");
            } else if(checkUser.data.user_type == "admin"){
                navigation.navigate("Dashboard");
            }
        }
        
    }

    return (<SafeAreaView style={{ backgroundColor: colors.secondary, padding: 15, flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Image source={require('./appicon.png')} style={{ width: 100, height: 100, resizeMode: 'contain', }} />
        <Text style={{ color: colors.primary, textAlign: 'center', fontSize: 26, margin: 15 }}>Login to your account</Text>
        <TextInput style={{ borderWidth: 2, borderColor: colors.accent, color: colors.accent, backgroundColor: 'white', borderRadius: 15, width: '75%', margin: 15, padding: 15 }} placeholder="Email Address" onChangeText={setEmail} value={email} />
        <TextInput style={{ borderWidth: 2, borderColor: colors.accent, color: colors.accent, backgroundColor: 'white', borderRadius: 15, width: '75%', margin: 15, padding: 15 }} placeholder="Password *****" onChangeText={setPassword} value={password} secureTextEntry />
        {errorMessage && <Text style={{ color: colors.accent, margin: 5, textAlign: 'center' }}>{errorMessage}</Text>}
        <TouchableOpacity style={{ width: '75%', backgroundColor: colors.accent, padding: 15, margin: 15, borderRadius: 15, elevation: 5 }} onPress={handleLogin}>
            <Text style={{ color: colors.secondary, textAlign: 'center', fontSize: 18 }}>Login</Text>
        </TouchableOpacity>
        <TouchableOpacity style={{ margin: 15,  }} onPress={() => navigation.navigate("New Account")}>
            <Text style={{ color: colors.accent, textAlign: 'center', fontSize: 18, borderBottomWidth: 1, borderBottomColor: colors.accent }}>Create New Account</Text>
        </TouchableOpacity>
    </SafeAreaView>)
}