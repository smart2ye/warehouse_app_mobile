import { useMemo, useState } from 'react';
import { Alert, FlatList, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { useWarehouse } from '@/lib/context/warehouse-context';

export default function ItemsScreen() {
  const router = useRouter();
  const { items, categories, deleteItem, index } = useWarehouse();
  const [search, setSearch] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState('all');

  const filteredItems = useMemo(() => {
    const term = search.trim().toLowerCase();

    return items.filter(item => {
      const category = index.categoriesById.get(item.categoryId);
      const matchesCategory =
        selectedCategoryId === 'all' || item.categoryId === selectedCategoryId;

      const searchableText = [
        item.name,
        item.description ?? '',
        category?.name ?? '',
      ].join(' ').toLowerCase();

      return matchesCategory && (!term || searchableText.includes(term));
    });
  }, [items, index, search, selectedCategoryId]);

  const removeItem = async (id: string) => {
    try {
      await deleteItem(id);
    } catch (error) {
      Alert.alert('تعذر حذف الصنف', error instanceof Error ? error.message : 'حدث خطأ غير متوقع.');
    }
  };

  const confirmDelete = (id: string, name: string) => {
    Alert.alert('حذف الصنف', `هل تريد حذف «${name}»؟`, [
      { text: 'إلغاء', style: 'cancel' },
      { text: 'حذف', style: 'destructive', onPress: () => void removeItem(id) },
    ]);
  };

  return (
    <ScreenContainer className="p-4">
      <View className="flex-1 gap-4">
        <View>
          <Text className="text-2xl font-bold text-foreground">الأصناف</Text>
          <Text className="text-sm text-muted mt-1">إدارة الأصناف والكميات الحالية دون تسعير</Text>
        </View>

        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="البحث باسم الصنف"
          placeholderTextColor="#687076"
          className="bg-surface border border-border rounded-xl p-3 text-foreground"
        />

        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View className="flex-row gap-2">
            <TouchableOpacity
              onPress={() => setSelectedCategoryId('all')}
              className={`rounded-xl px-4 py-2 ${selectedCategoryId === 'all' ? 'bg-primary' : 'bg-surface border border-border'}`}
            >
              <Text className={`text-xs font-semibold ${selectedCategoryId === 'all' ? 'text-white' : 'text-foreground'}`}>
                كل الفئات
              </Text>
            </TouchableOpacity>

            {categories.map(category => (
              <TouchableOpacity
                key={category.id}
                onPress={() => setSelectedCategoryId(category.id)}
                className={`rounded-xl px-4 py-2 ${selectedCategoryId === category.id ? 'bg-primary' : 'bg-surface border border-border'}`}
              >
                <Text className={`text-xs font-semibold ${selectedCategoryId === category.id ? 'text-white' : 'text-foreground'}`}>
                  {category.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        <FlatList
          data={filteredItems}
          keyExtractor={item => item.id}
          contentContainerStyle={{ paddingBottom: 16 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const category = index.categoriesById.get(item.categoryId)?.name || 'غير مصنف';
            return (
              <View className="bg-surface border border-border rounded-2xl p-4 mb-3">
                <View className="flex-row justify-between items-start">
                  <View className="flex-1">
                    <Text className="text-base font-semibold text-foreground">{item.name}</Text>
                    <Text className="text-xs text-muted mt-1">الفئة: {category}</Text>
                    {item.description ? <Text className="text-xs text-muted mt-1">{item.description}</Text> : null}
                  </View>
                  <View className="bg-primary/10 rounded-xl px-3 py-2 ml-3">
                    <Text className="text-xs text-muted">الكمية</Text>
                    <Text className="text-lg font-bold text-primary text-center">{item.currentQuantity}</Text>
                  </View>
                </View>
                <TouchableOpacity
                  onPress={() => confirmDelete(item.id, item.name)}
                  className="mt-3 border border-error rounded-xl p-2 active:opacity-70"
                >
                  <Text className="text-center text-error font-medium">حذف الصنف</Text>
                </TouchableOpacity>
              </View>
            );
          }}
          ListEmptyComponent={
            <View className="items-center py-10">
              <Text className="text-sm text-muted">{search ? 'لا توجد نتائج مطابقة' : 'لا توجد أصناف بعد'}</Text>
            </View>
          }
        />

        <TouchableOpacity
          onPress={() => router.push('/(tabs)/add-item')}
          className="bg-primary rounded-xl p-4 active:opacity-80"
        >
          <Text className="text-center text-white font-semibold">إضافة صنف جديد</Text>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
}
