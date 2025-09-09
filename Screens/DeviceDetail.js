import React, { useState, useEffect } from "react";
import { ImageBackground, View, Text, Image, StyleSheet, TouchableOpacity, Alert } from "react-native";
import axios from "axios";
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Clipboard from "expo-clipboard";
import { Ionicons } from "@expo/vector-icons";
import { Icon } from "react-native-paper";

const DeviceDetail = ({ navigation, route }) => {
    const { screenName, device1 } = route.params;

    const [screen, setScreen] = useState(screenName);
    const [devicesResponse, setDevicesResponse] = useState([]);
    const [token, setToken] = useState('');

    const device = screen === 'AddDevice' ? devicesResponse : device1;

    useEffect(() => {
        fetchToken();
    }, []);

    const fetchToken = async () => {
        try {
            const storedLoginResponse = await AsyncStorage.getItem('loginResponse');
            if (storedLoginResponse) {
                const parsedResponse = JSON.parse(storedLoginResponse);
                const newToken = parsedResponse.result[0].token;
                setToken(newToken);
            }
        } catch (error) {
            console.error('Error retrieving token from AsyncStorage:', error);
        }
    };

    const copyToClipboard = (token) => {
        Clipboard.setStringAsync(token);
    };

    const handleDelete = async () => {
        Alert.alert(
            'Confirm Deletion',
            'Are you sure you want to delete this device?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    onPress: async () => {
                        try {
                            const response = await axios.post(
                                `https://moonhub.moonpreneur.com/LMSService/api/IOT/DeleteDeviceById?user_device_id=${device.user_device_id}`,
                                {},
                                { headers: { Authorization: `Bearer ${token}` } }
                            );
                            if (response.status === 200) {
                                navigation.navigate('MainApp');
                            }
                        } catch (error) {
                            console.error('Error during device deletion:', error);
                        }
                    },
                },
            ],
            { cancelable: false }
        );
    };

    return (

        <View style={{ flex: 1, backgroundColor: '#f9f9f9' }}>
        <View style={styles.headerContainer}>
          <TouchableOpacity
            onPress={() => navigation.navigate('MainApp', { screen: 'Home' })}
            style={styles.backButton}>
            <Image
              source={require('../images/a1.png')}
              style={styles.backIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
      
        <View style={styles.titleContainer}>
          <Text style={styles.deviceTitle}>{device.user_device_name}</Text>
        </View>
      
        <View style={styles.contentContainer}>
          <Text style={styles.deviceName}>Device Details</Text>
      
          <Text style={styles.connectionType}>{device.connection_type}</Text>
      
          <View style={styles.connectionStatusContainer}>
            <View style={[
              styles.statusIndicator,
              { backgroundColor: device.device_status === "Connected" ? "green" : "red" }
            ]} />
            <Text style={styles.connectionType}>{device.device_status}</Text>
          </View>
      
          <Text style={styles.tokenTitle}>Device Token :</Text>
          <View style={styles.copyClipboardView}>
            <Text style={styles.deviceTokenText}>{device.device_token}</Text>
      
            <TouchableOpacity onPress={() => copyToClipboard(device.device_token)}>
              <Ionicons name="copy" size={18} color="#345c74" />
            </TouchableOpacity>
          </View>
      
          <TouchableOpacity style={styles.dynamicButton} onPress={handleDelete}>
            <Text style={styles.deleteTextStyle}>Delete Device</Text>
          </TouchableOpacity>
        </View>
      
        <View style={styles.footerContainer}>
          <TouchableOpacity style={styles.controlScreenIconStyle}
            onPress={() => navigation.navigate("DeviceDetailsHelp", { device })}>
            <Ionicons name="help-outline" size={26} color="white" />
          </TouchableOpacity>
      
          <TouchableOpacity style={styles.helpIconStyle}
            onPress={() => navigation.navigate("DeviceControl", { device, items: device1, dToken: device.device_token })}>
            <Ionicons name="arrow-forward" size={26} color="white" />
          </TouchableOpacity>
        </View>
      </View>

    );
};

const styles = StyleSheet.create({
    imageBackground: {
      width: "100%",
      height: "100%",
    },
  
    headerContainer: {
      flexDirection: "row",
      width: "100%",
      paddingHorizontal: 10,
      marginTop: 60,
      justifyContent: "space-between",
    },
  
    backButton: {
      position: 'absolute',
      left: 20,
      paddingHorizontal: 14,
      paddingVertical: 14,
      borderRadius: 15,
      backgroundColor: '#527ff4',
      zIndex: 11,
      shadowColor: '#527ff4',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 10,
    },
  
    backIcon: {
      width: 20,
      height: 15,
      resizeMode: 'contain',
    },
  
    titleContainer: {
      width: "100%",
      height: "8%",
      //justifyContent: "center",
      alignItems: "center",
      marginTop:40
      
    },
  
    deviceTitle: {
      color: "#0f2051",
      fontSize: 35,
      fontWeight: "bold",
      textAlign: "center",
      marginTop: 10,
    },
  
    
  
    contentContainer: {
      marginTop: 20,
      padding: 20,
      paddingHorizontal:30,
      borderRadius: 20,
      backgroundColor: "#f9f9f9",
    },
  
    deviceName: {
      fontSize: 28,
      fontWeight: "bold",
      color: "#0f2051",
      marginBottom: 10,
    },
  
    connectionType: {
      fontSize: 18,
      fontWeight: "500",
      color: "#527ff4",
      
    },
  
    connectionStatusContainer: {
      flexDirection: "row",
      marginBottom: 20,
      alignItems: "center",
     
    },
  
    statusIndicator: {
      borderRadius: 6,
      width: 12,
      height: 12,
      marginRight: 8,
    },
  
    tokenTitle: {
      fontSize: 22,
      fontWeight: "bold",
      color: "#0f2051",
      marginBottom: 10,
    },
  
    copyClipboardView: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: "#ffffff",
      borderRadius: 10,
      borderColor: "#ddd",
      borderWidth: 1,
      padding: 12,
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.15,
      shadowRadius: 4,
      elevation: 3,
      justifyContent: "space-between",
    },
  
    deviceTokenText: {
      fontSize: 14,
      fontWeight: "400",
      color: "#0f2051",
      flexShrink: 1,
    },
  
    dynamicButton: {
      backgroundColor: "#0f2051",
      paddingVertical: 12,
      borderRadius: 12,
      alignItems: "center",
      marginTop: 30,
    },
  
    deleteTextStyle: {
      color: "#fff",
      fontSize: 16,
      fontWeight: "bold",
    },
  
    footerContainer: {
      flexDirection: "row",
      width: "100%",
      justifyContent: "space-between",
      padding: 30,
    },
  
    controlScreenIconStyle: {
      backgroundColor: "#0f2051",
      borderRadius: 50,
      alignItems: "center",
      justifyContent: "center",
      width: 65,
      height: 65,
      shadowColor: "#0f2051",
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.3,
      shadowRadius: 6,
      elevation: 6,
    },
  
    helpIconStyle: {
      backgroundColor: "#0f2051",
      borderRadius: 50,
      alignItems: "center",
      justifyContent: "center",
      width: 65,
      height: 65,
      shadowColor: "#527ff4",
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.3,
      shadowRadius: 6,
      elevation: 6,
    },
  });

export default DeviceDetail;