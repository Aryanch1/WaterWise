import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { palette } from './theme';
/**
 * WaterWise mark: a droplet. Also the refresh motif: the droplet
 * stretches and fills with aqua as you pull or while a refresh runs.
 * `fill` is 0 to 1 — how much of the droplet is filled with aqua.
 */
export function DropletMark({ size = 44, fill = 0 }: { size?: number; fill?: number }) {
  const level = Math.min(1, Math.max(0, fill));
  // Fill line inside the droplet: y from 38 (empty) up to 16 (full) in a 48 viewBox.
  const fillY = 38 - level * 22;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} viewBox="0 0 48 48">
        <Path
          d="M24 4 C24 4 10 22 10 30 a14 14 0 0 0 28 0 C38 22 24 4 24 4 Z"
          fill={palette.aquaSoft}
          stroke={palette.teal}
          strokeWidth={3}
          strokeLinejoin="round"
        />
        {level > 0 ? (
          <Path
            d={`M11 30 a13.2 13.2 0 0 0 26 0 L37 ${fillY} q-3.25 -2.4 -6.5 0 q-3.25 2.4 -6.5 0 q-3.25 -2.4 -6.5 0 q-3.25 2.4 -6.5 0 L11 ${fillY} Z`}
            fill={palette.aqua}
          />
        ) : null}
        <Circle cx={19} cy={31} r={2.4} fill="#FFFFFF" opacity={0.85} />
      </Svg>
    </View>
  );
}
export const CareCircleMark = DropletMark;
