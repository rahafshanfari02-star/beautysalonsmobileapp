import * as React from 'react';
import { useState, useEffect } from 'react'
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import SplashScreen from './src/SplashScreen';
import Home from './src/Home'
import Login from './src/Login'
import NewAccount from './src/NewAccount'
import ReservationDetails from './src/ReservationDetails'
import Sections from './src/Sections'
import Checkout from './src/Checkout'
import Reservations from './src/Reservations'
import Profile from './src/Profile'
import SendFeedback from './src/SendFeedback'

//admin screens
import Dashboard from './src/Admistrator/Dashboard'
import ManageReservations from './src/Admistrator/ManageReservations'
import ReservationDetailsAdmin from './src/Admistrator/ReservationDetailsAdmin'
import ManageServices from './src/Admistrator/ManageServices'
import NewService from './src/Admistrator/NewService'
import ManageSections from './src/Admistrator/ManageSections'
import NewSection from './src/Admistrator/NewSection'
import ManageCustomers from './src/Admistrator/ManageCustomers'
import ManageStaffs from './src/Admistrator/ManageStaffs'
import NewStaff from './src/Admistrator/NewStaff'
import ManageEmployees from './src/Admistrator/ManageEmployees'
import NewEmployee from './src/Admistrator/NewEmployee'
import ManageFeedback from './src/Admistrator/ManageFeedback'


const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Splash" component={SplashScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Login" component={Login} options={{ headerShown: false }} />
        <Stack.Screen name="New Account" component={NewAccount} options={{ headerShown: false, title: 'Create a new account' }} />
        <Stack.Screen name="Home" component={Home} options={{ headerShown: false }} />
        <Stack.Screen name="Reservation Details" component={ReservationDetails} options={{ headerShown: false }} />
        <Stack.Screen name="Sections" component={Sections} options={{ headerShown: false }} />
        <Stack.Screen name="Checkout" component={Checkout} options={{ headerShown: false }} />
        <Stack.Screen name="Reservations" component={Reservations} options={{ headerShown: false }} />
        <Stack.Screen name="Profile" component={Profile} options={{ headerShown: false }} />
        <Stack.Screen name="SendFeedback" component={SendFeedback} options={{ headerShown: false }} />

        {/* admin */}

        <Stack.Screen name="Dashboard" component={Dashboard} options={{ headerShown: false }} />
        <Stack.Screen name="ManageReservations" component={ManageReservations} options={{ headerShown: false }} />
        <Stack.Screen name="ReservationDetailsAdmin" component={ReservationDetailsAdmin} options={{ headerShown: false }} />
        <Stack.Screen name="ManageServices" component={ManageServices} options={{ headerShown: false }} />
        <Stack.Screen name="NewService" component={NewService} options={{ headerShown: false }} />
        <Stack.Screen name="ManageSections" component={ManageSections} options={{ headerShown: false }} />
        <Stack.Screen name="NewSection" component={NewSection} options={{ headerShown: false }} />
        <Stack.Screen name="ManageFeedback" component={ManageFeedback} options={{ headerShown: false }} />

        <Stack.Screen name="ManageCustomers" component={ManageCustomers} options={{ headerShown: false }} />
        <Stack.Screen name="ManageStaffs" component={ManageStaffs} options={{ headerShown: false }} />
        <Stack.Screen name="NewStaff" component={NewStaff} options={{ headerShown: false }} />
        <Stack.Screen name="ManageEmployees" component={ManageEmployees} options={{ headerShown: false }} />
        <Stack.Screen name="NewEmployee" component={NewEmployee} options={{ headerShown: false }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
