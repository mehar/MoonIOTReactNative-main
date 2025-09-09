import React, { useState, useEffect } from 'react';
import { View, Text, Dimensions, FlatList, TouchableOpacity, ImageBackground, StyleSheet, Image, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ChooseHardware = ({ navigation }) => {
  const [isLoading, setLoading] = useState(true);
  const [hardwaresResponse, setHardwaresResponse] = useState([]); 

  useEffect(() => {
    const fetchToken = async () => {
      try {
        const storedLoginResponse = await AsyncStorage.getItem('loginResponse');
        if (storedLoginResponse) {
          const parsedResponse = JSON.parse(storedLoginResponse);
          return parsedResponse.result[0].token;
        }
      } catch (error) {
        console.error('Error retrieving token from AsyncStorage:', error);
      }
    };

    const fetchData = async () => {
      const apiToken = await fetchToken();
      if (!apiToken) return;

      try {
        const response = await fetch('https://moonhub.moonpreneur.com/LMSService/api/IOT/GetHardwares', {
          method: 'GET',
          headers: { 'Authorization': `Bearer ${apiToken}` },
        });

        const result = await response.json();
        if (result.statusCode === 200 && !result.isError) {
          setHardwaresResponse(result.result);
        } else {
          console.error('Failed to fetch devices:', result.message);
        }
      } catch (error) {
        console.error('Error fetching devices:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return (
<View style={styles.background}>

  {/* <View style={styles.headerContainer}>
    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
      <Image source={require('../images/a1.png')} style={styles.backIcon} />
    </TouchableOpacity>
  </View> */}


  <Text style={styles.title}>Choose Hardware</Text>

 
  {isLoading ? (
    <ActivityIndicator color={'white'} size="large" style={{ marginTop: 20 }} />
  ) : (
  
    <FlatList
      data={hardwaresResponse}
      keyExtractor={(item) => item.hardware_id}
      contentContainerStyle={styles.hardwareList}
      renderItem={({ item }) => (
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.hardwareItem}
          onPress={() => navigation.navigate('AddDevice', { data: item.hardware_name, h_id: item.hardware_id })
        }
        >
          <Image source={{ uri: item.hardware_image }} style={styles.hardwareImage} />
          <View style={styles.hardwareTextContainer}>
            <Text style={styles.hardwareName}>{item.hardware_name}</Text>
          </View>
        </TouchableOpacity>
      )}
    />
  )}
</View>
  );
};

const styles = StyleSheet.create({
  background: {
    flex: 1,
    backgroundColor: '#f9f9f9',
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  headerContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginBottom: 10,
  },
  backButton: {
    backgroundColor: '#527ff4',
    padding: 12,
    borderRadius: 12,
  },
  backIcon: {
    width: 20,
    height: 15,
    resizeMode: 'contain',
  },
  title: {
    fontSize: 35,
    color: '#0f2051',
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 60,
    marginTop: 20,
  },
  hardwareList: {
    paddingBottom: 30,
  },
  hardwareItem: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: 16,
    marginBottom: 16,
    padding: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#0f205130',
    shadowColor: '#0f2051',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  hardwareImage: {
    width: 60,
    height: 60,
    borderRadius: 12,
    marginRight: 16,
  },
  hardwareTextContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  hardwareName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0f2051',
  },
});

export default ChooseHardware;
