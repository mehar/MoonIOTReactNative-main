import React, { useState, useEffect } from 'react';
import { View, Image, ImageBackground, Text, Switch, FlatList, StyleSheet, TouchableOpacity, Modal, TextInput, ActivityIndicator, ScrollView, Alert, TouchableWithoutFeedback, KeyboardAvoidingView, Platform, Keyboard } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useIsFocused } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import * as Font from 'expo-font';


const DeviceControl = ({ navigation, route }) => {
  const { device } = route.params;
  const isFocused = useIsFocused();
  const [componentName, setComponentName] = useState('');
  const [components, setComponents] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [token, setToken] = useState('');
  const [isBottomSheetVisible, setBottomSheetVisible] = useState(false);
  const [securityToken, setSecurityToken] = useState('');
  const [selectedType, setSelectedType] = useState('');
  const [componentStatuses, setComponentStatuses] = useState({});

  useEffect(() => {
    if (isFocused) {
      fetchToken();
    }
  }, [isFocused]);

  useEffect(() => {
    if (Platform.OS === 'android') {
      Font.loadAsync({
        'MaterialIcons': require('@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/MaterialIcons.ttf'),
      });
    }
  }, []);

  const fetchToken = async () => {
    try {
      const storedLoginResponse = await AsyncStorage.getItem('loginResponse');
      if (storedLoginResponse) {
        const parsedResponse = JSON.parse(storedLoginResponse);
        const newToken = parsedResponse.result[0].token;
        setToken(newToken);
        fetchComponents(newToken);
      }
    } catch (error) {
      console.error('Error retrieving token:', error);
    }
  };

  const fetchUserProfile = async (token) => {
    if (!token) return;

    try {
      const response = await fetch('https://moonhub.moonpreneur.com/LMSService/api/IOT/UserProfile', {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${token}` },
      });

      if (response.status === 200) {
        const data = await response.json();
        const userProfile = data?.result?.[0];
        setSecurityToken(userProfile?.security_token || 'N/A');
        // console.log('security token here : ', securityToken);
      } else {
        console.error('Failed to fetch profile:', response.status);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    }
  };

  const fetchComponents = async (apiToken) => {
    fetchUserProfile(apiToken);
    try {
      const response = await fetch(`https://moonhub.moonpreneur.com/LMSService/api/IOT/GetDeviceComponents?user_device_id=${device.user_device_id}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${apiToken}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        console.error(`HTTP error! Status: ${response.status}`);
        return;
      }
      const result = await response.json();
      if (result.statusCode === 200) {
        setComponents(result.result.filter(component => component.deleted === 'Active'));
        const statuses = {};
        result.result.forEach(component => {
          statuses[component.device_component_id] = component.component_status === 'on';
        });
        setComponentStatuses(statuses);
      }
    } catch (error) {
      console.error('Error fetching components:', error);
    }
  };

  const toggleComponentStatus = async (componentId, currentStatus) => {
    const newStatus = !currentStatus;
    // if (!securityToken) return;
    const requestBody = {
      device_component_id: String(componentId),
      device_token: String(device.device_token),
      status: newStatus ? true : false,
      component_desc: 'Test',
      component_text: 'Test',
    };
    console.log("Update Request:", JSON.stringify(requestBody));
    try {
      const response = await fetch('https://moonhub.moonpreneur.com/LMSService/api/IOTDevice/UpdateComponentStatus', {
        method: 'POST',
        headers: {
          'user-token': securityToken,
          'device-token': device.device_token,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });
      console.log("Update Request part 2:", securityToken);

      if (response.status === 200) {
        setComponentStatuses(prevStatuses => ({
          ...prevStatuses,
          [componentId]: newStatus,
        }));
      } else {
        console.error('Error updating component status:', response.status);
      }
    } catch (error) {
      console.error('Error updating component status:', error);
    }
  };

  const saveComponent = async () => {
    if (!componentName || !selectedType) {
      Alert.alert('Error', 'Please provide a component name and type');
      return;
    }
    console.log("Component Name:", componentName);
    console.log("Selecrted type Name:", selectedType);

    setIsLoading(true);
    setComponentName('');
    setSelectedType(null);

    let finalComponentPin = '';


    if (selectedType === 'Sensor') {
      finalComponentPin = 'Sensor';
    } else if (selectedType === 'Toggle') {
      finalComponentPin = 'Toggle';
    } else {
      Alert.alert('Error', 'Invalid component type selected');
      setIsLoading(false);
      return;
    }
    let component_id
    if (selectedType === 'Sensor') {
      component_id = 5;
    } else {
      component_id = 1;
    }
    console.log("Final Component Pin:", finalComponentPin);

    const componentData = {
      user_device_id: device.user_device_id,
      device_component_id: 0,
      device_component_name: componentName,
      component_id: component_id,
      component_pin: finalComponentPin,
      is_active: 1,
    };
    console.log("Request data:", componentData);

    try {
      const response = await fetch('https://moonhub.moonpreneur.com/LMSService/api/IOT/AddUpdateComponent', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'security-key': securityToken,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(componentData),
      });

      const result = await response.json();

      if (result.isError) {
        const errorMessages = result.responseException.validationErrors
          .map(error => error.errorMessage)
          .join('\n');
        Alert.alert('Validation Error', errorMessages);
      }

      if (response.ok && result.statusCode === 200) {
        Alert.alert('Success', 'Component saved successfully');
        fetchComponents(token);
        setBottomSheetVisible(false);
      } else {
        Alert.alert('Error', result.message || 'Failed to save component');
      }
    } catch (error) {
      console.error('Error saving component:', error);
      Alert.alert('Error', 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  const deleteComponent = async (component) => {
    if (!component || !component.device_component_id) {
      Alert.alert("Error", "Invalid component data.");
      return;
    }

    setIsLoading(true);

    const requestBody = {
      user_device_id: device.user_device_id,
      device_component_id: component.device_component_id,
      device_component_name: component.device_component_name,
      component_id: component.component_id,
      component_pin: component.component_pin,
      is_active: 0, // Marking component as inactive (delete)
    };

    try {
      const response = await fetch('https://moonhub.moonpreneur.com/LMSService/api/IOT/AddUpdateComponent', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const result = await response.json();

      if (result.isError) {
        Alert.alert("Error", "Failed to delete component.");
      } else if (response.ok && result.statusCode === 200) {
        Alert.alert("Success", "Component deleted successfully.");
        fetchComponents(token); // Refresh the component list
      } else {
        Alert.alert("Error", result.message || "Something went wrong.");
      }
    } catch (error) {
      console.error("Error deleting component:", error);
      Alert.alert("Error", "Something went wrong.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSensorPress = (item) => {
    if (item.component_name.toLowerCase().includes("sensor")) {
      navigation.navigate('SensorControl', {
        component: item,
        device: { device_token: String(device.device_token), securityToken: securityToken },
      });
    }
  };


  return (
<View style={{ flex: 1, backgroundColor: '#f9f9f9' }}>

  <View style={{ position: 'absolute', top: 60, left: 0, right: 0, zIndex: 10 }}>

    <TouchableOpacity
      onPress={() => navigation.goBack()}
      style={styles.backbutton}
      activeOpacity={0.8}
    >
  <Image
    source={require('../images/a1.png')}
    style={styles.backIcon}
    resizeMode="contain"
  />
</TouchableOpacity>

    <Text style={{
      color: '#0f2051',
      fontSize: 32,
      fontWeight: "bold",
      textAlign: 'center',
      marginTop: 15,

    }}>
      Manage{'\n'}Components
    </Text>
  </View>


  <FlatList
  data={components}
  numColumns={2}
  keyExtractor={(item) => item.device_component_id.toString()}
  columnWrapperStyle={{ justifyContent: 'space-between' }}
  contentContainerStyle={{
    paddingHorizontal: 25,
    paddingTop: 180,
    paddingBottom: 150,
    flexGrow: 1, // ensures empty component is centered vertically
  }}
  ListEmptyComponent={() => (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', }}>
      <Text style={{ color: '#0f2051', fontSize: 22, fontWeight: '600' }}>
        No components added
      </Text>
    </View>
  )}
  renderItem={({ item }) => (
    <TouchableOpacity
      style={styles.componentCard}
      onPress={() => handleSensorPress(item)}
    >
      <View style={styles.cardHeader}>
        <MaterialIcons name="sensors" size={28} color="#0f2051" />
        <TouchableOpacity onPress={() => deleteComponent(item)}>
          <MaterialIcons name="cancel" size={20} color="#0f2051" />
        </TouchableOpacity>
      </View>

      <Text style={styles.componentName}>{item.device_component_name}</Text>
      <Text style={styles.componentPin}>Pin: {item.component_pin}</Text>

      <Switch
        value={componentStatuses[item.device_component_id] || false}
        onValueChange={() =>
          toggleComponentStatus(
            item.device_component_id,
            componentStatuses[item.device_component_id]
          )
        }
        thumbColor="#0f2051"
        trackColor={{ false: "#767577", true: "#527ff4" }}
        style={{ marginTop: 10 }}
      />
    </TouchableOpacity>
  )}
/>

  <TouchableOpacity
  onPress={() => setBottomSheetVisible(true)}
  style={{
    position: 'absolute',
    bottom: 50,
    alignSelf: 'center',
    zIndex: 10,
    backgroundColor: '#0f2051',
    paddingHorizontal: 120,
    paddingVertical: 14,
    borderRadius: 16,
    shadowColor: '#527ff4',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
  }}
>
  <Text style={{
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
    textAlign: 'center',
  }}>
    Add Component
  </Text>
</TouchableOpacity>


 
  <Modal visible={isBottomSheetVisible} animationType="fade" transparent>
  <TouchableWithoutFeedback onPress={() => {
    setBottomSheetVisible(false);
    setComponentName('');
    setSelectedType(null);
  }}>
    <View style={{
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.6)',
      justifyContent: 'flex-end'
    }}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ width: '100%' }}
        >
          <View style={{
            backgroundColor: '#f9f9f9',
            padding: 25,
            borderTopLeftRadius: 25,
            borderTopRightRadius: 25,
            elevation: 10,
          }}>
            <Text style={{
              fontSize: 20,
              color: '#0f2051',
              fontWeight: 'bold',
              marginBottom: 20,
              textAlign: 'center'
            }}>
              Select Component Type
            </Text>

            <TextInput
              style={{
                backgroundColor: '#fff',
                color: '#0f2051',
                borderRadius: 12,
                borderWidth: 1,
                borderColor: '#527ff4',
                padding: 12,
                marginBottom: 20,
                fontSize: 16
              }}
              placeholder="Component Name"
              placeholderTextColor="#527ff4"
              value={componentName}
              onChangeText={setComponentName}
            />

            <TouchableOpacity
              style={{
                backgroundColor: selectedType === 'Sensor' ? '#527ff4' : '#e0e0e0',
                paddingVertical: 12,
                borderRadius: 10,
                marginBottom: 10,
              }}
              onPress={() => setSelectedType('Sensor')}
            >
              <Text style={{
                textAlign: 'center',
                color: selectedType === 'Sensor' ? '#fff' : '#0f2051',
                fontWeight: '600'
              }}>Sensor</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                backgroundColor: selectedType === 'Toggle' ? '#527ff4' : '#e0e0e0',
                paddingVertical: 12,
                borderRadius: 10,
                marginBottom: 20
              }}
              onPress={() => setSelectedType('Toggle')}
            >
              <Text style={{
                textAlign: 'center',
                color: selectedType === 'Toggle' ? '#fff' : '#0f2051',
                fontWeight: '600'
              }}>Toggle</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={saveComponent}
              disabled={isLoading}
              style={{
                backgroundColor: '#0f2051',
                borderRadius: 12,
                paddingVertical: 14,
                alignItems: 'center'
              }}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={{ fontWeight: 'bold', color: '#fff' }}>Save</Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </TouchableWithoutFeedback>
    </View>
  </TouchableWithoutFeedback>
</Modal>
</View>

  );
};

const styles = StyleSheet.create({
  header: { fontSize: 20, fontWeight: 'bold', marginTop: 50 },
  button: { backgroundColor: 'white', width: 150, padding: 12, borderRadius: 25, alignItems: 'center', marginTop: 10, alignSelf: 'center' },
  save: { backgroundColor: '#EC8588', padding: 12, borderRadius: 15, alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#EC8588', fontSize: 16, fontWeight: 'bold' },
  saveText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  componentItem: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 8, backgroundColor: 'white', borderRadius: 20, marginBottom: 10 },
  bottomSheetContainer: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.5)' },
  bottomSheet: { backgroundColor: '#fff', padding: 20, borderTopLeftRadius: 15, borderTopRightRadius: 15 },
  bottomSheetTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, marginBottom: 10, borderRadius: 15 },
  optionButton: { backgroundColor: '#f0f0f0', padding: 10, marginBottom: 10, borderRadius: 15, alignItems: 'center' },
  selectedOption: { backgroundColor: '#4CAF50' },
  optionText: { fontSize: 16 },
  cancelButton: { backgroundColor: 'gray', padding: 12, borderRadius: 15, alignItems: 'center', marginTop: 10 },
  crossButton: { backgroundColor: 'gray', padding: 12, borderRadius: 15, alignItems: 'center', marginTop: 10 },
  cancelButtonText: { color: '#fff', fontSize: 16 },
  statusText: { fontSize: 16, marginTop: 10 },
  slider: { width: '80%', marginTop: 10 },
  backbutton: {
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
  componentCard: {
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 16,
    marginVertical: 10,
    width: '48%',
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  componentName: {
    color: '#0f2051',
    fontSize: 16,
    fontWeight: '600',
    marginTop: 10,
  },
  componentPin: {
    color: '#BBBBBB',
    fontSize: 13,
    marginTop: 4,
  },
});

export default DeviceControl;