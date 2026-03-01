import React, { useState, useEffect } from 'react';
import { 
  Image,
  View, 
  Text, 
  ScrollView, 
  StyleSheet, 
  SafeAreaView, 
  ActivityIndicator, 
  TouchableOpacity,
  Dimensions,
  Linking
} from 'react-native';

const { width } = Dimensions.get('window');


const GEONAMES_USERNAME = 'msajan'; 
const HALIFAX_LAT = '44.6488'; 
const HALIFAX_LNG = '-63.51171'; 

const EventsScreen = ({ navigation }) => {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const url = `http://api.geonames.org/findNearByWeatherJSON?lat=${HALIFAX_LAT}&lng=${HALIFAX_LNG}&username=${GEONAMES_USERNAME}`;

    fetch(url)
      .then((res) => res.json())
      .then((data) => {
        if (data.weatherObservation) {
          setWeather(data.weatherObservation);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("GeoNames Error:", err);
        setLoading(false);
      });
  }, []);

  const handleJoinPress = () => {
    Linking.openURL('https://luma.com/CollectHalifax');
  };
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.openDrawer()}>
          <Text style={styles.menuIcon}>≡</Text>
        </TouchableOpacity>
        
        <Text style={styles.headerTitle}>Events</Text>
        <View style={{ width: 32 }} /> 
      </View>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.highlightBox}>
          <Text style={styles.eyebrow}>NEXT EVENT</Text>
          <Text style={styles.highlightTitle}>Collect Demo Day</Text>
          <Text style={styles.highlightDetails}>March 15 • 6:00 PM @ Volta</Text>
          <TouchableOpacity style={styles.miniButton}>
            <Text style={styles.miniButtonText}>Set Reminder</Text>
          </TouchableOpacity>
        </View>

        
        <View style={styles.weatherBox}>
          <Text style={styles.weatherLabel}>HALIFAX WEATHER — {weather?.stationName || 'STATION'}</Text>
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : weather ? (
            <View style={styles.weatherRow}>
              <View>
                <Text style={styles.temp}>{weather.temperature}°C</Text>
                <Text style={styles.condition}>{weather.clouds || "Clear Skies"}</Text>
              </View>
              <View style={styles.weatherStats}>
                <Text style={styles.statText}>Humidity: {weather.humidity}%</Text>
                <Text style={styles.statText}>Wind: {weather.windSpeed} knots</Text>
              </View>
            </View>
          ) : (
            <Text style={styles.condition}>Weather data unavailable</Text>
          )}
        </View>

        
        <View style={styles.aboutSection}>
          <Text style={styles.sectionEyebrow}>ABOUT COLLECT</Text>
          <Text style={styles.mainTitle}>Work on what you want, not what you should.</Text>
          
          
          <View style={styles.imagePlaceholder}>
            <Image  source={require('../../assets/group.png')} style={{ width: '100%', height: '100%', borderRadius: 8 }} resizeMode="cover"/>
          </View>

          <Text style={styles.description}>
            A community of creators in Halifax, NS. Like-minded individuals who come 
            together to collaborate, create, and share their passions. 
          </Text>
          <Text style={styles.subDescription}>
             No homework, no work - just pure passion and creativity. 
          </Text>
          
          
        </View>
          <View style={styles.infoCard}>
          <Text style={styles.cardTitle}>What We Do?</Text>
          <Text style={styles.cardBody}>
            Weekly meetups, workshops, and buildathons
            Our events are designed to foster creativity and collaboration. Our sessions are a space for participants to work on personal projects, collaborate with others, or simply enjoy the creative atmosphere.
           
          </Text>
        </View>
        
        <View style={styles.infoCard}>
          <Text style={styles.cardTitle}>Who Can Come?</Text>
          <Text style={styles.cardBody}>
            Whether you're an artist, designer, developer, writer, or simply someone 
            who enjoys creative spaces, you're welcome to join us. Our community 
            thrives on diversity and the exchange of ideas.
          </Text>
        </View>

        
        <TouchableOpacity style={styles.primaryButton} onPress={handleJoinPress}>
          <Text style={styles.buttonText}>Join The Movement</Text>
        </TouchableOpacity>

        
        <View style={styles.footer}>
          <Text style={styles.footerText}>© 2026 COLLECT HALIFAX</Text>
          <Text style={styles.footerSub}>A Socratica Node ⁂</Text>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#222', 
    backgroundColor: '#000',   
  },
  menuIcon: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff', 
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff', 
  },
  scrollContent: {
    padding: 24,
  },
  
  highlightBox: {
    backgroundColor: '#40A871',
    padding: 24,
    borderRadius: 16,
    marginBottom: 16,
  },
  eyebrow: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.5,
    marginBottom: 8,
  },
  highlightTitle: {
    color: '#000',
    fontSize: 26,
    fontWeight: '900',
  },
  highlightDetails: {
    color: '#ffffff',
    fontSize: 16,
    marginTop: 6,
    fontWeight: '500',
  },
  miniButton: {
    marginTop: 16,
    alignSelf: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: '#000',
  },
  miniButtonText: {
    color: '#000',
    fontWeight: '700',
    fontSize: 14,
  },
 
  weatherBox: {
    backgroundColor: '#9D8D89',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#222',
    marginBottom: 40,
  },
  weatherLabel: {
    color: '#444',
    fontSize: 10,
    fontWeight: '800',
    marginBottom: 12,
  },
  weatherRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  temp: {
    color: '#fff',
    fontSize: 42,
    fontWeight: '700',
  },
  condition: {
    color: '#aaa',
    fontSize: 16,
    textTransform: 'capitalize',
  },
  weatherStats: {
    alignItems: 'flex-end',
  },
  statText: {
    color: '#555',
    fontSize: 12,
  },
  
  aboutSection: {
    marginBottom: 40,
  },
  sectionEyebrow: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 12,
    opacity: 0.6,
  },
  mainTitle: {
    color: '#fff',
    fontSize: 32,
    fontWeight: '800',
    lineHeight: 38,
    marginBottom: 24,
  },
  imagePlaceholder: {
    width: '100%',
    height: 200,
    backgroundColor: '#1a1a1a',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  placeholderText: {
    color: '#333',
    fontWeight: '600',
  },
  description: {
    color: '#eee',
    fontSize: 18,
    lineHeight: 28,
    marginBottom: 16,
  },
  subDescription: {
    color: '#888',
    fontSize: 16,
    lineHeight: 24,
  },
  
  infoCard: {
    backgroundColor: '#0a0a0a',
    borderLeftWidth: 2,
    borderLeftColor: '#fff',
    padding: 20,
    marginBottom: 32,
  },
  cardTitle: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 10,
  },
  cardBody: {
    color: '#ccc',
    fontSize: 15,
    lineHeight: 22,
  },
  
  primaryButton: {
    backgroundColor: '#fff',
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 20,
  },
  buttonText: {
    color: '#000',
    fontSize: 18,
    fontWeight: '800',
  },
  
  footer: {
    marginTop: 40,
    paddingBottom: 40,
    alignItems: 'center',
  },
  footerText: {
    color: '#333',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  footerSub: {
    color: '#222',
    fontSize: 10,
    marginTop: 4,
  }
});

export default EventsScreen;