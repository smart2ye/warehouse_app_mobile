import { useState } from 'react';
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

export default function AddMovementScreen() {
  const router = useRouter();
  const { items, addMovement } = useWarehouse();
  const [type, setType] = useState<Movement['type']>('incoming');
  const [itemId, setItemId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [notes, setNotes] = useState('');
  const [pickerVisible, setPickerVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  const selectedItem = items.find(item => item.id === itemId);

  const save = async () => {
    const parsedQuantity = Number(quantity);
    if (!selectedItem) return Alert.alert('بيانات ناقصة', 'اختر الصنف.');
    if (!Number.isInteger(parsedQuantity) || parsedQuantity <= 0) return Alert.alert('كمية غير صحيحة', 'أدخل كمية صحيحة أكبر من صفر.');

    setSaving(true);
    try {
      await addMovement({ type, itemId, quantity: parsedQuantity, notes: notes.trim(), date: new Date() });
      setType('incoming');
      setItemId('');
      setQuantity('');
      setNotes('');
      setPickerVisible(false);
      Alert.alert('تم الحفظ', 'تم تسجيل الحركة وتحديث المخزون.', [{ text: 'حسناً', onPress: () => router.back() }]);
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
            <Text className="text-sm text-muted mt-1">اختر نوع الحركة والصنف والكمية</Text>
          </View>

          <View className="gap-2">
            <Text className="text-sm font-medium text-foreground">نوع الحركة</Text>
            <View className="flex-row gap-2">
              {movementOptions.map(option => (
                <TouchableOpacity key={option.type} onPress={() => setType(option.type)} className={`flex-1 rounded-xl p-3 ${type === option.type ? option.color : 'bg-surface border border-border'}`}>
                  <Text className={`text-center font-semibold ${type === option.type ? 'text-white' : 'text-foreground'}`}>{option.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View className="gap-4">
            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">الصنف</Text>
              <TouchableOpacity onPress={() => setPickerVisible(true)} className="bg-surface border border-border rounded-xl p-3">
                <Text className={selectedItem ? 'text-foreground' : 'text-muted'}>{selectedItem ? selectedItem.name : 'اختر الصنف'}</Text>
                {selectedItem ? <Text className="text-xs text-muted mt-1">المتاح حالياً: {selectedItem.currentQuantity}</Text> : null}
              </TouchableOpacity>
            </View>
            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">الكمية</Text>
              <TextInput value={quantity} onChangeText={setQuantity} keyboardType="number-pad" placeholder="أدخل الكمية" placeholderTextColor="#687076" className="bg-surface border border-border rounded-xl p-3 text-foreground" />
            </View>
            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">ملاحظات</Text>
              <TextInput value={notes} onChangeText={setNotes} multiline numberOfLines={3} placeholder="اختياري" placeholderTextColor="#687076" className="bg-surface border border-border rounded-xl p-3 text-foreground" />
            </View>
          </View>

          <View className="gap-3 mt-4">
            <TouchableOpacity disabled={saving} onPress={() => void save()} className="bg-primary rounded-xl p-4 active:opacity-80">
              <Text className="text-center text-white font-semibold">{saving ? 'جاري الحفظ...' : 'حفظ الحركة'}</Text>
            </TouchableOpacity>
            <TouchableOpacity disabled={saving} onPress={() => router.back()} className="bg-surface border border-border rounded-xl p-4 active:opacity-80">
              <Text className="text-center text-foreground font-semibold">إلغاء</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <Modal visible={pickerVisible} transparent animationType="slide" onRequestClose={() => setPickerVisible(false)}>
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-background rounded-t-3xl p-4 max-h-96">
            <View className="flex-row justify-between items-center mb-3">
              <Text className="text-lg font-bold text-foreground">اختيار الصنف</Text>
              <TouchableOpacity onPress={() => setPickerVisible(false)}><Text className="text-primary font-semibold">إغلاق</Text></TouchableOpacity>
            </View>
            <FlatList
              data={items}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity onPress={() => { setItemId(item.id); setPickerVisible(false); }} className="bg-surface border border-border rounded-xl p-3 mb-2">
                  <Text className="text-foreground font-medium">{item.name}</Text>
                  <Text className="text-xs text-muted mt-1">الكمية الحالية: {item.currentQuantity}</Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={<Text className="text-center text-muted py-8">أضف صنفاً أولاً.</Text>}
            />
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
