import { useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { format } from 'date-fns';
import { Button } from '@/components/ui/Button';
import { CATEGORIES, CURRENCIES } from '@/constants/subscriptions';
import { colors, radius, spacing, typography } from '@/constants/theme';
import type { BillingCycle, SubscriptionInput, CategoryKey } from '@/types/subscription';

interface Props {
  initial?: Partial<SubscriptionInput>;
  submitLabel?: string;
  onSubmit: (values: SubscriptionInput) => Promise<void> | void;
  submitting?: boolean;
}

export function SubscriptionForm({
  initial,
  onSubmit,
  submitLabel = 'บันทึก',
  submitting,
}: Props) {
  const [name, setName] = useState(initial?.name ?? '');
  const [amount, setAmount] = useState(initial?.amount ? String(initial.amount) : '');
  const [currency, setCurrency] = useState(initial?.currency ?? 'THB');
  const [cycle, setCycle] = useState<BillingCycle>(initial?.billingCycle ?? 'monthly');
  const [category, setCategory] = useState<CategoryKey>(initial?.category ?? 'entertainment');
  const [nextDate, setNextDate] = useState(
    initial?.nextBillingDate ?? format(new Date(), 'yyyy-MM-dd'),
  );

  const handle = () => {
    const parsed = parseFloat(amount.replace(/,/g, ''));
    if (!name.trim() || Number.isNaN(parsed)) return;
    void onSubmit({
      name: name.trim(),
      amount: parsed,
      currency,
      billingCycle: cycle,
      nextBillingDate: nextDate,
      startDate: initial?.startDate ?? format(new Date(), 'yyyy-MM-dd'),
      category,
    });
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Field label="ชื่อบริการ">
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder="เช่น Netflix, Spotify"
          placeholderTextColor={colors.textFaint}
        />
      </Field>

      <Field label="ราคา">
        <View style={styles.row}>
          <TextInput
            style={[styles.input, { flex: 1 }]}
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            placeholder="0.00"
            placeholderTextColor={colors.textFaint}
          />
          <ChipRow
            options={CURRENCIES.map((c) => ({ key: c.code, label: c.code }))}
            value={currency}
            onChange={setCurrency}
          />
        </View>
      </Field>

      <Field label="รอบบิล">
        <ChipRow
          options={[
            { key: 'weekly', label: 'รายสัปดาห์' },
            { key: 'monthly', label: 'รายเดือน' },
            { key: 'quarterly', label: '3 เดือน' },
            { key: 'yearly', label: 'รายปี' },
          ]}
          value={cycle}
          onChange={(k) => setCycle(k as BillingCycle)}
        />
      </Field>

      <Field label="หมวดหมู่">
        <View style={styles.wrap}>
          {CATEGORIES.map((c) => (
            <Chip
              key={c.key}
              label={`${c.emoji} ${c.labelTh}`}
              active={category === c.key}
              onPress={() => setCategory(c.key)}
            />
          ))}
        </View>
      </Field>

      <Field label="วันชำระถัดไป (YYYY-MM-DD)">
        <TextInput
          style={styles.input}
          value={nextDate}
          onChangeText={setNextDate}
          placeholder="2026-05-20"
          placeholderTextColor={colors.textFaint}
          autoCapitalize="none"
        />
      </Field>

      <View style={{ height: spacing.lg }} />

      <Button title={submitLabel} onPress={handle} loading={submitting} fullWidth size="lg" />
    </ScrollView>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {children}
    </View>
  );
}

function ChipRow<T extends string>({
  options,
  value,
  onChange,
}: {
  options: Array<{ key: T; label: string }>;
  value: T;
  onChange: (key: T) => void;
}) {
  return (
    <View style={styles.wrap}>
      {options.map((o) => (
        <Chip key={o.key} label={o.label} active={value === o.key} onPress={() => onChange(o.key)} />
      ))}
    </View>
  );
}

function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active?: boolean;
  onPress?: () => void;
}) {
  return (
    <Text
      onPress={onPress}
      style={[
        styles.chip,
        active ? styles.chipActive : null,
        { color: active ? colors.white : colors.text },
      ]}
    >
      {label}
    </Text>
  );
}

const styles = StyleSheet.create({
  container: { padding: spacing.lg, gap: spacing.md },
  field: { gap: spacing.sm },
  fieldLabel: { ...typography.small, color: colors.textMuted },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    color: colors.text,
    fontSize: 15,
  },
  row: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
});
