import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, serif } from './theme';

export function SectionTitle({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {subtitle ? <Text style={styles.sectionSubtitle}>{subtitle}</Text> : null}
    </View>
  );
}

export function Chip({ label, active, onPress }: { label: string; active?: boolean; onPress?: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

export function PrimaryButton({
  label,
  onPress,
  light,
}: {
  label: string;
  onPress: () => void;
  light?: boolean;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.button, light && styles.buttonLight]}>
      <Text style={[styles.buttonText, light && styles.buttonTextLight]}>{label}</Text>
    </Pressable>
  );
}

export function Avatar({ name, tone }: { name: string; tone: 'professor' | 'luna' }) {
  return (
    <View style={[styles.avatar, tone === 'luna' ? styles.avatarLuna : styles.avatarProfessor]}>
      <Text style={styles.avatarText}>{name.slice(0, 1)}</Text>
    </View>
  );
}

export function Bubble({
  name,
  tone,
  children,
}: {
  name: string;
  tone: 'professor' | 'luna';
  children: ReactNode;
}) {
  return (
    <View style={styles.bubbleRow}>
      <Avatar name={name} tone={tone} />
      <View style={[styles.bubble, tone === 'luna' && styles.bubbleLuna]}>
        <Text style={styles.bubbleName}>{name}</Text>
        <Text style={styles.bubbleText}>{children}</Text>
      </View>
    </View>
  );
}

export function ProgressBar({ value, color = colors.gold }: { value: number; color?: string }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <View style={styles.progressTrack}>
      <View style={[styles.progressFill, { width: `${pct}%`, backgroundColor: color }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 28, marginBottom: 12 },
  sectionTitle: { fontFamily: serif, fontSize: 26, fontWeight: '700', color: colors.ink },
  sectionSubtitle: { marginTop: 4, fontSize: 15, lineHeight: 21, color: colors.muted },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.card,
  },
  chipActive: { backgroundColor: colors.coffeeDark, borderColor: colors.coffeeDark },
  chipText: { fontSize: 14, fontWeight: '600', color: colors.coffee },
  chipTextActive: { color: '#FFF7EC' },
  button: {
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: radius.pill,
    backgroundColor: colors.gold,
    alignItems: 'center',
  },
  buttonLight: { backgroundColor: 'transparent', borderWidth: 1, borderColor: '#F3E2BC' },
  buttonText: { fontSize: 15, fontWeight: '800', color: colors.coffeeDark },
  buttonTextLight: { color: '#FFF7EC' },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.gold,
  },
  avatarProfessor: { backgroundColor: colors.coffeeDark },
  avatarLuna: { backgroundColor: '#7A4A2B' },
  avatarText: { color: '#FFF7EC', fontFamily: serif, fontSize: 20, fontWeight: '700' },
  bubbleRow: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', marginTop: 12 },
  bubble: {
    flex: 1,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    borderTopLeftRadius: 4,
    padding: 14,
  },
  bubbleLuna: { backgroundColor: '#FFF1E4' },
  bubbleName: { fontSize: 12, fontWeight: '800', letterSpacing: 0.6, textTransform: 'uppercase', color: colors.gold },
  bubbleText: { marginTop: 4, fontSize: 15, lineHeight: 22, color: colors.ink },
  progressTrack: { height: 8, borderRadius: 4, backgroundColor: colors.line, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 4 },
});
