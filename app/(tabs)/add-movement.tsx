import { useState } from 'react';
import * as Auth from '@/lib/_core/auth';
import { getUserSettings } from '@/lib/storage/warehouse-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Alert, FlatList, Modal, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useWarehouse } from '@/lib/context/warehouse-context';
import { Movement } from '@/lib/types/warehouse';

const movementOptions: Array<{ type: Movement['type']; label: string; color: string }> = [
  { type: 'incoming', label: 'وارد', color: 'bg-blue-600' },
  { type: 'outgoing', label: 'منصرف', color: 'bg-orange-600' },
  { type: 'returned', label: 'مرتجع', color: 'bg-green-600' },
];

type MovementLine = { key: string; itemId: string; quantity: string };
const newLine = (): MovementLine => ({ key: String(Date.now()) + '-' + Math.random().toString(36).slice(2), itemId: '', quantity: '' });

export default function AddMovementScreen() {
  const router = useRouter();
  const { items, addMovements } = useWarehouse();
  const [type, setType] = useState<Movement['type']>('incoming');
  const [lines, setLines] = useState<MovementLine[]>([newLine()]);
  const [notes, setNotes] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [movementDate, setMovementDate] = useState(new Date());
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [activeLineKey, setActiveLineKey] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const updateLine = (key: string, updates: Partial<MovementLine>) => {
    setLines(current => current.map(line => line.key === key ? { ...line, ...updates } : line));
  };

  const openPicker = (key: string) => {
    setActiveLineKey(key);
    setPickerVisible(true);
  };

  const chooseItem = (itemId: string) => {
    if (activeLineKey) updateLine(activeLineKey, { itemId });
    setPickerVisible(false);
    setActiveLineKey(null);
  };

  const removeLine = (key: string) => {
    setLines(current => current.length > 1 ? current.filter(line => line.key !== key) : current);
  };

  const save = async () => {
    if (lines.some(line => !line.itemId)) {
      return Alert.alert('بيانات ناقصة', 'اختر صنفاً لكل سطر.');
    }
    if (lines.some(line => !Number.isInteger(Number(line.quantity)) || Number(line.quantity) <= 0)) {
      return Alert.alert('كمية غير صحيحة', 'أدخل كمية صحيحة أكبر من صفر لكل صنف.');
    }
    const selectedIds = lines.map(line => line.itemId);
    if (new Set(selectedIds).size !== selectedIds.length) {
      return Alert.alert('صنف مكرر', 'لا يمكن إضافة الصنف نفسه مرتين في العملية الواحدة.');
    }

    setSaving(true);
    try {
      const user = await Auth.getUserInfo();
      if (!user) {
        Alert.alert('يلزم تسجيل الدخول', 'سجّل الدخول أولاً قبل اعتماد حركة المخزون.');
        return;
      }

      const userId = String(user.id);
      const userSettings = await getUserSettings(userId);
      const displayName = userSettings?.displayName?.trim();
      const signatureSnapshot = userSettings?.signatureData;

      if (!displayName || !signatureSnapshot) {
        Alert.alert(
          'أكمل بيانات حسابك',
          'احفظ اسم العرض وارسم توقيعك من تبويب «حسابي» قبل تسجيل حركة المخزون.',
          [
            { text: 'إلغاء', style: 'cancel' },
            { text: 'فتح حسابي', onPress: () => router.push('/(tabs)/profile') },
          ]
        );
        return;
      }

      await addMovements(lines.map(line => ({
        type,
        itemId: line.itemId,
        quantity: Number(line.quantity),
        notes: notes.trim(),
        customerName: customerName.trim(),
        invoiceNumber: invoiceNumber.trim(),
        date: movementDate,
        performedBy: { userId, displayName },
        signatureSnapshot,
      })));
      setType('incoming');
      setLines([newLine()]);
      setNotes('');
      setCustomerName('');
      setInvoiceNumber('');
      setMovementDate(new Date());
      setDatePickerVisible(false);
      setPickerVisible(false);
      Alert.alert('تم الحفظ', 'تم تسجيل العملية بنجاح لعدد ' + lines.length + ' من الأصناف وتحديث المخزون.', [
        { text: 'حسناً', onPress: () => router.back() },
      ]);
    } catch (error) {
      Alert.alert('تعذر التسجيل', error instanceof Error ? error.message : 'حدث خطأ غير متوقع.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
        <View className="gap-5">
          <View>
            <Text className="text-2xl font-bold text-foreground">تسجيل حركة</Text>
            <Text className="text-sm text-muted mt-1">سجّل صنفاً واحداً أو عدة أصناف في عملية واحدة</Text>
          </View>

          <View className="gap-2">
            <Text className="text-sm font-medium text-foreground">نوع الحركة</Text>
            <View className="flex-row gap-2">
              {movementOptions.map(option => (
                <TouchableOpacity key={option.type} disabled={saving} onPress={() => setType(option.type)} className={'flex-1 rounded-xl p-3 ' + (type === option.type ? option.color : 'bg-surface border border-border')}>
                  <Text className={'text-center font-semibold ' + (type === option.type ? 'text-white' : 'text-foreground')}>{option.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View className="gap-3 rounded-xl border border-border bg-surface p-3">
            <Text className="text-sm font-semibold text-foreground">بيانات العملية المشتركة</Text>
            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">اسم العميل</Text>
              <TextInput value={customerName} onChangeText={setCustomerName} editable={!saving} placeholder="اسم العميل (اختياري)" placeholderTextColor="#687076" className="rounded-xl border border-border bg-background p-3 text-foreground" />
            </View>
            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">رقم الفاتورة</Text>
              <TextInput value={invoiceNumber} onChangeText={setInvoiceNumber} editable={!saving} placeholder="رقم الفاتورة (اختياري)" placeholderTextColor="#687076" className="rounded-xl border border-border bg-background p-3 text-foreground" />
            </View>
            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">تاريخ الحركة</Text>
              <TouchableOpacity disabled={saving} onPress={() => setDatePickerVisible(true)} className="rounded-xl border border-border bg-background p-3">
                <Text className="text-foreground">{movementDate.toLocaleDateString('ar-YE')}</Text>
                <Text className="text-xs text-primary mt-1">اضغط لاختيار التاريخ من التقويم</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View className="gap-3">
            <View className="flex-row justify-between items-center">
              <Text className="text-sm font-medium text-foreground">الأصناف والكميات ({lines.length})</Text>
              <TouchableOpacity disabled={saving} onPress={() => setLines(current => [...current, newLine()])} className="rounded-lg bg-primary/10 px-3 py-2">
                <Text className="text-primary font-semibold">+ إضافة صنف</Text>
              </TouchableOpacity>
            </View>

            {lines.map((line, index) => {
              const selectedItem = items.find(item => item.id === line.itemId);
              return (
                <View key={line.key} className="gap-3 rounded-xl border border-border bg-surface p-3">
                  <View className="flex-row items-center justify-between">
                    <Text className="font-semibold text-foreground">الصنف {index + 1}</Text>
                    {lines.length > 1 ? (
                      <TouchableOpacity disabled={saving} onPress={() => removeLine(line.key)}>
                        <Text className="text-error text-sm font-semibold">حذف السطر</Text>
                      </TouchableOpacity>
                    ) : null}
                  </View>
                  <TouchableOpacity disabled={saving} onPress={() => openPicker(line.key)} className="rounded-xl border border-border bg-background p-3">
                    <Text className={selectedItem ? 'text-foreground' : 'text-muted'}>{selectedItem ? selectedItem.name : 'اختر الصنف'}</Text>
                    {selectedItem ? <Text className="mt-1 text-xs text-muted">المتاح حالياً: {selectedItem.currentQuantity}</Text> : null}
                  </TouchableOpacity>
                  <View className="gap-2">
                    <Text className="text-sm font-medium text-foreground">الكمية</Text>
                    <TextInput value={line.quantity} onChangeText={value => updateLine(line.key, { quantity: value })} editable={!saving} keyboardType="number-pad" placeholder="أدخل الكمية" placeholderTextColor="#687076" className="rounded-xl border border-border bg-background p-3 text-foreground" />
                  </View>
                </View>
              );
            })}
          </View>

          <View className="gap-2">
            <Text className="text-sm font-medium text-foreground">ملاحظات العملية</Text>
            <TextInput value={notes} onChangeText={setNotes} editable={!saving} multiline numberOfLines={3} placeholder="اختياري، يطبق على جميع أصناف العملية" placeholderTextColor="#687076" className="rounded-xl border border-border bg-surface p-3 text-foreground" />
          </View>

          <View className="mt-2 gap-3">
            <TouchableOpacity disabled={saving} onPress={() => void save()} className="rounded-xl bg-primary p-4 active:opacity-80">
              <Text className="text-center font-semibold text-white">{saving ? 'جاري الحفظ...' : 'حفظ العملية (' + lines.length + ' أصناف)'}</Text>
            </TouchableOpacity>
            <TouchableOpacity disabled={saving} onPress={() => router.back()} className="rounded-xl border border-border bg-surface p-4 active:opacity-80">
              <Text className="text-center font-semibold text-foreground">إلغاء</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {datePickerVisible ? (
        <DateTimePicker
          value={movementDate}
          mode="date"
          display="default"
          onChange={(_, selectedDate) => {
            setDatePickerVisible(false);
            if (selectedDate) setMovementDate(selectedDate);
          }}
        />
      ) : null}

      <Modal visible={pickerVisible} transparent animationType="slide" onRequestClose={() => setPickerVisible(false)}>
        <View className="flex-1 justify-end bg-black/50">
          <View className="max-h-96 rounded-t-3xl bg-background p-4">
            <View className="mb-3 flex-row items-center justify-between">
              <Text className="text-lg font-bold text-foreground">اختيار الصنف</Text>
              <TouchableOpacity onPress={() => setPickerVisible(false)}><Text className="font-semibold text-primary">إغلاق</Text></TouchableOpacity>
            </View>
            <FlatList
              data={items.filter(item => !lines.some(line => line.itemId === item.id && line.key !== activeLineKey))}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity onPress={() => chooseItem(item.id)} className="mb-2 rounded-xl border border-border bg-surface p-3">
                  <Text className="font-medium text-foreground">{item.name}</Text>
                  <Text className="mt-1 text-xs text-muted">الكمية الحالية: {item.currentQuantity}</Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={<Text className="py-8 text-center text-muted">لا توجد أصناف أخرى متاحة للاختيار.</Text>}
            />
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
