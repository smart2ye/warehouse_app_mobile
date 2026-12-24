import { useMemo, useState } from 'react';
import { Alert, FlatList, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useWarehouse } from '@/lib/context/warehouse-context';
import { useRouter } from 'expo-router';
import { Movement } from '@/lib/types/warehouse';

const filters: Array<{ key: 'all' | Movement['type']; label: string }> = [
  { key: 'all', label: 'الكل' },
  { key: 'incoming', label: 'وارد' },
  { key: 'outgoing', label: 'منصرف' },
  { key: 'returned', label: 'مرتجع' },
];

function labelForType(type: Movement['type']) {
  if (type === 'incoming') return { label: 'وارد', color: 'text-blue-600', background: 'bg-blue-500/10' };
  if (type === 'outgoing') return { label: 'منصرف', color: 'text-orange-600', background: 'bg-orange-500/10' };
  return { label: 'مرتجع', color: 'text-green-600', background: 'bg-green-500/10' };
}

export default function MovementsScreen() {
  const router = useRouter();
  const { movements, deleteMovement, index } = useWarehouse();
  const [filter, setFilter] = useState<'all' | Movement['type']>('all');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();

    return movements
      .filter(movement => {
        const matchesType = filter === 'all' || movement.type === filter;
        const itemName = index.itemsById.get(movement.itemId)?.name ?? '';

        const searchableText = [
          itemName,
          movement.customerName ?? '',
          movement.invoiceNumber ?? '',
          movement.notes ?? '',
        ].join(' ').toLowerCase();

        return matchesType && (!term || searchableText.includes(term));
      })
      .slice()
      .reverse();
  }, [movements, filter, search, index]);

  const confirmDelete = (id: string) => {
    Alert.alert('حذف الحركة', 'سيتم عكس أثر الحركة على كمية الصنف.', [
      { text: 'إلغاء', style: 'cancel' },
      { text: 'حذف', style: 'destructive', onPress: () => void deleteMovement(id) },
    ]);
  };

  return (
    <ScreenContainer className="p-4">
      <View className="flex-1 gap-4">
        <View>
          <Text className="text-2xl font-bold text-foreground">الحركات</Text>
          <Text className="text-sm text-muted mt-1">سجل الوارد والمنصرف والمرتجع</Text>
        </View>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="ابحث بالصنف أو العميل أو رقم الفاتورة أو الملاحظات..."
          placeholderTextColor="#888888"
          className="bg-surface border border-border rounded-xl px-4 py-3 text-foreground"
          textAlign="right"
        />
        <View className="flex-row gap-2">
          {filters.map(option => (
            <TouchableOpacity key={option.key} onPress={() => setFilter(option.key)} className={`flex-1 rounded-xl p-2 ${filter === option.key ? 'bg-primary' : 'bg-surface border border-border'}`}>
              <Text className={`text-center text-xs font-semibold ${filter === option.key ? 'text-white' : 'text-foreground'}`}>{option.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <FlatList
          data={filtered}
          keyExtractor={movement => movement.id}
          contentContainerStyle={{ paddingBottom: 18 }}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const itemName = index.itemsById.get(item.itemId)?.name || 'عنصر محذوف';
            const type = labelForType(item.type);
            return (
              <View className="bg-surface border border-border rounded-2xl p-4 mb-3">
                <View className="flex-row justify-between items-start">
                  <View className={`rounded-lg px-3 py-2 ${type.background}`}><Text className={`text-xs font-bold ${type.color}`}>{type.label}</Text></View>
                  <View className="flex-1 items-end ml-3">
                    <Text className="text-base font-semibold text-foreground">{itemName}</Text>
                    <Text className="text-xs text-muted mt-1">{new Date(item.date).toLocaleDateString('ar-SA')}</Text>
                  </View>
                </View>
                {item.customerName ? (
                  <View className="flex-row justify-between mt-3">
                    <Text className="text-sm text-muted">العميل</Text>
                    <Text className="text-sm font-semibold text-foreground">{item.customerName}</Text>
                  </View>
                ) : null}
                {item.invoiceNumber ? (
                  <View className="flex-row justify-between mt-2">
                    <Text className="text-sm text-muted">رقم الفاتورة</Text>
                    <Text className="text-sm font-semibold text-foreground">{item.invoiceNumber}</Text>
                  </View>
                ) : null}
                <View className="flex-row justify-between mt-3">
                  <Text className="text-sm text-muted">الكمية</Text>
                  <Text className="text-sm font-bold text-foreground">{item.quantity}</Text>
                </View>
                {item.notes ? <Text className="text-xs text-muted mt-2">ملاحظات: {item.notes}</Text> : null}
                <TouchableOpacity onPress={() => confirmDelete(item.id)} className="border border-error rounded-xl p-2 mt-3 active:opacity-70">
                  <Text className="text-center text-error text-xs font-semibold">حذف الحركة</Text>
                </TouchableOpacity>
              </View>
            );
          }}
          ListEmptyComponent={<Text className="text-center text-muted py-10">لا توجد حركات مطابقة.</Text>}
        />
        <TouchableOpacity onPress={() => router.push('/(tabs)/add-movement')} className="bg-primary rounded-xl p-4 active:opacity-80">
          <Text className="text-center text-white font-semibold">تسجيل حركة جديدة</Text>
        </TouchableOpacity>
      </View>
    </ScreenContainer>
  );
}
