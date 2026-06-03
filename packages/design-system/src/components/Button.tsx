import { Pressable, Text, type PressableProps, type ViewStyle, type TextStyle } from 'react-native';
import { typography, spacing, radius, type ThemeColors } from '../tokens';
import { useTheme } from '../theme';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export type ButtonProps = Omit<PressableProps, 'children'> & {
  label: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
};

const sizeStyles: Record<ButtonSize, { padV: number; padH: number; fontSize: number }> = {
  sm: { padV: spacing.sm, padH: spacing.md, fontSize: typography.fontSize.sm },
  md: { padV: spacing.md, padH: spacing.base, fontSize: typography.fontSize.base },
  lg: { padV: spacing.base, padH: spacing.lg, fontSize: typography.fontSize.lg },
};

function getContainerStyle(
  colors: ThemeColors,
  variant: ButtonVariant,
  size: ButtonSize,
  disabled: boolean,
): ViewStyle {
  const { padV, padH } = sizeStyles[size];
  const base: ViewStyle = {
    paddingVertical: padV,
    paddingHorizontal: padH,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: disabled ? 0.5 : 1,
  };
  if (variant === 'primary') {
    return { ...base, backgroundColor: colors.primary };
  }
  if (variant === 'secondary') {
    return { ...base, backgroundColor: colors.surfaceMuted, borderWidth: 1, borderColor: colors.border };
  }
  return { ...base, backgroundColor: 'transparent' };
}

function getTextStyle(colors: ThemeColors, variant: ButtonVariant, size: ButtonSize): TextStyle {
  const { fontSize } = sizeStyles[size];
  const base: TextStyle = {
    fontSize,
    fontFamily: typography.fontFamily.bodySemibold,
    fontWeight: typography.fontWeight.semibold,
  };
  if (variant === 'primary') return { ...base, color: colors.textOnPrimary };
  return { ...base, color: colors.text };
}

export function Button({ label, variant = 'primary', size = 'md', disabled = false, ...rest }: ButtonProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      style={getContainerStyle(colors, variant, size, disabled)}
      {...rest}
    >
      <Text style={getTextStyle(colors, variant, size)}>{label}</Text>
    </Pressable>
  );
}
