import React from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { colors, spacing } from '../theme';

interface ProgressDotsProps {
  total: number;
  current: number;
  size?: number;
  gap?: number;
}

export const ProgressDots: React.FC<ProgressDotsProps> = ({
  total,
  current,
  size = 8,
  gap = 8,
}) => {
  return (
    <View style={[styles.container, { gap }]}>
      {Array.from({ length: total }).map((_, index) => (
        <View
          key={index}
          style={[
            styles.dot,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: index === current ? colors.primary : colors.surfaceLight,
            },
          ]}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    // Animation handled via state
  },
});
