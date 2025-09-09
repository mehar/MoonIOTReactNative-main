import React, { useEffect, useState } from 'react';
import { View, TextInput, Switch, ActivityIndicator, TouchableOpacity, Image, ImageBackground, Text, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const SensorControl = ({ route }) => {
    const navigation = useNavigation();
    const { component, device } = route.params;

    const [desc, setDesc] = useState('');
    const [text, setText] = useState('');
    const [isEnabled, setIsEnabled] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchComponentDetails();
    }, []);

    const fetchComponentDetails = async () => {
        try {
            const apiUrl = `https://moonhub.moonpreneur.com/LMSService/api/IOTDevice/GetComponentStatus?device_component_id=${component.device_component_id}&device_token=${device.device_token}`;
            console.log("Fetching Data from:", apiUrl);
            console.log(component.device_component_id);
            console.log(device.device_token);

            const response = await fetch(apiUrl, {
                method: 'GET',
                headers: {
                    'user-token': device.securityToken,
                    'device-token': device.device_token,
                },
            });

            if (response.ok) {
                const data = await response.json();
                console.log("Fetched Data:", data);

                if (data.result && data.result.length > 0) {
                    const componentData = data.result[0];

                    setDesc(componentData.component_desc || '');
                    setText(componentData.component_text || '');
                    setIsEnabled(componentData.device_status === "True");
                }
            } else {
                console.error("Error fetching component details:", response.status);
            }
        } catch (error) {
            console.error("Error fetching data:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        const newStatus = isEnabled ? true : false;

        const requestBody = {
            device_component_id: String(component.device_component_id),
            device_token: String(device.device_token),
            status: newStatus,
            component_desc: desc,
            component_text: text,
        };

        console.log("Update Request:", JSON.stringify(requestBody));

        try {
            const response = await fetch('https://moonhub.moonpreneur.com/LMSService/api/IOTDevice/UpdateComponentStatus', {
                method: 'POST',
                headers: {
                    'user-token': device.securityToken,
                    'device-token': device.device_token,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(requestBody),
            });

            if (response.ok) {
                console.log("Component updated successfully");
                navigation.goBack();
            } else {
                console.error('Error updating sensor:', response.status);
            }
        } catch (error) {
            console.error('Error:', error);
        }
    };

    return (
        <ImageBackground source={require('../images/chs.png')} style={{ width: '100%', height: '100%' }}>
            <View style={{ flex: 1, backgroundColor: '#121212' }}>
  {/* Header Row */}
  <View style={{ flexDirection: 'row', paddingHorizontal: 20, paddingTop: 50, alignItems: 'center' }}>
    <TouchableOpacity
      onPress={() => navigation.goBack()}
      style={{
        padding: 12,
        borderRadius: 12,
        backgroundColor: '#FFB86C',
        borderWidth: 1,
        borderColor: '#FFB86C',
        backgroundColor: '#FFB86C',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 6,
        elevation: 10,
      }}
    >
      <Image
        source={require('../images/a1.png')}
        style={{ width: 20, height: 15,}}
      />
    </TouchableOpacity>
  </View>

  {/* Header Text */}
  <Text style={{
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFB86C',
    textAlign: 'center',
    marginTop: 30,
    marginBottom: 10,
  }}>
    r
  </Text>

  {/* Body */}
  {loading ? (
    <ActivityIndicator size="large" color="#FFB86C" style={{ marginTop: 100 }} />
  ) : (
    <View style={{ padding: 24 }}>
      {/* Description */}
      <Text style={styles.statusText}>Component Description:</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter description"
        placeholderTextColor="#999"
        value={desc}
        onChangeText={setDesc}
      />

      {/* Text */}
      <Text style={styles.statusText}>Component Text:</Text>
      <TextInput
        style={styles.input}
        placeholder="Enter component text"
        placeholderTextColor="#999"
        value={text}
        onChangeText={setText}
      />

      {/* Status Toggle */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginVertical: 20 }}>
        <Text style={styles.statusText}>Status:</Text>
        <Switch
          value={isEnabled}
          onValueChange={() => setIsEnabled((prev) => !prev)}
          thumbColor="#FFB86C"
          trackColor={{ false: '#555', true: '#FFDDAC' }}
        />
      </View>

      {/* Buttons */}
      <TouchableOpacity
        style={{
          backgroundColor: '#FFB86C',
          paddingVertical: 14,
          borderRadius: 14,
          alignItems: 'center',
          marginBottom: 12,
          marginTop: 30,
          shadowColor: '#FFB86C',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.4,
          shadowRadius: 8,
          elevation: 8,
        }}
        onPress={handleSave}
      >
        <Text style={{ fontWeight: 'bold', color: '#000', fontSize: 16 }}>Save</Text>
      </TouchableOpacity>

      {/* <TouchableOpacity
        style={{
          backgroundColor: '#2a2a2a',
          paddingVertical: 14,
          borderRadius: 14,
          alignItems: 'center',
          borderColor: '#444',
          borderWidth: 1,
        }}
        onPress={() => navigation.goBack()}
      >
        <Text style={{ color: '#ccc', fontSize: 15 }}>Cancel</Text>
      </TouchableOpacity> */}
    </View>
  )}
</View>
        </ImageBackground>
    );
};

const styles = StyleSheet.create({
    header: { fontSize: 35, fontWeight: 'bold', color: 'white', textAlign: 'center', marginBottom: 20 },
    input: { borderWidth: 1, borderColor: '#333', padding: 12, marginBottom: 10, borderRadius: 12, backgroundColor: '#1f1f1f', color: '#fff',fontSize: 16, },
    save: { backgroundColor: 'white', padding: 12, borderRadius: 25, alignItems: 'center', marginTop: 10 },
    saveText: { color: '#EC8588', fontSize: 16, fontWeight: 'bold' },
    // cancelButton: { backgroundColor: 'gray', padding: 12, borderRadius: 25, alignItems: 'center', marginTop: 10 },
    // cancelButtonText: { color: '#fff', fontSize: 16 },
    statusText: { fontSize: 16, marginTop: 14, fontWeight: 'bold', marginBottom: 6, color: '#ccc', fontWeight: '500', },
    crossButton: { paddingHorizontal: 10, paddingVertical: 13, borderRadius: 10, marginTop: 30, backgroundColor: '#d1a0a7' },
});

export default SensorControl;
