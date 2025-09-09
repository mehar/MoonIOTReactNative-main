import React from 'react';
import { View, Text, Image, TouchableOpacity, FlatList, ImageBackground, StyleSheet } from 'react-native';
import { createStackNavigator } from '@react-navigation/stack';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from "@expo/vector-icons";


import Profile from './Profile';
import AboutUs from './AboutUs';
import PrivacyPolicy from './PrivacyPolicy';
import FAQ from './FAQ';



const SETTINGS_OPTIONS = [
  { id: '1', title: 'Profile', icon: 'person', screen: 'Profile' },
  { id: '2', title: 'About Us', icon: 'groups', screen: 'AboutUs' },
  { id: '3', title: 'Privacy Policy', icon: 'policy', screen: 'PrivacyPolicy' },
  { id: '4', title: 'FAQ', icon: 'question-answer', screen: 'FAQ' },
];


const SettingsScreen = () => {
  const navigation = useNavigation();

  return (
  <View style={styles.container}>

     <Text style={styles.title}>Settings</Text>
 


    <FlatList
      data={SETTINGS_OPTIONS}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.flatListContainer}
      renderItem={({ item }) => (
        <TouchableOpacity
          style={styles.optionButton}
          onPress={() => navigation.navigate(item.screen)}
          activeOpacity={0.8}
        >
          <View style={styles.optionContent}>
            <View style={styles.iconWrapper}>
              <MaterialIcons name={item.icon} size={22} color="#527ff4" />
            </View>
            <Text style={styles.optionText}>{item.title}</Text>
          </View>
          <MaterialIcons name="keyboard-arrow-right" size={24} color="#0f2051" />
        </TouchableOpacity>
      )}
    />

    <View style={styles.separator} />

    <TouchableOpacity
      onPress={async () => {
        await AsyncStorage.clear();
        navigation.navigate('LogIn');
      }}
      style={styles.logoutButton}
      activeOpacity={0.8}
    >
      <View style={styles.optionContent}>
        <View style={styles.iconWrapper}>
          <MaterialIcons name="logout" size={22} color="#f96d6d" />
        </View>
        <Text style={[styles.optionText, { color: '#f96d6d' }]}>Logout</Text>
      </View>
      <MaterialIcons name="keyboard-arrow-right" size={24} color="#f96d6d" />
    </TouchableOpacity>

  </View>

  );
};


const Stack = createStackNavigator();

const SettingsStack = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="SettingsMain" component={SettingsScreen} />
      <Stack.Screen name="Profile" component={Profile} />
      <Stack.Screen name="AboutUs" component={AboutUs} />
      <Stack.Screen name="PrivacyPolicy" component={PrivacyPolicy} />
      <Stack.Screen name="FAQ" component={FAQ} />
    </Stack.Navigator>
  );
};

export default SettingsStack;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9f9f9',
    paddingHorizontal: 20,
    paddingTop: 100,
  },

  title: {
    fontSize: 35,
    color: '#0f2051',
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 60,
  },

  flatListContainer: {
    paddingBottom: 10,
  },

  optionButton: {
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingVertical: 15,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },

  optionContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  iconWrapper: {
    backgroundColor: '#e2edff',
    padding: 10,
    borderRadius: 14,
    marginRight: 15,
  },

  optionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0f2051',
  },

  separator: {
    height: 1,
    backgroundColor: '#ccc',
    marginVertical: 20,
  },

  logoutButton: {
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingVertical: 15,
    paddingHorizontal: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 200,
    borderWidth: 1,
    borderColor: '#f96d6d',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
});
