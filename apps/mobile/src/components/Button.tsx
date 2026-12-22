import { Pressable, StyleSheet, Text } from 'react-native';
import { colors, fonts } from '../theme';

type Variant = 'primary' | 'dark' | 'text';

type Props = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  disabled?: boolean;
};

export default function Button({ label, onPress, variant = 'primary', disabled = false }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variant === 'primary' && styles.primary,
        variant === 'dark' && styles.dark,
        variant === 'text' && styles.textButton,
        disabled && styles.disabled,
        pressed && styles.pressed,
      ]}
    >
      <Text
        style={[
          styles.label,
          variant === 'dark' && { color: colors.white },
          variant === 'text' && styles.textLabel,
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 56,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  primary: { backgroundColor: colors.orange },
  dark: { backgroundColor: colors.black },
  textButton: { minHeight: 44 },
  disabled: { opacity: 0.4 },
  pressed: { opacity: 0.85 },
  label: { fontFamily: fonts.bold, fontSize: 17, color: colors.black },
  textLabel: { textDecorationLine: 'underline' },
});
