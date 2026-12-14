import { ReactNode } from 'react';
import { Pressable, StyleSheet, Switch, Text, View, ViewStyle } from 'react-native';
import { playSound } from '../audio/feedback';
import { theme } from '../theme';
import { Icon, IconName } from './art';

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled,
  style,
  icon,
  compact,
}: {
  label: string;
  onPress: () => void;
  /** primary = glossy green, secondary = carved wood. */
  variant?: 'primary' | 'secondary';
  disabled?: boolean;
  style?: ViewStyle;
  icon?: IconName;
  compact?: boolean;
}) {
  const primary = variant === 'primary';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => {
        playSound('tap');
        onPress();
      }}
      style={({ pressed }) => [
        styles.button,
        compact && { minHeight: 40, paddingHorizontal: 14 },
        primary ? styles.primary : styles.secondary,
        pressed && { transform: [{ scale: 0.97 }] },
        disabled && { opacity: 0.45 },
        style,
      ]}
    >
      <View style={[styles.gloss, { pointerEvents: 'none' }]} />
      <View style={styles.buttonRow}>
        {icon && <Icon name={icon} size={compact ? 16 : 20} color={primary ? '#FFFFFF' : theme.goldLight} />}
        <Text style={[styles.buttonText, compact && { fontSize: 15 }, { color: primary ? '#FFFFFF' : theme.goldLight }]} numberOfLines={1}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}

export function Segmented<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <View style={styles.segmented}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            onPress={() => {
              playSound('tap');
              onChange(o.value);
            }}
            style={[styles.segment, on && styles.segmentOn]}
          >
            <Text style={[styles.segmentText, on && { color: theme.ink }]} numberOfLines={1}>
              {o.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Section({ title, children, dense = false }: { title?: string; children: ReactNode; dense?: boolean }) {
  return (
    <View style={[styles.section, dense && { gap: 6, marginBottom: 12 }]}>
      {title && <Text style={styles.sectionTitle}>{title}</Text>}
      {children}
    </View>
  );
}

export function SwitchRow({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <View style={styles.switchRow}>
      <Text style={styles.switchLabel}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ true: theme.gold, false: theme.border }}
        thumbColor={value ? theme.goldLight : '#ccc'}
        {...({ activeThumbColor: theme.goldLight } as object)}
      />
    </View>
  );
}

export function Stars({ count, size = 18 }: { count: number; size?: number }) {
  return (
    <Text style={{ fontSize: size, letterSpacing: 2 }}>
      {[0, 1, 2].map((i) => (
        <Text key={i} style={{ color: i < count ? theme.goldLight : theme.border }}>
          ★
        </Text>
      ))}
    </Text>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 50,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
    borderWidth: 2.5,
    borderColor: theme.gold,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.45,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 3 },
    elevation: 5,
  },
  primary: { backgroundColor: theme.green },
  secondary: { backgroundColor: theme.wood },
  gloss: { position: 'absolute', top: 0, left: 0, right: 0, height: '50%', backgroundColor: '#FFFFFF', opacity: 0.16 },
  buttonRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  buttonText: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: theme.serif,
    textShadowColor: '#00000088',
    textShadowRadius: 2,
    textShadowOffset: { width: 0, height: 1 },
  },
  segmented: {
    flexDirection: 'row',
    backgroundColor: theme.woodDark,
    borderRadius: 12,
    padding: 3,
    borderWidth: 1.5,
    borderColor: theme.goldDark,
  },
  segment: { flex: 1, paddingVertical: 9, paddingHorizontal: 6, borderRadius: 9, alignItems: 'center' },
  segmentOn: { backgroundColor: theme.gold },
  segmentText: { color: theme.text, fontWeight: '600', fontSize: 14 },
  section: { gap: 10, marginBottom: 22 },
  sectionTitle: {
    color: theme.gold,
    fontSize: 13,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.woodDark,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: theme.goldDark,
    paddingHorizontal: 14,
    paddingVertical: 8,
    gap: 12,
  },
  switchLabel: { color: theme.text, fontSize: 15, flex: 1 },
});
