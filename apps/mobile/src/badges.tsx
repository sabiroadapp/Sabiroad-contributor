import { ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

export type BadgeLook = { icon: IconName; vehicle: string; bg: string; fg: string; ring: string };

// One badge per level. Levels beyond the last one keep the top badge.
export const BADGE_LOOKS: BadgeLook[] = [
  { icon: 'motorbike', vehicle: 'Okada', bg: '#FFF3E8', fg: '#FF6B00', ring: '#FFB27A' },
  { icon: 'rickshaw', vehicle: 'Keke', bg: '#FF6B00', fg: '#111111', ring: '#111111' },
  { icon: 'bus', vehicle: 'Bus', bg: '#2563EB', fg: '#FFFFFF', ring: '#93B4F8' },
  { icon: 'steering', vehicle: 'Steering wheel', bg: '#111111', fg: '#FF6B00', ring: '#F5B301' },
];

export function badgeFor(level: number): BadgeLook {
  const i = Math.min(Math.max(Math.round(level), 1), BADGE_LOOKS.length) - 1;
  return BADGE_LOOKS[i];
}

type Props = {
  level: number;
  size?: number;
  locked?: boolean;
};

export function LevelBadge({ level, size = 72, locked = false }: Props) {
  const look = badgeFor(level);
  const ring = Math.max(3, Math.round(size * 0.07));
  return (
    <View
      accessible
      accessibilityLabel={`Level ${level} badge, ${look.vehicle}${locked ? ', locked' : ''}`}
      style={[
        styles.badge,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: ring,
          backgroundColor: locked ? '#F3F4F6' : look.bg,
          borderColor: locked ? '#E5E7EB' : look.ring,
        },
      ]}
    >
      <MaterialCommunityIcons name={look.icon} size={Math.round(size * 0.5)} color={locked ? '#9CA3AF' : look.fg} />
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignItems: 'center', justifyContent: 'center' },
});