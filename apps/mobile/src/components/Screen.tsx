import { ReactNode } from 'react';
import { Platform, SafeAreaView, StatusBar, StyleProp, StyleSheet, ViewStyle } from 'react-native';

type Props = { children: ReactNode; style?: StyleProp<ViewStyle> };

export default function Screen({ children, style }: Props) {
  return <SafeAreaView style={[styles.root, style]}>{children}</SafeAreaView>;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight ?? 0 : 0,
    paddingBottom: Platform.OS === 'android' ? 40 : 0,
  },
});