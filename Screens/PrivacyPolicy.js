import React from 'react';
import { View, Text, Image, TouchableOpacity, ImageBackground, StyleSheet, Linking, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';

const PrivacyPolicyScreen = () => {
    const navigation = useNavigation();

    return (
        <View style={styles.container}>
        {/* Back Button */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <Image source={require('../images/a1.png')} style={styles.backIcon} />
          </TouchableOpacity>
        </View>
      
        {/* Title */}
        <Text style={styles.title}>Privacy Policy</Text>
      
        {/* Content Card */}
        <ScrollView style={styles.contentContainer} contentContainerStyle={styles.scrollContent}>
          <View style={styles.card}>
            <Text style={styles.text}>
              This policy is in accordance with the U.S. Children’s Online Privacy Protection Act (COPPA) and outlines our practices in the United States and Latin America regarding children’s personal information.
            </Text>
            <Text style={styles.text}>
              We’ll review this Privacy Policy from time to time to make sure it is up-to-date. If you are just a visitor, please make sure to review this Policy periodically.
            </Text>
            <Text style={styles.text}>
              If you are our registered user, we will notify you before we make changes to this Policy and give you the opportunity to review the revised Policy before you choose to continue using our services.
            </Text>
      
            {/* Website CTA */}
            <TouchableOpacity
              onPress={() => Linking.openURL('https://moonpreneur.com/resources/privacy-policy/')}
              style={styles.linkButton}
            >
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

export default PrivacyPolicyScreen;