import React, { useState } from 'react';
import { View, Text, Image, TouchableOpacity, FlatList, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { MaterialIcons } from '@expo/vector-icons';
import { createStackNavigator } from '@react-navigation/stack';

const FAQ_DATA = [
  { id: '1', question: 'What is this IoT app, and what can I do with it?', answer: 'This app allows you to manage and control IoT devices, monitor real-time data, and automate tasks for your connected devices.' },
  { id: '2', question: 'How is this app different from other IoT apps?', answer: 'It provides an intuitive interface, supports a wide range of components, and offers easy integration with popular platforms like Arduino and MicroPython.' },
  { id: '3', question: 'Who can use this app?', answer: 'Anyone interested in IoT, from hobbyists to professionals, can use the app to manage and control IoT devices.' },
  { id: '4', question: 'Do I need coding experience to use the app?', answer: 'No, the app is designed to be user-friendly and requires no coding experience to set up and use.' }
];
const Stack = createStackNavigator();

const FAQScreen = () => {
  const navigation = useNavigation();
  const [expandedId, setExpandedId] = useState(null);

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <View style={styles.container}>
    
    <View style={styles.header}>
      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
        <Image source={require('../images/a1.png')} style={styles.backIcon} />
      </TouchableOpacity>
    </View>
  
  
    <Text style={styles.title}>FAQs</Text>
  

    <FlatList
      data={FAQ_DATA}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.faqList}
      renderItem={({ item }) => (
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => toggleExpand(item.id)}
          style={styles.card}
        >
          <Text style={styles.question}>{item.question}</Text>
          {expandedId === item.id && (
            <Text style={styles.answer}>{item.answer}</Text>
          )}
          <MaterialIcons
            name={expandedId === item.id ? 'expand-less' : 'expand-more'}
            size={26}
            color="#fff"
            style={styles.expandIcon}
          />
        </TouchableOpacity>
      )}
    />
  </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9f9f9',
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    marginBottom: 10,
  },
  backButton: {
    backgroundColor: '#527ff4',
    padding: 12,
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
  title: {
    fontSize: 32,
    color: '#0f2051',
    fontWeight: 'bold',
    textAlign: 'center',
    marginVertical: 20,
  },
  faqList: {
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#fff',
    padding: 18,
    borderRadius: 16,
    marginBottom: 16,
    position: 'relative',
    borderWidth: 1,
    borderColor: '#527ff410',
    shadowColor: '#527ff4',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 5 },
    elevation: 4,
  },
  question: {
    fontSize: 18,
    color: '#0f2051',
    fontWeight: '600',
  },
  answer: {
    marginTop: 10,
    fontSize: 16,
    color: '#333',
    lineHeight: 22,
  },
  expandIcon: {
    position: 'absolute',
    right: 15,
    bottom: 18,
    color: '#527ff4',
  },
});
export default FAQScreen;