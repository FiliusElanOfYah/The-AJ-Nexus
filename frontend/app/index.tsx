import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Linking,
  Alert,
  Image,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as WebBrowser from 'expo-web-browser';

const { height } = Dimensions.get('window');

export default function Index() {
  const [isRedirectingTop, setIsRedirectingTop] = useState(false);
  const [isRedirectingBottom, setIsRedirectingBottom] = useState(false);

  const openTopLink = async () => {
    setIsRedirectingTop(true);
    const topUrl = 'https://banned.video/';
    
    try {
      await Linking.openURL(topUrl);
    } catch (error) {
      try {
        await WebBrowser.openBrowserAsync(topUrl, {
          presentationStyle: WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN,
          controlsColor: '#8B0000',
        });
      } catch (fallbackError) {
        Alert.alert(
          'Link Available',
          'Visit: banned.video',
          [{ text: 'OK' }]
        );
      }
    }
    setIsRedirectingTop(false);
  };

  const openBottomLink = async () => {
    setIsRedirectingBottom(true);
    const bottomUrl = 'https://thealexjonesstore.com/madmaxworld';
    
    try {
      await Linking.openURL(bottomUrl);
    } catch (error) {
      try {
        await WebBrowser.openBrowserAsync(bottomUrl, {
          presentationStyle: WebBrowser.WebBrowserPresentationStyle.FULL_SCREEN,
          controlsColor: '#8B0000',
        });
      } catch (fallbackError) {
        Alert.alert(
          'Link Available',
          'Visit: thealexjonesstore.com/madmaxworld',
          [{ text: 'OK' }]
        );
      }
    }
    setIsRedirectingBottom(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1e3a8a" />
      
      <View style={styles.content}>
        {/* Top Section - Truth Above Polls - 2/5 down (40%) */}
        <View style={[styles.sectionContainer, { top: height * 0.15 }]}>
          <Text style={styles.headerText}>TRUTH ABOVE POLLS</Text>
          <TouchableOpacity 
            style={styles.logoContainer}
            onPress={openTopLink}
            activeOpacity={0.8}
            disabled={isRedirectingTop}
          >
            <Image 
              source={require('../assets/images/infowars-logo.jpg')} 
              style={styles.logoImage}
              resizeMode="contain"
            />
            {isRedirectingTop && (
              <View style={styles.loadingOverlay}>
                <Text style={styles.loadingText}>Opening...</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Bottom Section - Nutritional Wholes - 4/5 down (80%) */}
        <View style={[styles.sectionContainer, { top: height * 0.6 }]}>
          <Text style={styles.headerText}>NUTRITIONAL WHOLES</Text>
          <TouchableOpacity 
            style={styles.logoContainer}
            onPress={openBottomLink}
            activeOpacity={0.8}
            disabled={isRedirectingBottom}
          >
            <Image 
              source={require('../assets/images/vip-club-logo.png')} 
              style={styles.logoImage}
              resizeMode="contain"
            />
            {isRedirectingBottom && (
              <View style={styles.loadingOverlay}>
                <Text style={styles.loadingText}>Opening...</Text>
              </View>
            )}
          </TouchableOpacity>
        </View>

        {/* Footer Info */}
        <View style={styles.footerContainer}>
          <Text style={styles.footerText}>InfoWars Portal</Text>
          <Text style={styles.footerSubtext}>Tomorrow's News Today</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1e3a8a', // Navy Blue
  },
  content: {
    flex: 1,
    position: 'relative',
  },
  sectionContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  headerText: {
    fontSize: 24,
    fontWeight: '900',
    color: '#8B0000', // Dark Crimson Red
    letterSpacing: 3,
    textAlign: 'center',
    marginBottom: 20,
    textShadowColor: 'rgba(139, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 4,
  },
  logoContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: 20,
    padding: 20,
    borderWidth: 2,
    borderColor: '#8B0000',
    shadowColor: '#8B0000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    position: 'relative',
  },
  logoImage: {
    width: 200,
    height: 100,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(139, 0, 0, 0.8)',
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  footerContainer: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 16,
    color: '#8B0000',
    fontWeight: '700',
    letterSpacing: 2,
  },
  footerSubtext: {
    fontSize: 12,
    color: '#B0C4DE', // Light Steel Blue
    fontWeight: '400',
    marginTop: 4,
    letterSpacing: 1,
  },
});