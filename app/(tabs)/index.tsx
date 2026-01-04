import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useWarehouse } from '@/lib/context/warehouse-context';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';

export default function HomeScreen() {
  const router = useRouter();
  const warehouse = useWarehouse();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await warehouse.refreshData();
    setRefreshing(false);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('ar-SA', {
      style: 'currency',
      currency: 'SAR',
    }).format(value);
  };

  const recentTransactions = warehouse.transactions.slice(-3).reverse() as any[];

  return (
    <ScreenContainer className="p-4">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        showsVerticalScrollIndicator={false}
        refreshControl={undefined}
      >
        <View className="gap-6 pb-8">
          {/* رأس الصفحة */}
          <View className="gap-2">
            <Text className="text-3xl font-bold text-foreground">إدارة المخازن</Text>
            <Text className="text-sm text-muted">مرحباً بك في التطبيق</Text>
          </View>

          {/* بطاقات الملخص */}
          <View className="gap-4">
            {/* إجمالي العناصر */}
            <View className="bg-surface rounded-2xl p-6 border border-border">
              <View className="gap-2">
                <Text className="text-sm text-muted font-medium">إجمالي العناصر</Text>
                <Text className="text-3xl font-bold text-primary">
                  {warehouse.inventorySummary?.totalItems || 0}
                </Text>
              </View>
            </View>

            {/* قيمة المخزون */}
            <View className="bg-surface rounded-2xl p-6 border border-border">
              <View className="gap-2">
                <Text className="text-sm text-muted font-medium">قيمة المخزون</Text>
                <Text className="text-2xl font-bold text-success">
                  {formatCurrency(warehouse.inventorySummary?.totalValue || 0)}
                </Text>
              </View>
            </View>

            {/* المبيعات */}
            <View className="bg-surface rounded-2xl p-6 border border-border">
              <View className="gap-2">
                <Text className="text-sm text-muted font-medium">إجمالي المبيعات</Text>
                <Text className="text-2xl font-bold text-primary">
                  {formatCurrency(warehouse.salesSummary?.totalSales || 0)}
                </Text>
              </View>
            </View>

            {/* المشتريات */}
            <View className="bg-surface rounded-2xl p-6 border border-border">
              <View className="gap-2">
                <Text className="text-sm text-muted font-medium">إجمالي المشتريات</Text>
                <Text className="text-2xl font-bold text-warning">
                  {formatCurrency(warehouse.purchaseSummary?.totalPurchases || 0)}
                </Text>
              </View>
            </View>
          </View>

          {/* آخر المعاملات */}
          <View className="gap-3">
            <View className="flex-row justify-between items-center">
              <Text className="text-lg font-semibold text-foreground">آخر المعاملات</Text>
              <TouchableOpacity
                onPress={() => router.push('/(tabs)/transactions')}
                className="px-3 py-1"
              >
                <Text className="text-sm text-primary font-medium">عرض الكل</Text>
              </TouchableOpacity>
            </View>

            {recentTransactions.length > 0 ? (
              <View className="gap-2">
                {recentTransactions.map((transaction: any) => (
                  <View
                    key={transaction.id}
                    className="bg-surface rounded-lg p-4 border border-border flex-row justify-between items-center"
                  >
                    <View className="flex-1 gap-1">
                      <Text className="text-sm font-medium text-foreground">
                        {transaction.type === 'purchase' ? 'شراء' : 'بيع'}
                      </Text>
                      <Text className="text-xs text-muted">
                        {new Date(transaction.date).toLocaleDateString('ar-SA')}
                      </Text>
                    </View>
                    <Text
                      className={`text-sm font-semibold ${
                        transaction.type === 'purchase' ? 'text-warning' : 'text-success'
                      }`}
                    >
                      {formatCurrency(transaction.quantity * transaction.price)}
                    </Text>
                  </View>
                ))}
              </View>
            ) : (
              <View className="bg-surface rounded-lg p-6 items-center justify-center border border-border">
                <Text className="text-sm text-muted">لا توجد معاملات حتى الآن</Text>
              </View>
            )}
          </View>

          {/* عناصر منخفضة المخزون */}
          {warehouse.inventorySummary?.lowStockItems?.length > 0 && (
            <View className="gap-3">
              <View className="flex-row justify-between items-center">
                <Text className="text-lg font-semibold text-foreground">تنبيهات المخزون</Text>
              </View>              <View className="gap-2">
                {warehouse.inventorySummary?.lowStockItems?.slice(0, 3).map((item: any) => (
                  <View
                    key={item.id}
                    className="bg-error/10 rounded-lg p-4 border border-error/30 flex-row justify-between items-center"
                  >
                    <View className="flex-1 gap-1">
                      <Text className="text-sm font-medium text-foreground">{item.name}</Text>
                      <Text className="text-xs text-muted">الكمية: {item.quantity}</Text>
                    </View>
                    <View className="bg-error/20 rounded-full px-3 py-1">
                      <Text className="text-xs font-semibold text-error">منخفض</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* أزرار سريعة */}
          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">عمليات سريعة</Text>
            <View className="gap-2">
              <TouchableOpacity
                onPress={() => router.push('/(tabs)/inventory')}
                className="bg-primary rounded-lg p-4 active:opacity-80"
              >
                <Text className="text-center text-white font-semibold">إدارة العناصر</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => router.push('/(tabs)/add-transaction')}
                className="bg-success rounded-lg p-4 active:opacity-80"
              >
                <Text className="text-center text-white font-semibold">إضافة معاملة</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => router.push('/(tabs)/customers')}
                className="bg-warning rounded-lg p-4 active:opacity-80"
              >
                <Text className="text-center text-white font-semibold">العملاء</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => router.push('/(tabs)/suppliers')}
                className="bg-muted rounded-lg p-4 active:opacity-80"
              >
                <Text className="text-center text-white font-semibold">الموردين</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
