import { useState } from 'react';
import { Alert, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useWarehouse } from '@/lib/context/warehouse-context';
import { DateRange, Movement } from '@/lib/types/warehouse';
import {
  createInventoryReport,
  createMovementHistoryReport,
  createMovementReport,
  exportReportToPDF,
} from '@/lib/services/pdf-export';

function parseDate(value: string, endOfDay = false): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const date = new Date(`${value}T${endOfDay ? '23:59:59.999' : '00:00:00'}`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export default function ReportsScreen() {
  const warehouse = useWarehouse();
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [busy, setBusy] = useState<string | null>(null);

  const getDateRange = (): DateRange | undefined => {
    if (!from && !to) return undefined;
    const startDate = parseDate(from || '1970-01-01');
    const endDate = parseDate(to || new Date().toISOString().slice(0, 10), true);
    if (!startDate || !endDate || startDate > endDate) {
      Alert.alert('نطاق غير صحيح', 'استخدم صيغة YYYY-MM-DD وتأكد من ترتيب التاريخين.');
      return undefined;
    }
    return { startDate, endDate };
  };

  const getFilteredMovements = async (type?: Movement['type'], range?: DateRange) => {
    const movements = type ? await warehouse.getMovementsByType(type) : warehouse.movements;
    return range
      ? movements.filter(movement => {
          const time = new Date(movement.date).getTime();
          return time >= range.startDate.getTime() && time <= range.endDate.getTime();
        })
      : movements;
  };

  const exportReport = async (kind: 'inventory' | 'incoming' | 'outgoing' | 'returned' | 'history') => {
    const range = kind === 'inventory' ? undefined : getDateRange();
    if ((from || to) && !range) return;
    setBusy(kind);
    try {
      let report;
      if (kind === 'inventory') {
        report = createInventoryReport(warehouse.items, warehouse.categories);
      } else if (kind === 'incoming') {
        report = createMovementReport(await getFilteredMovements('incoming', range), warehouse.items, 'تقرير الوارد');
      } else if (kind === 'outgoing') {
        report = createMovementReport(await getFilteredMovements('outgoing', range), warehouse.items, 'تقرير المنصرف');
      } else if (kind === 'returned') {
        report = createMovementReport(await getFilteredMovements('returned', range), warehouse.items, 'تقرير المرتجع');
      } else {
        report = createMovementHistoryReport(await getFilteredMovements(undefined, range), warehouse.items);
      }

      const result = await exportReportToPDF(report);
      if (!result.shared && result.uri) {
        Alert.alert('تم إنشاء التقرير', 'تم إنشاء ملف PDF. يمكنك حفظه من نافذة المشاركة.');
      }
    } catch (error) {
      Alert.alert('تعذر تصدير التقرير', error instanceof Error ? error.message : 'حدث خطأ غير متوقع.');
    } finally {
      setBusy(null);
    }
  };

  const reportCards = [
    { key: 'inventory' as const, title: 'تقرير المخزون', subtitle: 'الأصناف والكميات الحالية' },
    { key: 'incoming' as const, title: 'تقرير الوارد', subtitle: 'حركات الاستلام حسب الفترة' },
    { key: 'outgoing' as const, title: 'تقرير المنصرف', subtitle: 'حركات الصرف حسب الفترة' },
    { key: 'returned' as const, title: 'تقرير المرتجع', subtitle: 'حركات الإرجاع حسب الفترة' },
    { key: 'history' as const, title: 'حركة المخزون', subtitle: 'الوارد والمنصرف والمرتجع في جدول واحد' },
  ];

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ paddingBottom: 28 }} showsVerticalScrollIndicator={false}>
        <View className="gap-5">
          <View>
            <Text className="text-2xl font-bold text-foreground">التقارير</Text>
            <Text className="text-sm text-muted mt-1">تقارير كمية قابلة للتصدير إلى PDF</Text>
          </View>
          <View className="bg-surface border border-border rounded-2xl p-4 gap-3">
            <Text className="text-sm font-semibold text-foreground">النطاق الزمني للحركات</Text>
            <Text className="text-xs text-muted">اترك الحقول فارغة لعرض كل الحركات. الصيغة: YYYY-MM-DD</Text>
            <View className="flex-row gap-2">
              <TextInput value={from} onChangeText={setFrom} placeholder="من: 2026-01-01" placeholderTextColor="#687076" className="flex-1 bg-background border border-border rounded-xl p-3 text-foreground" />
              <TextInput value={to} onChangeText={setTo} placeholder="إلى: 2026-12-31" placeholderTextColor="#687076" className="flex-1 bg-background border border-border rounded-xl p-3 text-foreground" />
            </View>
            <TouchableOpacity onPress={() => { setFrom(''); setTo(''); }} className="self-start px-3 py-2 rounded-lg border border-border active:opacity-70">
              <Text className="text-xs text-muted">مسح النطاق</Text>
            </TouchableOpacity>
          </View>
          <View className="gap-3">
            {reportCards.map(card => (
              <View key={card.key} className="bg-surface border border-border rounded-2xl p-4">
                <Text className="text-base font-semibold text-foreground">{card.title}</Text>
                <Text className="text-xs text-muted mt-1">{card.subtitle}</Text>
                <TouchableOpacity disabled={Boolean(busy)} onPress={() => void exportReport(card.key)} className="bg-primary rounded-xl p-3 mt-3 active:opacity-80">
                  <Text className="text-center text-white font-semibold">{busy === card.key ? 'جاري إنشاء PDF...' : 'تصدير PDF'}</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
          <View className="bg-primary/10 border border-primary/20 rounded-2xl p-4 gap-1">
            <Text className="text-sm font-semibold text-foreground">ملخص سريع</Text>
            <Text className="text-xs text-muted">الأصناف: {warehouse.items.length}</Text>
            <Text className="text-xs text-muted">كمية المخزون: {warehouse.items.reduce((total, item) => total + item.currentQuantity, 0)}</Text>
            <Text className="text-xs text-muted">الحركات المسجلة: {warehouse.movements.length}</Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
