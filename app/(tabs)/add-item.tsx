import { useState } from 'react';
import { Alert, Modal, FlatList, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useWarehouse } from '@/lib/context/warehouse-context';

export default function AddItemScreen() {
  const router = useRouter();
  const { categories, addItem } = useWarehouse();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [quantity, setQuantity] = useState('0');
  const [pickerVisible, setPickerVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  const categoryName = categories.find(category => category.id === categoryId)?.name;

  const save = async () => {
    const parsedQuantity = Number(quantity);
    if (!name.trim()) return Alert.alert('بيانات ناقصة', 'أدخل اسم الصنف.');
    if (!categoryId) return Alert.alert('بيانات ناقصة', 'اختر فئة للصنف.');
    if (!Number.isInteger(parsedQuantity) || parsedQuantity < 0) {
      return Alert.alert('كمية غير صحيحة', 'أدخل كمية صحيحة تساوي صفراً أو أكثر.');
    }

    setSaving(true);
    try {
      await addItem({ name: name.trim(), description: description.trim(), categoryId, currentQuantity: parsedQuantity });
      Alert.alert('تم الحفظ', 'تمت إضافة الصنف بنجاح.', [{ text: 'حسناً', onPress: () => router.back() }]);
    } catch (error) {
      Alert.alert('تعذر الحفظ', error instanceof Error ? error.message : 'حدث خطأ غير متوقع.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }} keyboardShouldPersistTaps="handled">
        <View className="gap-5">
          <View>
            <Text className="text-2xl font-bold text-foreground">إضافة صنف</Text>
            <Text className="text-sm text-muted mt-1">سجّل الصنف والكمية الافتتاحية فقط</Text>
          </View>

          <View className="gap-4">
            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">اسم الصنف</Text>
              <TextInput value={name} onChangeText={setName} placeholder="مثال: كرتون مياه" placeholderTextColor="#687076" className="bg-surface border border-border rounded-xl p-3 text-foreground" />
            </View>
            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">الفئة</Text>
              <TouchableOpacity onPress={() => setPickerVisible(true)} className="bg-surface border border-border rounded-xl p-3">
                <Text className={categoryName ? 'text-foreground' : 'text-muted'}>{categoryName || 'اختر الفئة'}</Text>
              </TouchableOpacity>
            </View>
            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">الكمية الافتتاحية</Text>
              <TextInput value={quantity} onChangeText={setQuantity} keyboardType="number-pad" placeholder="0" placeholderTextColor="#687076" className="bg-surface border border-border rounded-xl p-3 text-foreground" />
            </View>
            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">ملاحظات الصنف</Text>
              <TextInput value={description} onChangeText={setDescription} multiline numberOfLines={3} placeholder="اختياري" placeholderTextColor="#687076" className="bg-surface border border-border rounded-xl p-3 text-foreground" />
            </View>
          </View>

          <View className="gap-3 mt-4">
            <TouchableOpacity disabled={saving} onPress={() => void save()} className="bg-primary rounded-xl p-4 active:opacity-80">
              <Text className="text-center text-white font-semibold">{saving ? 'جاري الحفظ...' : 'حفظ الصنف'}</Text>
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
              <Text className="text-lg font-bold text-foreground">اختيار الفئة</Text>
              <TouchableOpacity onPress={() => setPickerVisible(false)}><Text className="text-primary font-semibold">إغلاق</Text></TouchableOpacity>
            </View>
            <FlatList
              data={categories}
              keyExtractor={category => category.id}
              renderItem={({ item }) => (
                <TouchableOpacity onPress={() => { setCategoryId(item.id); setPickerVisible(false); }} className="bg-surface border border-border rounded-xl p-3 mb-2">
                  <Text className="text-foreground font-medium">{item.name}</Text>
                </TouchableOpacity>
              )}
              ListEmptyComponent={<Text className="text-center text-muted py-8">أضف فئة أولاً من شاشة الفئات.</Text>}
            />
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
