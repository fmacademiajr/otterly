import { TextInput, type TextInputProps } from 'react-native';
import { typography, spacing, radius } from '../tokens';
import { useTheme } from '../theme';

export type InputProps = TextInputProps;

// The standard text input: surface background, md radius, base padding.
// Pass multiline + a minHeight via style for the task box.
export function Input({ style, ...rest }: InputProps) {
  const { colors } = useTheme();
  return (
    <TextInput
      placeholderTextColor={colors.textSubtle}
      style={[
        {
          borderWidth: 1,
          borderColor: colors.border,
          borderRadius: radius.md,
          paddingHorizontal: spacing.base,
          paddingVertical: spacing.md,
          fontSize: typography.fontSize.base,
          color: colors.text,
          backgroundColor: colors.surface,
        },
        style,
      ]}
      {...rest}
    />
  );
}
