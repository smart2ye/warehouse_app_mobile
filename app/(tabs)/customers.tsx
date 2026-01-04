import { ScrollView, Text, View, TouchableOpacity, FlatList, TextInput, Alert } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useWarehouse } from '@/lib/context/warehouse-context';
import { useRouter } from 'expo-router';
import { useState } from 'react';

export default function CustomersScreen() {
  const router = useRouter();
  const warehouse = useWarehouse();
  const [searchText, setSearchText] = useState('');

  const filteredCustomers = warehouse.customers.filter((customer) =>
    customer.name.toLowerCase().includes(searchText.toLowerCase())
  );

  const handleDeleteCustomer = (id: string, name: string) => {
    Alert.alert(
      'حذف العميل',
      `هل أنت متأكد من حذف "${name}"؟`,
      [
        { text: 'إلغاء', onPress: () => {}, style: 'cancel' },
        {
          text: 'حذف',
          onPress: async () => {
            await warehouse.deleteCustomer(id);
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
        <View className="gap-1">
          <Text className="text-xs text-muted">الهاتف: {item.phone}</Text>
          <Text className="text-xs text-muted">المدينة: {item.city}</Text>
        </View>
      </View>
      <View className="flex-row gap-2">
        <TouchableOpacity
          onPress={() => handleDeleteCustomer(item.id, item.name)}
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
          <Text className="text-2xl font-bold text-foreground">العملاء</Text>
          <Text className="text-sm text-muted">إجمالي العملاء: {warehouse.customers.length}</Text>
        </View>

        {/* البحث */}
        <View className="gap-2">
          <TextInput
            placeholder="ابحث عن عميل..."
            placeholderTextColor="#687076"
            value={searchText}
            onChangeText={setSearchText}
            className="bg-surface border border-border rounded-lg p-3 text-foreground"
          />
        </View>

        {/* قائمة العملاء */}
        <FlatList
          data={filteredCustomers}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center py-8">
              <Text className="text-sm text-muted">لا توجد عملاء</Text>
            </View>
          }
        />

        {/* زر إضافة عميل */}
        <TouchableOpacity
          onPress={() => router.push('/(tabs)/add-customer')}
          className="bg-primary rounded-lg p-4 mt-auto active:opacity-80"
        >
          <Text className="text-center text-white font-semibold">إضافة عميل جديد</Text>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
}
