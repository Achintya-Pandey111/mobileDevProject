import React from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Svg, { Rect, Text as SvgText, Line } from 'react-native-svg';
import { Colors } from '@/constants/Colors';

const { width } = Dimensions.get('window');

interface BarData {
  label: string;
  value: number;
  color?: string;
}

interface ResponsiveBarChartProps {
  data: BarData[];
  title?: string;
  height?: number;
}

export const ResponsiveBarChart: React.FC<ResponsiveBarChartProps> = ({
  data,
  title,
  height = 180,
}) => {
  const chartWidth = width - 64;
  const chartHeight = height - 40;
  const maxValue = Math.max(...data.map((d) => d.value), 5);
  const barWidth = Math.min(36, (chartWidth / data.length) * 0.6);
  const spacing = chartWidth / data.length;

  return (
    <View style={styles.container}>
      {title && <Text style={styles.title}>{title}</Text>}
      <Svg width={chartWidth} height={height}>
        {/* Baseline grid */}
        <Line
          x1={0}
          y1={chartHeight}
          x2={chartWidth}
          y2={chartHeight}
          stroke="#E2E8F0"
          strokeWidth={1.5}
        />

        {data.map((item, index) => {
          const barHeight = (item.value / maxValue) * (chartHeight - 20);
          const x = index * spacing + (spacing - barWidth) / 2;
          const y = chartHeight - barHeight;

          return (
            <React.Fragment key={index}>
              {/* Bar Value on top */}
              {item.value > 0 && (
                <SvgText
                  x={x + barWidth / 2}
                  y={y - 5}
                  fontSize={10}
                  fontWeight="bold"
                  fill="#475569"
                  textAnchor="middle"
                >
                  {item.value}
                </SvgText>
              )}
              {/* Bar Rect */}
              <Rect
                x={x}
                y={y}
                width={barWidth}
                height={Math.max(barHeight, 2)}
                rx={4}
                fill={item.color || Colors.primary}
              />
              {/* Label below bar */}
              <SvgText
                x={x + barWidth / 2}
                y={chartHeight + 16}
                fontSize={10}
                fontWeight="600"
                fill="#64748B"
                textAnchor="middle"
              >
                {item.label}
              </SvgText>
            </React.Fragment>
          );
        })}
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
});
