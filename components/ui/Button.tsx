import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import type { ReactNode } from 'react';
import { colors, radius, spacing, typography } from '@/constants/theme';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  leading?: ReactNode;
  trailing?: ReactNode;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled,
  loading,
  fullWidth,
  leading,
  trailing,
}: ButtonProps) {
  const palette = paletteFor(variant);
  const sizing = sizeFor(size);
  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={isDisabled ? undefined : onPress}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
          paddingVertical: sizing.py,
          paddingHorizontal: sizing.px,
          opacity: isDisabled ? 0.5 : pressed ? 0.85 : 1,
          width: fullWidth ? '100%' : undefined,
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator color={palette.fg} />
      ) : (
        <View style={styles.row}>
          {leading}
          <Text style={[styles.label, { color: palette.fg, fontSize: sizing.fontSize }]}>
            {title}
          </Text>
          {trailing}
        </View>
      )}
    </Pressable>
  );
}

function paletteFor(v: ButtonVariant) {
  switch (v) {
    case 'primary':
      return { bg: colors.primary, fg: colors.white, border: colors.primary };
    case 'secondary':
      return { bg: colors.surface, fg: colors.text, border: colors.border };
    case 'ghost':
      return { bg: 'transparent', fg: colors.primary, border: 'transparent' };
    case 'danger':
      return { bg: colors.danger, fg: colors.white, border: colors.danger };
  }
}

function sizeFor(s: ButtonSize) {
  switch (s) {
    case 'sm':
      return { py: spacing.sm, px: spacing.md, fontSize: 13 };
    case 'lg':
      return { py: spacing.lg, px: spacing.xl, fontSize: 17 };
    default:
      return { py: spacing.md, px: spacing.lg, fontSize: 15 };
  }
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  label: {
    ...typography.bodyStrong,
  },
});
