import { View, type ViewProps } from 'react-native';
import { spacing, radius } from '../tokens';
import { useTheme } from '../theme';

export type CardProps = ViewProps & {
  /** Border color override for emphasis (e.g. danger). Defaults to the border token. */
  borderColor?: string;
};

// The standard surface: surface + border + lg radius + lg padding. One
// implementation so card geometry stays identical product-wide.
export function Card({ borderColor, style, ...rest }: CardProps) {
  const { colors } = useTheme();
  return (
    <View
      style={[
        {
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: borderColor ?? colors.border,
          borderRadius: radius.lg,
          padding: spacing.lg,
        },
        style,
      ]}
      {...rest}
    />
  );
}
