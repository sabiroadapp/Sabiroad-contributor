import { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, fonts } from '../theme';

export type Tab = 'home' | 'rewards' | 'ranks' | 'profile';

type IconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

const TABS: { key: Tab; label: string; icon: IconName; iconOn: IconName }[] = [
  { key: 'home', label: 'Home', icon: 'home-outline', iconOn: 'home' },
  { key: 'rewards', label: 'Rewards', icon: 'wallet-outline', iconOn: 'wallet' },
  { key: 'ranks', label: 'Ranks', icon: 'trophy-outline', iconOn: 'trophy' },
  { key: 'profile', label: 'Profile', icon: 'account-outline', iconOn: 'account' },
];

type Props = {
  active: Tab;
  onChange: (tab: Tab) => void;
};

export default function TabBar({ active, onChange }: Props) {
  return (
    <View style={styles.bar}>
      {TABS.map((t) => {
        const on = t.key === active;
        return (
          <Pressable
            key={t.key}
            accessibilityRole="tab"
            accessibilityLabel={t.label}
            accessibilityState={{ selected: on }}
            onPress={() => onChange(t.key)}
            style={[styles.tab, on && styles.tabOn]}
          >
            <MaterialCommunityIcons
              name={on ? t.iconOn : t.icon}
              size={26}
              color={on ? colors.orange : '#6B6B6B'}
            />
            <Text style={[styles.label, on && styles.labelOn]}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: '#E5E5E5',
  },
  tab: {
    flex: 1,
    minHeight: 64,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    borderTopWidth: 3,
    borderTopColor: 'transparent',
  },
  tabOn: { borderTopColor: colors.orange },
  label: { fontFamily: fonts.medium, fontSize: 12, color: '#6B6B6B' },
  labelOn: { fontFamily: fonts.bold, color: colors.black },
});