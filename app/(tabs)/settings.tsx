import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/hooks/useAuth';
import { useNotifications } from '@/hooks/useNotifications';
import { useSubscriptions } from '@/hooks/useSubscriptions';
import { usePremium } from '@/hooks/usePremium';
import { PaywallModal } from '@/components/ui/PaywallModal';
import { Button } from '@/components/ui/Button';
import { colors, radius, shadow, spacing, typography } from '@/constants/theme';

export default function SettingsScreen() {
  const { user, signOut } = useAuth();
  const { subscriptions } = useSubscriptions(user?.id ?? 'demo');
  const { granted, requestAccess, scheduleAll } = useNotifications();
  const premium = usePremium(subscriptions.length);
  const [paywallOpen, setPaywallOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleSignOut = () => {
    Alert.alert('ออกจากระบบ', 'ยืนยันการออกจากระบบ?', [
      { text: 'ยกเลิก', style: 'cancel' },
      {
        text: 'ออก',
        style: 'destructive',
        onPress: async () => {
          await signOut();
          router.replace('/(auth)/login');
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={{ padding: spacing.lg, gap: spacing.lg }}>
        <Text style={styles.h1}>ตั้งค่า</Text>

        <Section title="บัญชี">
          <Row label="อีเมล" value={user?.email ?? 'ยังไม่ได้เข้าสู่ระบบ'} />
          <Row
            label="แผน"
            value={premium.premium ? 'Premium ✨' : 'Free'}
            highlight={premium.premium}
          />
          {!premium.premium && (
            <Button
              title="อัปเกรดเป็น Premium"
              onPress={() => setPaywallOpen(true)}
              fullWidth
            />
          )}
        </Section>

        <Section title="การแจ้งเตือน">
          <Row
            label="อนุญาตการแจ้งเตือน"
            right={
              <Switch
                value={!!granted}
                onValueChange={async (v) => {
                  if (v) await requestAccess();
                }}
                trackColor={{ true: colors.primary, false: colors.borderStrong }}
              />
            }
          />
          <Pressable
            style={styles.button}
            onPress={async () => {
              setBusy(true);
              const ids = await scheduleAll(subscriptions);
              setBusy(false);
              Alert.alert('ตั้งเวลาแจ้งเตือน', `ตั้งสำเร็จ ${ids.length} รายการ`);
            }}
          >
            <Text style={styles.buttonText}>
              {busy ? 'กำลังตั้งเวลา…' : 'ตั้งแจ้งเตือนใหม่ทั้งหมด (3 วันก่อนรอบบิล)'}
            </Text>
          </Pressable>
        </Section>

        <Section title="ทั่วไป">
          <Pressable style={styles.linkRow} onPress={() => router.push('/subscription/diagnose')}>
            <Text style={styles.linkLabel}>วินิจฉัย Keep/Cancel</Text>
            <Text style={styles.linkArrow}>›</Text>
          </Pressable>
        </Section>

        <Button title="ออกจากระบบ" variant="danger" onPress={handleSignOut} />
      </ScrollView>

      <PaywallModal
        visible={paywallOpen}
        onClose={() => setPaywallOpen(false)}
        onPurchase={async (id) => {
          await premium.purchase(id);
          setPaywallOpen(false);
        }}
        onRestore={() => premium.restore()}
      />
    </SafeAreaView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

function Row({
  label,
  value,
  right,
  highlight,
}: {
  label: string;
  value?: string;
  right?: React.ReactNode;
  highlight?: boolean;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      {right ?? (
        <Text style={[styles.rowValue, highlight && { color: colors.primary }]}>{value}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  h1: { ...typography.h1, color: colors.text },
  sectionTitle: {
    ...typography.tiny,
    color: colors.textMuted,
    textTransform: 'uppercase',
    marginBottom: spacing.sm,
    paddingHorizontal: spacing.xs,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    ...shadow.card,
  },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  rowLabel: { ...typography.body, color: colors.text },
  rowValue: { ...typography.body, color: colors.textMuted },
  button: {
    backgroundColor: colors.surfaceAlt,
    padding: spacing.md,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  buttonText: { ...typography.bodyStrong, color: colors.text },
  linkRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  linkLabel: { ...typography.body, color: colors.text },
  linkArrow: { fontSize: 22, color: colors.textMuted },
});
