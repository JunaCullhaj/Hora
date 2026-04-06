import React, { useEffect, useState, useRef } from 'react';
import { 
  View, 
  Text, 
  Animated, 
  StyleSheet, 
  Dimensions, 
  ActivityIndicator,
  Platform
} from 'react-native';
import { Stack } from 'expo-router';
import Svg, { Circle, Line, Rect, Text as SvgText, G } from 'react-native-svg';
import { Briefcase, Heart, Zap } from 'lucide-react-native';
import { useAuth } from '@/src/contexts/AuthContext';
import { destinyAPI } from '@/src/services/api';
import { PageWrapper } from '@/src/components/PageWrapper';
import Navbar from '@/src/components/Navbar';

const { width } = Dimensions.get('window');
const isMobile = width < 768;

const DestinyMatrix = () => {
  const { user } = useAuth();
  const [matrixData, setMatrixData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const scrollY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const fetchMatrix = async () => {
      if (!user?.birth?.date || !user?.name) { setLoading(false); return; }
      try {
        const birthDateISO = new Date(Date.UTC(user.birth.year, user.birth.month - 1, user.birth.date)).toISOString();
        const response = await destinyAPI.calculateDestinyMatrix({ name: user.name, birthDateISO });
        if (response?.data) {
          setMatrixData(response.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchMatrix();
  }, [user]);

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />
      <Navbar scrollY={scrollY} />

      <Animated.ScrollView 
        showsVerticalScrollIndicator={false}
        onScroll={Animated.event([{ nativeEvent: { contentOffset: { y: scrollY } } }], { useNativeDriver: true })}
        scrollEventThrottle={16}
      >
        <PageWrapper>
          <View style={styles.main}>
            
            {/* Header Section */}
            <View style={styles.header}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>UNIVERSAL ARCHITECTURE</Text>
              </View>
              <Text style={styles.title}>DESTINY <Text style={styles.italic}>MATRIX</Text></Text>
              <Text style={styles.subtitle}>
                Your birth code mapped onto the Arcana system.
              </Text>
            </View>

            {/* Visual Matrix Container */}
            <View style={styles.matrixWrapper}>
              {loading ? (
                <View style={styles.loadingBox}>
                  <ActivityIndicator size="large" color="#A855F7" />
                  <Text style={styles.loadingText}>DECODING_MATRIX...</Text>
                </View>
              ) : (
                <MatrixGeometry data={matrixData} />
              )}
            </View>

            {/* Stats Grid */}
            <View style={styles.metricGrid}>
              <MetricBox title="Path" val={matrixData?.lifePathNumber} />
              <MetricBox title="Soul" val={matrixData?.soulUrgeNumber} />
            </View>

            {/* Archetype Cards */}
            <View style={styles.cardList}>
              <Text style={styles.sectionHeading}>Core Archetypes</Text>
              
              <InfoCard
                icon={<Zap size={isMobile ? 22 : 28} color="#A855F7" />}
                title="Personal Portrait"
                desc={matrixData?.centerMeaning || "The central pivot of your matrix."}
              />
              <InfoCard
                icon={<Briefcase size={isMobile ? 22 : 28} color="#A855F7" />}
                title="Material Flow"
                desc={matrixData?.expressionMeaning || "Abundance flow based on lineage."}
              />
              <InfoCard
                icon={<Heart size={isMobile ? 22 : 28} color="#A855F7" />}
                title="Karmic Lessons"
                desc={matrixData?.soulUrgeMeaning || "Mastering relationship patterns."}
              />
            </View>
          </View>
        </PageWrapper>
      </Animated.ScrollView>
    </View>
  );
};

// --- SUB-COMPONENT: The SVG Geometry ---
const MatrixGeometry = ({ data }: any) => {
  if (!data?.matrixNumbers) return null;
  const { outerOctagon, innerSquare } = data.matrixNumbers;
  // Scaled for mobile vs desktop
  const svgSize = isMobile ? width - 80 : width * 0.45; 

  return (
    <View style={styles.svgContainer}>
      <Svg viewBox="0 0 500 500" style={{ width: svgSize, height: svgSize }}>
        <Line x1="100" y1="100" x2="400" y2="400" stroke="rgba(168, 85, 247, 0.2)" strokeDasharray="6, 6" />
        <Line x1="400" y1="100" x2="100" y2="400" stroke="rgba(168, 85, 247, 0.2)" strokeDasharray="6, 6" />
        
        <Rect 
            x="125" y="125" width="250" height="250" 
            fill="none" stroke="rgba(168, 85, 247, 0.4)" strokeWidth="1.5" 
            transform="rotate(45, 250, 250)" 
        />
        
        <Rect x="100" y="100" width="300" height="300" fill="none" stroke="white" strokeWidth="1" opacity="0.15" />

        <Node x={250} y={50} val={outerOctagon[0]} color="#A855F7" />
        <Node x={450} y={250} val={outerOctagon[2]} color="#A855F7" />
        <Node x={250} y={450} val={outerOctagon[4]} color="#A855F7" />
        <Node x={50} y={250} val={outerOctagon[6]} color="#A855F7" />

        <Node x={100} y={100} val={innerSquare[0]} isSmall />
        <Node x={400} y={100} val={innerSquare[1]} isSmall />
        <Node x={400} y={400} val={innerSquare[2]} isSmall />
        <Node x={100} y={400} val={innerSquare[3]} isSmall />

        <Circle cx="250" cy="250" r="45" fill="#050505" stroke="#A855F7" strokeWidth="3" />
        <SvgText x="250" y="265" textAnchor="middle" fill="white" fontSize="42" fontWeight="900">
          {data.lifePathNumber}
        </SvgText>
      </Svg>
      
      <View style={styles.lineLabels}>
        <Text style={styles.moneyLineText}>MONEY: {data.matrixNumbers.moneyLine?.join(' • ')}</Text>
        <Text style={styles.loveLineText}>LOVE: {data.matrixNumbers.loveLine?.join(' • ')}</Text>
      </View>
    </View>
  );
};

const Node = ({ x, y, val, color = "#fff", isSmall = false }: any) => (
  <G>
    <Circle cx={x} cy={y} r={isSmall ? 22 : 30} fill="#050505" stroke={color} strokeWidth={isSmall ? 1.5 : 2.5} />
    <SvgText x={x} y={y + 7} textAnchor="middle" fill="white" fontSize={isSmall ? "16" : "20"} fontWeight="900">
      {val}
    </SvgText>
  </G>
);

const MetricBox = ({ title, val }: any) => (
  <View style={styles.metricBox}>
    <Text style={styles.metricLabel}>{title}</Text>
    <Text style={styles.metricVal}>{val || '--'}</Text>
  </View>
);

const InfoCard = ({ icon, title, desc }: any) => (
  <View style={styles.infoCard}>
    <View style={styles.infoTitleRow}>
      {icon}
      <Text style={styles.infoTitle}>{title}</Text>
    </View>
    <Text style={styles.infoDesc}>{desc}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#050505' },
  main: { 
    paddingTop: isMobile ? 150 : 120, 
    paddingHorizontal: isMobile ? 20 : '10%', 
    paddingBottom: 80 
  },
  
  header: { alignItems: 'center', marginBottom: isMobile ? 30 : 50 },
  badge: { 
    borderWidth: 1, 
    borderColor: 'rgba(168, 85, 247, 0.4)', 
    backgroundColor: 'rgba(168, 85, 247, 0.1)', 
    paddingHorizontal: 12, 
    paddingVertical: 4, 
    borderRadius: 20, 
    marginBottom: 16 
  },
  badgeText: { color: '#A855F7', fontSize: 10, letterSpacing: 2, fontWeight: '900' },
  title: { fontSize: isMobile ? 32 : 56, color: '#fff', fontWeight: '900', letterSpacing: -1, textAlign: 'center' },
  italic: { fontStyle: 'italic', color: '#A855F7', fontWeight: '300' },
  subtitle: { color: '#94a3b8', textAlign: 'center', fontSize: isMobile ? 14 : 18, lineHeight: 24, marginTop: 10, maxWidth: 600 },
  
  matrixWrapper: { 
    backgroundColor: 'rgba(255,255,255,0.02)', 
    borderRadius: isMobile ? 30 : 50, 
    padding: isMobile ? 20 : 40, 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.05)',
    marginBottom: 30,
    alignItems: 'center'
  },
  loadingBox: { height: 300, justifyContent: 'center', alignItems: 'center' },
  loadingText: { color: 'rgba(168, 85, 247, 0.5)', fontSize: 12, marginTop: 15, letterSpacing: 2, fontWeight: 'bold' },
  
  svgContainer: { width: '100%', alignItems: 'center' },
  lineLabels: { marginTop: 30, flexDirection: 'column', alignItems: 'center', gap: 10 },
  moneyLineText: { color: '#A855F7', fontSize: 12, fontWeight: '900', letterSpacing: 1 },
  loveLineText: { color: '#F472B6', fontSize: 12, fontWeight: '900', letterSpacing: 1 },

  metricGrid: { flexDirection: 'row', gap: 15, marginBottom: 30 },
  metricBox: { 
    flex: 1, 
    backgroundColor: 'rgba(255,255,255,0.03)', 
    padding: isMobile ? 20 : 30, 
    borderRadius: 20, 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.05)',
    alignItems: 'center'
  },
  metricLabel: { color: '#64748b', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4, fontWeight: 'bold' },
  metricVal: { color: '#fff', fontSize: isMobile ? 32 : 48, fontWeight: '900' },

  cardList: { gap: 15, marginBottom: 60 },
  sectionHeading: { color: '#A855F7', fontSize: 13, fontWeight: '900', letterSpacing: 2, textTransform: 'uppercase', marginBottom: 10 },
  infoCard: { 
    backgroundColor: 'rgba(255,255,255,0.02)', 
    padding: isMobile ? 25 : 35, 
    borderRadius: 25, 
    borderWidth: 1, 
    borderColor: 'rgba(255,255,255,0.05)' 
  },
  infoTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  infoTitle: { color: '#fff', fontSize: isMobile ? 18 : 24, fontWeight: '800' },
  infoDesc: { color: '#94a3b8', fontSize: isMobile ? 14 : 17, lineHeight: 22, fontWeight: '400' }
});

export default DestinyMatrix;