import { View, Text, StyleSheet } from 'react-native';
import { spacing, typography, useThemedStyles, type ThemeColors } from '@otterly/design-system';

// Crisis flow placeholder per D5. The route exists so navigation paths
// are ready; real content (PH 1553, US 988, Samaritans 116 123) lands
// only after O1 closes with PH legal counsel review. Do NOT add hotline
// numbers here before then.
//
// STRUCTURAL CONSTRAINT (fernando-adhd-ph-filter Check 11 + ethical audit
// vulnerable-user test): do NOT add ANY link, crisis-detection hook, or
// router redirect that takes a user to /crisis until the real content
// lands. The "under review" copy passes the filter ONLY while the screen
// is unreachable. The moment a user can reach this in actual distress,
// the copy harms them.
export default function CrisisScreen() {
  const styles = useThemedStyles(makeStyles);
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Crisis routing under review</Text>
    </View>
  );
}

const makeStyles = (colors: ThemeColors) => StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.crisisSurface,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.lg,
  },
  heading: {
    color: colors.crisisText,
    fontFamily: typography.fontFamily.bodySemibold,
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.semibold,
    lineHeight: typography.fontSize['2xl'] * typography.lineHeight.normal,
    textAlign: 'center',
  },
});
