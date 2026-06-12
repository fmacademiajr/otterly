import { Pressable, Text, type PressableProps, type ViewStyle } from 'react-native';
import { typography, spacing, radius } from '../tokens';
import { useTheme } from '../theme';

export type ChipProps = Omit<PressableProps, 'children' | 'style'> & {
  label: string;
  selected?: boolean;
  /** Stretch to share the row equally (DifficultySelector layout). */
  grow?: boolean;
};

// Selectable pill. One implementation for reminder presets, theme toggle,
// difficulty dial, and the onboarding nudge picker.
export function Chip({ label, selected = false, grow = false, ...rest }: ChipProps) {
  const { colors } = useTheme();
  const container: ViewStyle = {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.base,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    ...(grow ? { flex: 1 } : {}),
    ...(selected
      ? { backgroundColor: colors.primary, borderColor: colors.primary }
      : { backgroundColor: colors.surfaceMuted, borderColor: colors.border }),
  };
  return (
    <Pressable accessibilityState={{ selected }} style={container} {...rest}>
      <Text
        style={{
          fontSize: typography.fontSize.sm,
          fontFamily: typography.fontFamily.bodySemibold,
          fontWeight: typography.fontWeight.semibold,
          color: selected ? colors.textOnPrimary : colors.text,
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
