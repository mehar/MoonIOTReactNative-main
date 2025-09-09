import React, { useState, useEffect } from 'react';
import { View, Text, Image, TouchableOpacity, ImageBackground, ActivityIndicator, Clipboard, Alert, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createStackNavigator } from '@react-navigation/stack';
import { useNavigation } from '@react-navigation/native';

const Stack = createStackNavigator();

const ProfileScreen = () => {
    const [name, setName] = useState('N/A');
    const [email, setEmail] = useState('N/A');
    const [mobile, setMobile] = useState('N/A');
    const [securityToken, setSecurityToken] = useState('N/A');
    const [token, setToken] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const navigation = useNavigation();

    useEffect(() => {
        fetchToken().then((value) => {
            if (value) {
                fetchUserProfile(value);
            }
        });
        loadProfileFromStorage();
    }, []);

    const loadProfileFromStorage = async () => {
        try {
            const storedName = await AsyncStorage.getItem('UserName') || 'N/A';
            const storedEmail = await AsyncStorage.getItem('Email') || 'N/A';
            const storedMobile = await AsyncStorage.getItem('Mobile') || 'N/A';
            const storedSecurityToken = await AsyncStorage.getItem('securityToken') || 'N/A';

            setName(storedName);
            setEmail(storedEmail);
            setMobile(storedMobile);
            setSecurityToken(storedSecurityToken);
            setIsLoading(false);
        } catch (error) {
            console.error('Error loading profile:', error);
        }
    };

    const fetchToken = async () => {
        try {
            const storedLoginResponse = await AsyncStorage.getItem('loginResponse');
            if (!storedLoginResponse) return null;

            const parsedResponse = JSON.parse(storedLoginResponse);
            const newToken = parsedResponse?.result?.[0]?.token;

            setToken(newToken);
            return newToken;
        } catch (error) {
            console.error('Error retrieving token:', error);
            return null;
        }
    };

    const fetchUserProfile = async (token) => {
        if (!token) return;

        try {
            const url = 'https://moonhub.moonpreneur.com/LMSService/api/IOT/UserProfile';
            const response = await fetch(url, {
                method: 'GET',
                headers: { 'Authorization': `Bearer ${token}` },
            });

            if (response.status === 200) {
                const data = await response.json();
                const userProfile = data?.result?.[0];

                setName(userProfile?.name || 'N/A');
                setEmail(userProfile?.email || 'N/A');
                setMobile(userProfile?.mobile || 'N/A');
                setSecurityToken(userProfile?.security_token || 'N/A');
                setIsLoading(false);
            } else {
                console.error('Failed to fetch profile:', response.status);
            }
        } catch (error) {
            console.error('Error fetching profile:', error);
        }
    };

    const copyToClipboard = () => {
        Clipboard.setString(securityToken);
        Alert.alert('Copied!', 'Security Token has been copied to clipboard.');
    };

    return (
        <View style={{ flex: 1, alignItems: 'center', backgroundColor: '#f9f9f9', paddingTop: 60 }}>
       
        <View style={styles.headerContainer}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Image source={require('../images/a1.png')} style={styles.backIcon} />
          </TouchableOpacity>
        </View>
      
      
        <Text style={styles.profile}>Profile</Text>
      
     
        {isLoading ? (
          <ActivityIndicator size="large" color="white" />
        ) : (
          <View style={styles.container}>
            <View style={styles.card}>
              <Text style={styles.label}>Name:</Text>
              <Text style={styles.value}>{name}</Text>
            </View>
      
            <View style={styles.card}>
              <Text style={styles.label}>Email:</Text>
              <Text style={styles.value}>{email}</Text>
            </View>
      
            <View style={styles.card}>
              <Text style={styles.label}>Mobile:</Text>
              <Text style={styles.value}>{mobile}</Text>
            </View>
      
            <View style={styles.card}>
              <Text style={styles.label}>Security Token:</Text>
              <TouchableOpacity onPress={copyToClipboard}>
                <Text style={[styles.value, styles.token]}>{securityToken}</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    );
};

const styles = StyleSheet.create({
  headerContainer: {
    width: '100%',
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 20,
    justifyContent: 'flex-start',
  },

  backButton: {
    backgroundColor: '#527ff4',
    padding: 10,
    borderRadius: 12,
    shadowColor: '#0f2051',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },

  backIcon: {
    width: 20,
    height: 15,
    resizeMode: 'contain',
    tintColor: '#fff',
  },

  profile: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#0f2051',
    marginBottom: 30,
    textAlign: 'center',
  },

  container: {
    width: '90%',
    gap: 20,
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: 20,
    padding: 20,
    shadowColor: '#0f2051',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5,
  },

  label: {
    color: '#527ff4',
    fontSize: 16,
    marginBottom: 8,
    fontWeight: '500',
  },

  value: {
    color: '#0f2051',
    fontSize: 18,
    fontWeight: '600',
  },

  token: {
    color: '#527ff4',
    marginTop: 5,
    textDecorationLine: 'underline',
  },
});

export default ProfileScreen;