import React, { useEffect } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TouchableOpacity, 
  Linking, 
  SafeAreaView, 
  ImageBackground, 
  Dimensions 
} from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withTiming, 
  withDelay, 
  useAnimatedScrollHandler,
} from 'react-native-reanimated';
import { useIsFocused } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

const Dashboard = ({ navigation }) => {
  const isFocused = useIsFocused();
  const scrollY = useSharedValue(0);
  const contentOpacity = useSharedValue(0);
  const contentTranslateY = useSharedValue(120);

  useEffect(() => {
    if (isFocused) {
      
      contentOpacity.value = withDelay(
        1000, 
        withTiming(1, { duration: 900 })
      );
      contentTranslateY.value = withDelay(
        1000, 
        withTiming(0, { duration: 900 })
      );
    } else {
      
      contentOpacity.value = 0;
      contentTranslateY.value = 120;
    }
  }, [isFocused]);

  const scrollHandler = useAnimatedScrollHandler((event) => {
    scrollY.value = event.contentOffset.y;
  });

  const animatedContentStyle = useAnimatedStyle(() => {
    return {
      opacity: contentOpacity.value,
      transform: [{ translateY: contentTranslateY.value }]
    };
  });

  return (
    <View style={styles.container}>
      <ImageBackground 
        source={require('../../assets/Collect_BG.jpg')} 
        style={styles.fixedBackground}
        resizeMode="cover"
      >
        <SafeAreaView style={styles.safeArea}>
          <TouchableOpacity 
            style={styles.menuButton} 
            onPress={() => navigation.openDrawer()}
          >
            <Text style={styles.menuIcon}>≡</Text>
          </TouchableOpacity>

          <Animated.ScrollView 
            onScroll={scrollHandler}
            scrollEventThrottle={16}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
          >
            <View style={styles.spacer} />

            <Animated.View style={[styles.mainContent, animatedContentStyle]}>
              
              <View style={styles.separatedBox}>
                <Text style={styles.heroEyebrow}>THE MOVEMENT</Text>
                <Text style={styles.mainTitle}>Halifax’s home for the obsessed.</Text>
                <Text style={styles.mainParagraph}>
                  We are a tight-knit collective of builders, artists, and engineers. 
                  Collect is a sanctuary from the daily grind—a place where pure 
                  curiosity outranks external pressure.
                </Text>
              </View>

              <View style={styles.separatedBox}>
                <Text style={styles.cardEyebrow}>WHAT WE BUILD</Text>
                <Text style={styles.cardTitle}>Sprint, Build, Demo.</Text>
                <Text style={styles.cardBody}>
                  From deep-dive workshops to high-intensity buildathons, we provide the 
                  infrastructure for your best work. Our sessions are built for deep 
                  focus and radical collaboration.
                </Text>
                <Text style={[styles.cardBody, { marginTop: 10, color: '#00FF41', fontWeight: '800' }]}>
                  Pure passion. Zero homework.
                </Text>
              </View>

              <View style={styles.separatedBox}>
                <Text style={styles.cardEyebrow}>WHO CAN COME?</Text>
                <Text style={styles.cardTitle}>Open to all creators in Halifax</Text>
                <Text style={styles.cardBody}>
                  Whether you're an artist, designer, developer, writer, or simply someone who enjoys creative spaces, you're welcome to join us. Our community thrives on diversity and the exchange of ideas. Come as you are, bring your projects, and be ready to collaborate and share your passion with others.
                </Text>
                <Text style={[styles.cardBody, { marginTop: 10, color: '#00FF41', fontWeight: '800' }]}>
                  Pure passion. Zero homework.
                </Text>
              </View>

              <View style={[styles.separatedBox, styles.ctaBox]}>
                <Text style={styles.ctaText}>Ready to start building?</Text>
                
                <TouchableOpacity 
                  style={styles.primaryButton} 
                  onPress={() => Linking.openURL('https://luma.com/CollectHalifax')}
                >
                  <Text style={styles.buttonText}>JOIN THE MOVEMENT</Text>
                </TouchableOpacity>

                <TouchableOpacity 
                  style={styles.secondaryButton} 
                  onPress={() => Linking.openURL('https://www.collecthalifax.org/demo-day')}
                >
                  <Text style={styles.secondaryButtonText}>BROWSE DEMO DAY</Text>
                </TouchableOpacity>
              </View>
                <View style={[styles.separatedBox, styles.contactBox]}>
                <View style={styles.contactHeaderContainer}>
                    <Text style={styles.contactHeader}>Get in Touch</Text>
                    <View style={styles.headerUnderline} />
                </View>
                
                <Text style={styles.contactTitle}>Have more questions?</Text>
                <Text style={styles.contactSubtext}>Whatever it is, we'd love to hear from you.</Text>
                
                <View style={styles.socialIconsContainer}>
                    <TouchableOpacity onPress={() => Linking.openURL('https://x.com/collecthalifax')}>
                    <Ionicons name="logo-twitter" size={32} color="#fff" />
                    </TouchableOpacity>
                    
                    <TouchableOpacity onPress={() => Linking.openURL('https://www.instagram.com/collecthalifax/')}>
                    <Ionicons name="logo-instagram" size={32} color="#fff" />
                    </TouchableOpacity>
                    
                    <TouchableOpacity onPress={() => Linking.openURL('https://www.linkedin.com/company/collecthalifax/')}>
                    <Ionicons name="logo-linkedin" size={32} color="#fff" />
                    </TouchableOpacity>
                </View>
                </View>
              <View style={styles.footer}>
                <Text style={styles.footerText}>COLLECT. HALIFAX</Text>
                <Text style={styles.footerSub}>A Socratica Node ⁂</Text>
              </View>
            </Animated.View>
          </Animated.ScrollView>
        </SafeAreaView>
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  fixedBackground: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  safeArea: {
    flex: 1,
  },
  menuButton: {
    padding: 20,
    zIndex: 10,
  },
  menuIcon: {
    color: '#000',
    fontSize: 32,
    fontWeight: 'bold',
  },
  scrollContent: {
    paddingBottom: 60,
  },
  spacer: {
    height: SCREEN_HEIGHT * 0.48,
  },
  mainContent: {
    paddingHorizontal: 20,
  },
  separatedBox: {
    backgroundColor: 'rgba(0, 0, 0, 0.94)',
    borderRadius: 2,
    padding: 24,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    elevation: 10,
  },
  heroEyebrow: {
    color: '#00FF41',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 4,
    marginBottom: 12,
  },
  mainTitle: {
    color: '#fff',
    fontSize: 28,
    fontWeight: '900',
    lineHeight: 34,
    marginBottom: 20,
  },
  mainParagraph: {
    color: '#eee',
    fontSize: 17,
    lineHeight: 28,
  },
  cardEyebrow: {
    color: '#00FF41',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 3,
    marginBottom: 8,
  },
  cardTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '800',
    marginBottom: 12,
  },
  cardBody: {
    color: '#aaa',
    fontSize: 15,
    lineHeight: 24,
  },
  ctaBox: {
    alignItems: 'center',
  },
  ctaText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 24,
  },
  primaryButton: {
    backgroundColor: '#fff',
    width: '100%',
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 2,
    marginBottom: 12,
  },
  buttonText: {
    color: '#000',
    fontWeight: '900',
    letterSpacing: 2,
  },
  secondaryButton: {
    backgroundColor: 'transparent',
    width: '100%',
    height: 60,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 2,
    borderWidth: 1,
    borderColor: '#555',
  },
  secondaryButtonText: {
    color: '#fff',
    fontWeight: '800',
    letterSpacing: 1,
  },
  footer: {
    marginTop: 20,
    alignItems: 'center',
  },
  footerText: {
    color: '#333',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
  },
  footerSub: {
    color: '#111',
    fontSize: 10,
    marginTop: 4,
  },
  contactBox: {
    alignItems: 'center',
    paddingVertical: 50,
    backgroundColor: 'rgba(0, 0, 0, 0.94)',
    borderRadius: 2,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
  },
  contactHeaderContainer: {
    alignItems: 'center',
    marginBottom: 35,
  },
  contactHeader: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 1,
  },
  headerUnderline: {
    height: 3,
    width: 60,
    backgroundColor: '#00FF41',
    marginTop: 6,
  },
  contactTitle: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '900',
    textAlign: 'center',
    marginBottom: 15,
    paddingHorizontal: 10,
  },
  contactSubtext: {
    color: '#fff',
    fontSize: 18,
    textAlign: 'center',
    marginBottom: 40,
    fontWeight: '500',
    lineHeight: 24,
  },
  socialIconsContainer: {
    flexDirection: 'row',
    width: '80%',
    justifyContent: 'space-around',
    marginTop: 10,
  },
});
export default Dashboard;