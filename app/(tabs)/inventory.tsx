import { ScrollView, Text, View, TouchableOpacity, FlatList, TextInput, Alert } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useWarehouse } from '@/lib/context/warehouse-context';
import { useRouter } from 'expo-router';
import { useState } from 'react';

export default function InventoryScreen() {
  const router = useRouter();
  const warehouse = useWarehouse();
  const [searchText, setSearchText] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'low' | 'high'>('all');

  const filteredItems = warehouse.items.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchText.toLowerCase());
    if (filterType === 'low') return matchesSearch && item.quantity < 10;
    if (filterType === 'high') return matchesSearch && item.quantity >= 10;
    return matchesSearch;
  });

  const handleDeleteItem = (id: string, name: string) => {
    Alert.alert(
      'حذف العنصر',
      `هل أنت متأكد من حذف "${name}"؟`,
      [
        { text: 'إلغاء', onPress: () => {}, style: 'cancel' },
        {
          text: 'حذف',
          onPress: async () => {
            await warehouse.deleteItem(id);
          },
          style: 'destructive',
        },
      ]
    );
  };

  const renderItem = ({ item }: any) => (
    <View className="bg-surface rounded-lg p-4 border border-border mb-2 flex-row justify-between items-center">
      <View className="flex-1 gap-1">
        <Text className="text-sm font-semibold text-foreground">{item.name}</Text>
        <View className="flex-row gap-2">
          <Text className="text-xs text-muted">الكمية: {item.quantity}</Text>
          <Text className="text-xs text-muted">السعر: {item.price} ر.س</Text>
        </View>
      </View>
      <View className="flex-row gap-2">
        <TouchableOpacity
          onPress={() => handleDeleteItem(item.id, item.name)}
          className="bg-error rounded px-3 py-1 active:opacity-80"
        >
          <Text className="text-xs text-white font-medium">حذف</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <ScreenContainer className="p-4">
      <View className="gap-4 flex-1">
        {/* الرأس */}
        <View className="gap-2">
          <Text className="text-2xl font-bold text-foreground">إدارة العناصر</Text>
          <Text className="text-sm text-muted">إجمالي العناصر: {warehouse.items.length}</Text>
        </View>

        {/* البحث */}
        <View className="gap-2">
          <TextInput
            placeholder="ابحث عن عنصر..."
            placeholderTextColor="#687076"
            value={searchText}
            onChangeText={setSearchText}
            className="bg-surface border border-border rounded-lg p-3 text-foreground"
          />
        </View>

        {/* التصفية */}
        <View className="flex-row gap-2">
          <TouchableOpacity
            onPress={() => setFilterType('all')}
            className={`flex-1 rounded-lg p-2 ${filterType === 'all' ? 'bg-primary' : 'bg-surface border border-border'}`}
          >
            <Text className={`text-center text-xs font-medium ${filterType === 'all' ? 'text-white' : 'text-foreground'}`}>
              الكل
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setFilterType('low')}
            className={`flex-1 rounded-lg p-2 ${filterType === 'low' ? 'bg-error' : 'bg-surface border border-border'}`}
          >
            <Text className={`text-center text-xs font-medium ${filterType === 'low' ? 'text-white' : 'text-foreground'}`}>
              منخفض
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setFilterType('high')}
            className={`flex-1 rounded-lg p-2 ${filterType === 'high' ? 'bg-success' : 'bg-surface border border-border'}`}
          >
            <Text className={`text-center text-xs font-medium ${filterType === 'high' ? 'text-white' : 'text-foreground'}`}>
              عالي
            </Text>
          </TouchableOpacity>
        </View>

        {/* قائمة العناصر */}
        <FlatList
          data={filteredItems}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center py-8">
              <Text className="text-sm text-muted">لا توجد عناصر</Text>
            </View>
          }
        />

        {/* زر إضافة عنصر */}
        <TouchableOpacity
          onPress={() => router.push('/(tabs)/add-item')}
          className="bg-primary rounded-lg p-4 mt-auto active:opacity-80"
        >
          <Text className="text-center text-white font-semibold">إضافة عنصر جديد</Text>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
}
