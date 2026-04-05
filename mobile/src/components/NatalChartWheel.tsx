import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';

interface Planet {
  name: string;
  sign: string;
  deg?: string;
  el?: string;
  icon?: React.ReactNode;
  full_degree?: number;
  degree?: number;
}

interface House {
  id: number;
  sign: string;
  area: string;
}

interface Ascendant {
  sign: string;
  longitude?: number;
}

interface NatalChartWheelProps {
  planets?: Planet[];
  houses?: House[];
  ascendant?: Ascendant | null;
}

const NatalChartWheel = ({ planets = [], houses = [], ascendant }: NatalChartWheelProps) => {
  // Calculate zodiac degree positioning
  const zodiacSigns = ['Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
    'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'];
  
  const glyph = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];

  return (
    <View style={styles.container}>
      {/* NATAL WHEEL */}
      <View style={styles.wheelWrapper}>
        <View style={styles.wheel}>
          {/* Outer ring - Zodiac signs */}
          <View style={styles.zodiacRing}>
            <Text style={styles.zodiacLabel}>
              {glyph.map((g, i) => `${g}`).join(' • ')}
            </Text>
          </View>

          {/* Inner circle */}
          <View style={styles.innerCircle}>
            {/* Ascendant indicator */}
            {ascendant && (
              <View style={styles.ascendantBadge}>
                <Text style={styles.ascendantText}>
                  ☌ {ascendant.sign}
                </Text>
              </View>
            )}
            
            <Text style={styles.wheelText}>Natal Chart</Text>
          </View>
        </View>
      </View>

      {/* PLANET LIST */}
      {planets && planets.length > 0 && (
        <View style={styles.planetList}>
          <Text style={styles.listTitle}>Placements ({planets.length})</Text>
          {planets.map((planet, idx) => (
            <View key={`${planet.name}-${idx}`} style={styles.planetRow}>
              <Text style={styles.planetName}>{planet.name}</Text>
              <Text style={styles.planetSign}>{planet.sign}</Text>
              {planet.degree !== undefined && (
                <Text style={styles.planetDegree}>
                  {Math.floor((planet.full_degree || planet.degree || 0) % 30)}°
                </Text>
              )}
            </View>
          ))}
        </View>
      )}

      {/* HOUSES LIST */}
      {houses && houses.length > 0 && (
        <View style={styles.houseList}>
          <Text style={styles.listTitle}>Houses ({houses.length})</Text>
          {houses.map((house) => (
            <View key={`house-${house.id}`} style={styles.houseRow}>
              <Text style={styles.houseNum}>{house.id}H</Text>
              <Text style={styles.houseSign}>{house.sign}</Text>
              <Text style={styles.houseArea}>{house.area}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    width: '100%',
    gap: 20,
  },
  wheelWrapper: {
    alignItems: 'center',
    width: '100%',
  },
  wheel: {
    width: 260,
    height: 260,
    borderWidth: 2,
    borderColor: '#22d3ee',
    borderRadius: 130,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(34, 211, 238, 0.03)',
    position: 'relative',
    overflow: 'hidden',
  },
  zodiacRing: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 130,
  },
  zodiacLabel: {
    color: '#22d3ee',
    fontSize: 9,
    textAlign: 'center',
    opacity: 0.6,
  },
  innerCircle: {
    width: 180,
    height: 180,
    borderWidth: 1,
    borderColor: 'rgba(34, 211, 238, 0.3)',
    borderRadius: 90,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(34, 211, 238, 0.02)',
  },
  wheelText: {
    color: '#64748b',
    fontSize: 12,
    fontWeight: '600',
  },
  ascendantBadge: {
    position: 'absolute',
    top: -40,
    backgroundColor: 'rgba(245, 158, 11, 0.15)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(245, 158, 11, 0.4)',
  },
  ascendantText: {
    color: '#f59e0b',
    fontSize: 11,
    fontWeight: '600',
  },
  planetList: {
    width: '100%',
    backgroundColor: 'rgba(34, 211, 238, 0.05)',
    borderRadius: 12,
    padding: 12,
  },
  listTitle: {
    color: '#22d3ee',
    fontSize: 11,
    fontWeight: '600',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  planetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  planetName: {
    color: 'white',
    fontSize: 12,
    flex: 1,
  },
  planetSign: {
    color: '#94a3b8',
    fontSize: 12,
    flex: 1,
    textAlign: 'center',
  },
  planetDegree: {
    color: '#f59e0b',
    fontSize: 12,
    flex: 1,
    textAlign: 'right',
  },
  houseList: {
    width: '100%',
    backgroundColor: 'rgba(34, 211, 238, 0.05)',
    borderRadius: 12,
    padding: 12,
  },
  houseRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.05)',
  },
  houseNum: {
    color: '#22d3ee',
    fontSize: 12,
    fontWeight: '600',
    width: 40,
  },
  houseSign: {
    color: 'white',
    fontSize: 12,
    flex: 1,
    textAlign: 'center',
  },
  houseArea: {
    color: '#94a3b8',
    fontSize: 11,
    flex: 1,
    textAlign: 'right',
  },
});

export default NatalChartWheel;
