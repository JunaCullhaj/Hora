import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

interface HumanDesignChartProps {
  hdData: any;
}

const HumanDesignChart = ({ hdData }: HumanDesignChartProps) => {
  if (!hdData) {
    return (
      <View style={styles.container}>
        <Text style={styles.text}>Loading chart...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.chartContainer}>
        <Text style={styles.label}>Type System</Text>
        <Text style={styles.value}>{hdData.type || 'N/A'}</Text>

        <Text style={styles.label}>Authority</Text>
        <Text style={styles.value}>{hdData.authority || 'N/A'}</Text>

        <Text style={styles.label}>Strategy</Text>
        <Text style={styles.value}>{hdData.strategy || 'N/A'}</Text>

        {hdData.profile && (
          <>
            <Text style={styles.label}>Profile</Text>
            <Text style={styles.value}>{hdData.profile}</Text>
          </>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  chartContainer: {
    padding: 16,
    backgroundColor: 'rgba(34, 211, 238, 0.05)',
    borderRadius: 12,
    marginVertical: 8,
  },
  label: {
    color: '#94a3b8',
    fontSize: 12,
    marginTop: 12,
    marginBottom: 4,
  },
  value: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  text: {
    color: '#94a3b8',
    textAlign: 'center',
  },
});

export default HumanDesignChart;
