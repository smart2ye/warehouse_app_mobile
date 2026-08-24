import { ScrollView, Text, View, TouchableOpacity } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useRouter } from 'expo-router';
import { useWarehouse } from '@/lib/context/warehouse-context';

export default function HomeScreen() {
  const router = useRouter();
  const { items, categories, movements, isLoading } = useWarehouse();

  const incomingQuantity = movements
    .filter(movement => movement.type === 'incoming')
    .reduce((total, movement) => total + movement.quantity, 0);
  const outgoingQuantity = movements
    .filter(movement => movement.type === 'outgoing')
    .reduce((total, movement) => total + movement.quantity, 0);
  const returnedQuantity = movements
    .filter(movement => movement.type === 'returned')
    .reduce((total, movement) => total + movement.quantity, 0);
  const stockQuantity = items.reduce((total, item) => total + item.currentQuantity, 0);

  const quickActions = [
    { title: 'إدارة الأصناف', subtitle: 'إضافة ومراجعة كميات الأصناف', path: '/(tabs)/items' as const },
    { title: 'تسجيل حركة', subtitle: 'وارد، منصرف أو مرتجع', path: '/(tabs)/add-movement' as const },
    { title: 'التقارير', subtitle: 'مخزون وحركة مع تصدير PDF', path: '/(tabs)/reports' as const },
    { title: 'إدارة الفئات', subtitle: 'تنظيم الأصناف حسب الفئات', path: '/(tabs)/categories' as const },
  ];

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="gap-5 pb-8">
          <View className="gap-1">
            <Text className="text-3xl font-bold text-foreground">إدارة المخازن</Text>
            <Text className="text-sm text-muted">وارد، منصرف، مرتجع وتقارير كمية</Text>
          </View>

          {isLoading ? (
            <View className="bg-surface rounded-2xl p-5 border border-border">
              <Text className="text-sm text-muted">جاري تحميل بيانات المخزن...</Text>
            </View>
          ) : (
            <>
              <View className="gap-3">
                <Text className="text-lg font-semibold text-foreground">ملخص المخزون</Text>
                <View className="flex-row gap-3">
                  <View className="flex-1 bg-primary/10 rounded-2xl p-4 border border-primary/20">
                    <Text className="text-xs text-muted">عدد الأصناف</Text>
                    <Text className="text-2xl font-bold text-primary mt-1">{items.length}</Text>
                  </View>
                  <View className="flex-1 bg-primary/10 rounded-2xl p-4 border border-primary/20">
                    <Text className="text-xs text-muted">كمية المخزون</Text>
                    <Text className="text-2xl font-bold text-primary mt-1">{stockQuantity}</Text>
                  </View>
                </View>
              </View>

              <View className="gap-3">
                <Text className="text-lg font-semibold text-foreground">ملخص الحركات</Text>
                <View className="gap-2">
                  <View className="bg-blue-500/10 rounded-xl p-3 border border-blue-500/20 flex-row justify-between">
                    <Text className="text-sm text-foreground">الوارد</Text>
                    <Text className="text-sm font-bold text-blue-600">{incomingQuantity}</Text>
                  </View>
                  <View className="bg-orange-500/10 rounded-xl p-3 border border-orange-500/20 flex-row justify-between">
                    <Text className="text-sm text-foreground">المنصرف</Text>
                    <Text className="text-sm font-bold text-orange-600">{outgoingQuantity}</Text>
                  </View>
                  <View className="bg-green-500/10 rounded-xl p-3 border border-green-500/20 flex-row justify-between">
                    <Text className="text-sm text-foreground">المرتجع</Text>
                    <Text className="text-sm font-bold text-green-600">{returnedQuantity}</Text>
                  </View>
                </View>
              </View>
            </>
          )}

          <View className="gap-3">
            <Text className="text-lg font-semibold text-foreground">إجراءات سريعة</Text>
            {quickActions.map(action => (
              <TouchableOpacity
                key={action.title}
                onPress={() => router.push(action.path)}
                className="bg-surface border border-border rounded-2xl p-4 active:opacity-80"
              >
                <Text className="text-base font-semibold text-foreground">{action.title}</Text>
                <Text className="text-xs text-muted mt-1">{action.subtitle}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <View className="bg-surface border border-border rounded-2xl p-4">
            <Text className="text-xs text-muted">الفئات المسجلة</Text>
            <Text className="text-xl font-bold text-foreground mt-1">{categories.length}</Text>
          </View>

          <View className="items-center py-4">
            <Text className="text-xs text-muted">تطوير: عبدالقادر مهدلي</Text>
            <Text className="text-xs text-muted mt-1">الحلول الذكية للتسويق الرقمي ©2026</Text>
            <Text className="text-xs text-muted mt-1">فيسبوك: @abdulqader.mahdly | واتساب: +967737254619</Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
