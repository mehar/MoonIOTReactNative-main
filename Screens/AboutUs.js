import React from 'react';
import { View, Text, Image, TouchableOpacity, ImageBackground, StyleSheet, Linking, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const AboutUsScreen = () => {
    const navigation = useNavigation();

    return (
        <View style={styles.container}>
        
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Image source={require('../images/a1.png')} style={styles.backIcon} />
          </TouchableOpacity>
        </View>
      
        
        <Text style={styles.title}>About Us</Text>
      
        
        <ScrollView style={styles.contentContainer} contentContainerStyle={styles.scrollContent}>
          <View style={styles.card}>
            <Text style={styles.text}>
              Moonpreneur was founded in 2020 to bridge the gap in the traditional education system and prepare children for college admissions and the future workplace.
            </Text>
            <Text style={styles.text}>
              K-12 education does not include teaching innovation and entrepreneurship, leaving students unaware of their passions until later in life.
            </Text>
            <Text style={styles.text}>
              The conventional education system is therefore not adequately preparing students for the future. Moonpreneur Inc is addressing this gap by kindling an innovative and entrepreneurial spirit in children.
            </Text>
            <Text style={styles.text}>
              It leverages that instinctive human spirit for entrepreneurship to create a learning environment for 7-16-year-olds in Tech, STEM, and soft-skills.
            </Text>
      
            <TouchableOpacity onPress={() => Linking.openURL('https://moonpreneur.com/home/about-us')} style={styles.linkButton}>
              <Text style={styles.linkText}>Visit Moonpreneur Website</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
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
    marginBottom: 20,
  },

  backButton: {
    backgroundColor: '#527ff4', 
    padding: 10,
    borderRadius: 12,
    alignSelf: 'flex-start',
    shadowColor: '#0f2051',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
    elevation: 5,
  },

  backIcon: {
    width: 20,
    height: 15,
    resizeMode: 'contain',
    tintColor: '#fff', 
  },

  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0f2051', 
    textAlign: 'center',
    marginBottom: 20,
  },

  contentContainer: {
    flex: 1,
  },

  scrollContent: {
    paddingBottom: 30,
  },

  card: {
    backgroundColor: '#fff', 
    borderRadius: 20,
    padding: 20,
    shadowColor: '#0f2051',
    shadowOpacity: 0.1,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },

  text: {
    color: '#0f2051',  
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 16,
    fontWeight: '400',
  },

  linkButton: {
    backgroundColor: '#527ff4', 
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignSelf: 'center',
    marginTop: 20,
    shadowColor: '#0f2051',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },

  linkText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default AboutUsScreen;