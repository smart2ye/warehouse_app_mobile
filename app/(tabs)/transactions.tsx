import { ScrollView, Text, View, TouchableOpacity, FlatList, Alert } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useWarehouse } from '@/lib/context/warehouse-context';
import { useRouter } from 'expo-router';
import { useState } from 'react';

export default function TransactionsScreen() {
  const router = useRouter();
  const warehouse = useWarehouse();
  const [filterType, setFilterType] = useState<'all' | 'purchase' | 'sale'>('all');

  const filteredTransactions = warehouse.transactions.filter((transaction) => {
    if (filterType === 'all') return true;
    return transaction.type === filterType;
  }).reverse();

  const handleDeleteTransaction = (id: string) => {
    Alert.alert(
      'حذف المعاملة',
      'هل أنت متأكد من حذف هذه المعاملة؟',
      [
        { text: 'إلغاء', onPress: () => {}, style: 'cancel' },
        {
          text: 'حذف',
          onPress: async () => {
            await warehouse.deleteTransaction(id);
          },
          style: 'destructive',
        },
      ]
    );
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: 'SAR',
    }).format(value);
  };

  const renderItem = ({ item }: any) => (
    <View className="bg-surface rounded-lg p-4 border border-border mb-2">
      <View className="flex-row justify-between items-start mb-2">
        <View className="flex-1 gap-1">
          <View className="flex-row gap-2 items-center">
            <View
              className={`rounded-full px-3 py-1 ${
                item.type === 'purchase' ? 'bg-warning/20' : 'bg-success/20'
              }`}
            >
              <Text
                className={`text-xs font-semibold ${
                  item.type === 'purchase' ? 'text-warning' : 'text-success'
                }`}
              >
                {item.type === 'purchase' ? 'شراء' : 'بيع'}
              </Text>
            </View>
            <Text className="text-xs text-muted">
              {new Date(item.date).toLocaleDateString('ar-SA')}
            </Text>
          </View>
          <Text className="text-sm text-muted">الكمية: {item.quantity}</Text>
        </View>
        <Text className="text-sm font-semibold text-foreground">
          {formatCurrency(item.quantity * item.price)}
        </Text>
      </View>
      <View className="flex-row gap-2 pt-2 border-t border-border">
        <TouchableOpacity
          onPress={() => handleDeleteTransaction(item.id)}
          className="flex-1 bg-error rounded px-3 py-2 active:opacity-80"
        >
          <Text className="text-center text-xs text-white font-medium">حذف</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <ScreenContainer className="p-4">
      <View className="gap-4 flex-1">
        {/* الرأس */}
        <View className="gap-2">
          <Text className="text-2xl font-bold text-foreground">المعاملات</Text>
          <Text className="text-sm text-muted">إجمالي المعاملات: {warehouse.transactions.length}</Text>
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
            onPress={() => setFilterType('purchase')}
            className={`flex-1 rounded-lg p-2 ${filterType === 'purchase' ? 'bg-warning' : 'bg-surface border border-border'}`}
          >
            <Text className={`text-center text-xs font-medium ${filterType === 'purchase' ? 'text-white' : 'text-foreground'}`}>
              شراء
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setFilterType('sale')}
            className={`flex-1 rounded-lg p-2 ${filterType === 'sale' ? 'bg-success' : 'bg-surface border border-border'}`}
          >
            <Text className={`text-center text-xs font-medium ${filterType === 'sale' ? 'text-white' : 'text-foreground'}`}>
              بيع
            </Text>
          </TouchableOpacity>
        </View>

        {/* قائمة المعاملات */}
        <FlatList
          data={filteredTransactions}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center py-8">
              <Text className="text-sm text-muted">لا توجد معاملات</Text>
            </View>
          }
        />

        {/* زر إضافة معاملة */}
        <TouchableOpacity
          onPress={() => router.push('/(tabs)/add-transaction')}
          className="bg-primary rounded-lg p-4 mt-auto active:opacity-80"
        >
          <Text className="text-center text-white font-semibold">إضافة معاملة جديدة</Text>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
}
