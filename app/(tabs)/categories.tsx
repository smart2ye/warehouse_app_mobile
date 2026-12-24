import { useMemo, useState } from 'react';
import { Alert, FlatList, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useWarehouse } from '@/lib/context/warehouse-context';
import { ScreenContainer } from '@/components/screen-container';

export default function CategoriesScreen() {
  const { categories, items, addCategory, deleteCategory } = useWarehouse();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const filtered = useMemo(() => categories.filter(category => category.name.toLowerCase().includes(search.trim().toLowerCase())), [categories, search]);

  const removeCategory = async (id: string) => {
    try {
      await deleteCategory(id);
    } catch (error) {
      Alert.alert('تعذر حذف الفئة', error instanceof Error ? error.message : 'حدث خطأ غير متوقع.');
    }
  };

  const save = async () => {
    if (!name.trim()) return Alert.alert('بيانات ناقصة', 'أدخل اسم الفئة.');
    setSaving(true);
    try {
      await addCategory({ name: name.trim(), description: description.trim() });
      setName('');
      setDescription('');
    } catch (error) {
      Alert.alert('تعذر الحفظ', error instanceof Error ? error.message : 'حدث خطأ غير متوقع.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer className="p-4">
      <View className="flex-1 gap-4">
        <View>
          <Text className="text-2xl font-bold text-foreground">الفئات</Text>
          <Text className="text-sm text-muted mt-1">تنظيم الأصناف حسب الأقسام</Text>
        </View>
        <View className="bg-surface border border-border rounded-2xl p-4 gap-3">
          <Text className="text-base font-semibold text-foreground">إضافة فئة</Text>
          <TextInput value={name} onChangeText={setName} placeholder="اسم الفئة" placeholderTextColor="#687076" className="bg-background border border-border rounded-xl p-3 text-foreground" />
          <TextInput value={description} onChangeText={setDescription} placeholder="وصف اختياري" placeholderTextColor="#687076" className="bg-background border border-border rounded-xl p-3 text-foreground" />
          <TouchableOpacity disabled={saving} onPress={() => void save()} className="bg-primary rounded-xl p-3 active:opacity-80">
            <Text className="text-center text-white font-semibold">{saving ? 'جاري الحفظ...' : 'حفظ الفئة'}</Text>
          </TouchableOpacity>
        </View>
        <TextInput value={search} onChangeText={setSearch} placeholder="البحث في الفئات" placeholderTextColor="#687076" className="bg-surface border border-border rounded-xl p-3 text-foreground" />
        <FlatList
          data={filtered}
          keyExtractor={category => category.id}
          contentContainerStyle={{ paddingBottom: 20 }}
          renderItem={({ item }) => {
            const count = items.filter(warehouseItem => warehouseItem.categoryId === item.id).length;
            return (
              <View className="bg-surface border border-border rounded-2xl p-4 mb-3 flex-row justify-between items-center">
                <View className="flex-1">
                  <Text className="text-base font-semibold text-foreground">{item.name}</Text>
                  <Text className="text-xs text-muted mt-1">{count} صنف</Text>
                  {item.description ? <Text className="text-xs text-muted mt-1">{item.description}</Text> : null}
                </View>
                <TouchableOpacity onPress={() => Alert.alert('حذف الفئة', 'هل تريد حذف هذه الفئة؟', [{ text: 'إلغاء', style: 'cancel' }, { text: 'حذف', style: 'destructive', onPress: () => void removeCategory(item.id) }])} className="border border-error rounded-lg px-3 py-2 ml-3 active:opacity-70">
                  <Text className="text-error text-xs font-semibold">حذف</Text>
                </TouchableOpacity>
              </View>
            );
          }}
          ListEmptyComponent={<Text className="text-center text-muted py-10">لا توجد فئات بعد.</Text>}
        />
      </View>
    </ScreenContainer>
  );
}
