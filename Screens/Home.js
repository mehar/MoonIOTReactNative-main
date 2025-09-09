import React, { useState, useEffect } from "react";
import { View, Text, Image, TouchableOpacity, StyleSheet, FlatList, ImageBackground, ActivityIndicator, RefreshControl, Alert, Pressable } from "react-native";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ScrollView } from "react-native-virtualized-view";
import { useNavigation } from "@react-navigation/native";
import { useIsFocused } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';


const Home = (props) => {
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState(null);
  const [devicesResponse, setDevicesResponse] = useState(null);
  const [token, setToken] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const deviceImages = [
    require('../assets/AppIcons/Fan.png'),
    require('../assets/AppIcons/AC.png'),
    require('../assets/AppIcons/Bulb.png'),
    require('../assets/AppIcons/Speaker.png'),
    require('../assets/AppIcons/Charging.png'),
    require('../assets/AppIcons/smart door.png'),
    require('../assets/AppIcons/tv.png'),
    require('../assets/AppIcons/security system.png'),
    require('../assets/AppIcons/robot vaccum.png'),
    require('../assets/AppIcons/Others.png'),
  ];
  
  useEffect(() => {
    if (isFocused) {
      fetchData();
      console.log('focused')
    }
  }, [isFocused]);

  const fetchToken = async () => {
    try {
      const storedLoginResponse = await AsyncStorage.getItem('loginResponse');
      if (storedLoginResponse) {
        const parsedResponse = JSON.parse(storedLoginResponse);
        const newToken = parsedResponse.result[0].token;
        const name = parsedResponse.result[0].student_name;
        setToken(newToken);
        setUser(name)
        return newToken;

      }
    } catch (error) {
      console.error('Error retrieving token from AsyncStorage:', error);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchData();
    setTimeout(() => {
      setRefreshing(false);
    }, 1000);
  };

  const fetchDevices = async (apiToken) => {
    console.log(apiToken)
    try {
      const apiUrl = 'https://moonhub.moonpreneur.com/LMSService/api/IOT/GetDevices';

      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ is_active_filter: 1 }),
      });

      if (!response.ok) {
        console.error(`HTTP error! Status: ${response.status}`);
      }

      const result = await response.json();

      if (result.statusCode === 200 && !result.isError) {
        setDevicesResponse(result.result);
      }
      else {
        console.error('Failed to fetch devices:', result.message);
      }
    } catch (error) {
      console.error('Error during fetching devices:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchData = async () => {
    const newToken = await fetchToken();
    console.log('Token below');
    console.log(newToken);
    if (newToken) {
      fetchDevices(newToken);
    }
  };

  const DeviceInfo = ({
    device_id,
    device_name,
    user_device_name,
    device_connection_type,
    device_hardware,
    image_url,
    lastConnected,
    item,
    device_status,
  }) => (

    <TouchableOpacity style={styles.deviceInfoContainer}
      onPress={() => {
        props.navigation.navigate("DeviceDetail", { screenName: 'Home', device1: item, param3: token });
        console.log(item)
        console.log(device_hardware);
      }}
    >

      <View style={styles.deviceInfoContent}>

        {/* {device_hardware == "RasberryPie" ? (<Image
          style={styles.deviceImage}
          source={{ uri: "https://moonhub.moonpreneur.com/mpdashboard/iot-images/RasberryPie.webp" }}
        />) : device_hardware == 'Arduino' ? (<Image
          style={styles.deviceImage}
          source={{ uri: 'https://moonhub.moonpreneur.com/mpdashboard/iot-images/RasberryPie.webp' }}
        />) : device_hardware == 'NodeMCU' ? (<Image
          style={styles.deviceImage}
          source={{ uri: 'https://moonhub.moonpreneur.com/mpdashboard/iot-images/NodeMCU.webp' }}
        />) : device_hardware == 'NodeMCU ESP82' ? (<Image
          style={styles.deviceImage}
          source={{ uri: 'https://moonhub.moonpreneur.com/mpdashboard/iot-images/NodeMCU.webp' }}
        />) : <Image
          style={styles.deviceImage}
          source={{ uri: 'https://imgs.search.brave.com/EX19lry8PZrFztT_V1Sr_ZE8PjhlEmwfUvbroIQSSZE/rs:fit:860:0:0/g:ce/aHR0cHM6Ly9oYWNr/c3Rlci5pbWdpeC5u/ZXQvdXBsb2Fkcy9h/dHRhY2htZW50cy81/MDI2Mzcvcm9ib3Rf/Y2FyX0JvYk9xdnZS/cTEuanBnP2F1dG89/Y29tcHJlc3MsZm9ybWF0Jnc9NDAwJmg9/MzAwJmZpdD1taW4' }}
        />} */}

<Image
  source={deviceImages[device_id]}
  style={styles.deviceImage}
/>


        <View style={{ justifyContent: 'center', marginTop: 6 }}>
          <View>
            <Text style={styles.deviceNameText}>
              {user_device_name}
            </Text>


            <Text style={styles.deviceLastConnectedText}>
              {lastConnected}
            </Text>
          </View>

          <Text style={styles.deviceConnectionText}>
            {device_connection_type}
          </Text>

        </View>
      </View>
      {device_status == "Connected" ? <View
        style={styles.statusConnected}>

      </View> : <View
        style={styles.statusDisconnected}>

      </View>}

      <View style={styles.deviceActionIcon}>
        <Image
          source={require('../images/pl.png')}
          style={styles.deviceActionImage}
        />
      </View>

    </TouchableOpacity>
    
  );

  const renderItem = ({ item }) => (
    <DeviceInfo
      device_id={item.device_id}
      device_name={item.device_name}
      user_device_name={item.user_device_name}
      device_connection_type={item.connection_type}
      device_hardware={item.hardware_name}
      lastConnected={item.created_on}
      item={item}
      device_status={item.device_status}
      image_url={item.image_url}
    >
    </DeviceInfo>
    
  );

  return (


      <ScrollView style={{ flex: 1, backgroundColor: '#f9f9f9',}} refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }>

        <View style={styles.headerContainer}>
          <View style={styles.headerContent}>
            <View style={styles.welcomeTextContainer}>
              <Text style={styles.welcomeText}>
                Welcome Home,
              </Text>
              <Text style={styles.userNameText}>
                {user}
              </Text>
            </View>
          </View>
        </View>

        <View style={{
          flexDirection: "row",
          backgroundColor: '#527ff4', 
          marginTop: 25,
          marginHorizontal: 20,
          borderRadius: 20,
          paddingVertical: 20,
          paddingLeft: 30,
          shadowColor: "#0f2051",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.2,
          shadowRadius: 6,
          elevation: 6
        }}>
          <View>
            <Text style={{
              color: "white",
              fontSize: 22,
              fontWeight: "bold",
              width: 250,
              paddingRight: 80
            }}>
              Start Controlling Your Devices
            </Text>
            <View

              style={{
                backgroundColor: "white",
                alignItems: "center",
                marginTop: 20,
                width: 130,
                height: 40,
                justifyContent: 'center',
                borderRadius: 10,
                paddingHorizontal: 10
              }}
            >
              <Text style={{
                color: "black",
                fontWeight: "bold",
                fontSize: 18,
                alignSelf: 'center',
              }}>Let's go !</Text>

            </View>
          </View>
          <Image
            source={require('../images/undraw.png')}
            style={{ marginLeft: -70, marginTop: 35, height:80, width: 160 }}
          />

        </View>

        <View style={styles.addedDevicesHeaderContainer}>
          <Text style={styles.addedDevicesText}>Added Devices</Text>
        </View>

        {
  isLoading ? (
    <ActivityIndicator />
  ) : devicesResponse && devicesResponse.length > 0 ? (
   
    <FlatList
    contentContainerStyle={{ paddingBottom: 10 }}
    data={[...devicesResponse].reverse()}
    renderItem={renderItem}
    keyExtractor={(item, index) => index.toString()}
    refreshControl={
      <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
    }
  />
   ) : (
    <View style={styles.noDataContainer}>
      <Image
        source={require("../assets/images/nodataImage.png")}
        style={styles.noDataImage}
      />
      <TouchableOpacity
        onPress={() => {
          props.navigation.navigate("ChooseHardware");
        }}
        style={styles.addDeviceButton}
      >
        <Text style={styles.addDeviceText}>Add Device</Text>
      </TouchableOpacity>
    </View>
   )
   
}
      <View style={{ height: 130 }} /> 
      </ScrollView>


  );
};

const styles = StyleSheet.create({
  headerContainer: {
    flexDirection: 'row',
    paddingHorizontal: 10
  },
  headerContent: {
    width: '85%',
    marginTop: 50
  },
  welcomeTextContainer: {
    width: "90%",
    marginTop: 30,
    marginLeft: 10
  },
  welcomeText: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#0f2051"
  },
  userNameText: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#0f2051"
  },
  addedDevicesHeaderContainer: {
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 10,
    alignSelf: 'flex-start', 
    marginVertical: 10,
    marginHorizontal: 20,
    
  },
  addedDevicesText: {
    color:'#0f2051',
    fontWeight: "bold",
    fontSize: 25,
    marginTop: 10,
    
  },
  deviceInfoContainer: {
    flexDirection: "row",
    backgroundColor: "white",
    padding: 20,
    marginHorizontal: 20,
    borderRadius: 20,
    alignItems: "center",
    margin: 10,
    justifyContent: 'space-between',
    width: '90%',
    shadowColor: "#527ff4",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },
  deviceInfoContent: {
    flexDirection: 'row',
    width: '70%'
  },
  deviceImage: {
    width: 60,
    height: 60,
    borderRadius: 5
  },
  deviceNameText: {
    color: "#0f2051",
    fontWeight: "bold",
    justifyContent: 'center',
    fontSize: 18,
    paddingHorizontal: 20,
    paddingBottom: 10,
    width: 190
  },
  deviceConnectionText: {
    color: "#345c74",
    fontWeight: "bold",
    fontSize: 13,
    paddingHorizontal: 20,
    width: 170
  },
  deviceLastConnectedContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  deviceLastConnectedText: {
    color: "#f58084",
    fontWeight: "bold",
    fontSize: 12,
    paddingHorizontal: 20,
    marginRight: 20
  },
  statusConnected: {
    borderRadius: 50,
    backgroundColor: 'green',
    width: 10,
    height: 10,
    bottom: 0,
    right: 0,
    margin: 20
  },
  statusDisconnected: {
    margin: 20,
    borderRadius: 50,
    backgroundColor: 'red',
    width: 10,
    height: 10,
    bottom: 0,
    right: 0,
  },
  deviceActionIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    color: "f580084",
    shadowColor: "#FFF",
    bgColor: "#FFF",
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
    marginRight: 10
  },
  deviceActionImage: {
    width: 9,
    height: 9,
    resizeMode: 'contain'
  },
  showMoreButton: {
    flexDirection: "row",
    backgroundColor: "#f58084",
    alignItems: "center",
    marginTop: 20,
    width: 130,
    paddingVertical: 10,
    borderRadius: 10,
    paddingHorizontal: 10,
    margin: 20
  },
  showMoreText: {
    color: "#FFF",
    fontWeight: "bold",
    fontSize: 12
  },
  showMoreIcon: {
    marginLeft: 20,
    width: 8,
    height: 8
  },
  noDataContainer: {
    margin: 10,
    alignSelf: 'center',
  },
  noDataImage: {
    width: 300,
    height: 200,
    resizeMode: 'contain'
  },
  addDeviceButton: {
    flexDirection: "row",
    backgroundColor: "#f58084",
    alignItems: "center",
    marginTop: 20,
    width: 120,
    padding: 10,
    borderRadius: 14,
    alignSelf: "center",
    marginBottom: 30,
  },
  addDeviceText: {
    color: "#FFF",
    fontWeight: "bold",
    fontSize: 14,
    textAlign: "center",
    alignSelf: 'center',
  },
});

export default Home;
