import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Path, Circle, Line, Text as SvgText } from 'react-native-svg';
import { Colors } from '@/constants/Colors';

const { width } = Dimensions.get('window');

interface DataPoint {
  label: string;
  value: number;
}

interface ResponsiveLineChartProps {
  data: DataPoint[];
  title?: string;
  height?: number;
  unit?: string;
}

export const ResponsiveLineChart: React.FC<ResponsiveLineChartProps> = ({
  data,
  title,
  height = 180,
  unit = '',
}) => {
  const chartWidth = width - 64;
  const chartHeight = height - 40;

  if (data.length === 0) {
    return (
      <View style={styles.container}>
        {title && <Text style={styles.title}>{title}</Text>}
        <Text style={styles.noData}>No trend data points recorded yet.</Text>
      </View>
    );
  }

  const maxValue = Math.max(...data.map((d) => d.value), 1.0);
  const minValue = Math.min(...data.map((d) => d.value), 0.0);
  const range = maxValue - minValue || 1;

  const stepX = data.length > 1 ? chartWidth / (data.length - 1) : chartWidth / 2;

  const points = data.map((d, i) => {
    const x = data.length > 1 ? i * stepX : chartWidth / 2;
    const y = chartHeight - ((d.value - minValue) / range) * (chartHeight - 30) - 15;
    return { x, y, ...d };
  });

  const pathD = points.reduce((acc, p, i) => {
    return i === 0 ? `M ${p.x} ${p.y}` : `${acc} L ${p.x} ${p.y}`;
  }, '');

  return (
    <View style={styles.container}>
      {title && <Text style={styles.title}>{title}</Text>}
      <Svg width={chartWidth} height={height}>
        {/* Horizontal grid lines */}
        <Line x1={0} y1={20} x2={chartWidth} y2={20} stroke="#F1F5F9" strokeWidth={1} />
        <Line x1={0} y1={chartHeight / 2} x2={chartWidth} y2={chartHeight / 2} stroke="#F1F5F9" strokeWidth={1} />
        <Line x1={0} y1={chartHeight} x2={chartWidth} y2={chartHeight} stroke="#E2E8F0" strokeWidth={1.5} />

        {/* Trend Line */}
        <Path d={pathD} fill="none" stroke={Colors.primary} strokeWidth={3} strokeLinecap="round" />

        {/* Data points */}
        {points.map((p, i) => (
          <React.Fragment key={i}>
            <Circle cx={p.x} cy={p.y} r={4.5} fill="#FFFFFF" stroke={Colors.primary} strokeWidth={2.5} />
            <SvgText
              x={p.x}
              y={chartHeight + 16}
              fontSize={10}
              fontWeight="600"
              fill="#64748B"
              textAnchor="middle"
            >
              {p.label}
            </SvgText>
          </React.Fragment>
        ))}
      </Svg>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
  },
  title: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.text.primary,
    marginBottom: 8,
  },
  noData: {
    fontSize: 12,
    color: Colors.text.muted,
    marginVertical: 16,
    textAlign: 'center',
  },
});
