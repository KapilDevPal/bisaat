import { ReactNode, useEffect } from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { playSound } from '../audio/feedback';
import { theme } from '../theme';

/** A choice shown as a carved tile: picture, title and a one-line explanation. Springs when picked. */
export function OptionCard({
  selected,
  onPress,
  picture,
  title,
  subtitle,
  style,
  vertical = false,
}: {
  selected: boolean;
  onPress: () => void;
  picture?: ReactNode;
  title: string;
  subtitle?: string;
  style?: StyleProp<ViewStyle>;
  vertical?: boolean;
}) {
  const pop = useSharedValue(1);
  const glow = useSharedValue(selected ? 1 : 0);
  useEffect(() => {
    glow.value = withTiming(selected ? 1 : 0, { duration: 200 });
    if (selected) pop.value = withSequence(withTiming(0.94, { duration: 70 }), withSpring(1, { damping: 8, stiffness: 260 }));
  }, [selected, glow, pop]);
  const anim = useAnimatedStyle(() => ({
    transform: [{ scale: pop.value }],
    shadowOpacity: glow.value * 0.8,
  }));

  return (
    <Animated.View style={[styles.wrap, anim, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected }}
        accessibilityLabel={subtitle ? `${title}. ${subtitle}` : title}
        onPress={() => {
          playSound('tap');
          onPress();
        }}
        style={[styles.card, vertical && styles.vertical, selected && styles.cardOn]}
      >
        {picture ? <View style={[styles.picture, vertical && { marginBottom: 2 }]}>{picture}</View> : null}
        <View style={[styles.texts, vertical && { alignItems: 'center' }]}>
          <Text style={[styles.title, selected && styles.titleOn]} numberOfLines={1} adjustsFontSizeToFit>
            {title}
          </Text>
          {subtitle ? (
            <Text style={[styles.subtitle, vertical && { textAlign: 'center' }]} numberOfLines={2}>
              {subtitle}
            </Text>
          ) : null}
        </View>
        {selected && (
          <View style={styles.check}>
            <Text style={styles.checkText}>✓</Text>
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

/** A row of option cards that share the width evenly. */
export function OptionRow({ children }: { children: ReactNode }) {
  return <View style={styles.row}>{children}</View>;
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    borderRadius: 16,
    shadowColor: theme.goldLight,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
  },
  row: { flexDirection: 'row', gap: 10 },
  card: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 6,
    paddingHorizontal: 10,
    minHeight: 58,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#8A5E2E',
    backgroundColor: '#3A2210',
  },
  vertical: { flexDirection: 'column', justifyContent: 'center', gap: 2, paddingVertical: 6 },
  cardOn: { borderColor: theme.goldLight, backgroundColor: '#7A4A22' },
  picture: { alignItems: 'center', justifyContent: 'center' },
  texts: { flex: 1, gap: 1 },
  title: { color: theme.goldLight, fontFamily: theme.serif, fontWeight: '700', fontSize: 16 },
  titleOn: { color: '#FFF3D6' },
  subtitle: { color: theme.textDim, fontSize: 11 },
  check: {
    position: 'absolute',
    top: -7,
    right: -7,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: theme.green,
    borderWidth: 2,
    borderColor: theme.goldLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkText: { color: '#fff', fontSize: 12, fontWeight: '900' },
});
