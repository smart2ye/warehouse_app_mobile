import { ScrollView, Text, View, TouchableOpacity, TextInput, Alert, FlatList, Modal } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useWarehouse } from '@/lib/context/warehouse-context';
import { useRouter } from 'expo-router';
import { useState } from 'react';

export default function AddTransactionScreen() {
  const router = useRouter();
  const warehouse = useWarehouse();
  const [type, setType] = useState<'purchase' | 'sale'>('purchase');
  const [itemId, setItemId] = useState('');
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [showItemPicker, setShowItemPicker] = useState(false);
  const [showContactPicker, setShowContactPicker] = useState(false);

  const selectedItem = warehouse.items.find(item => item.id === itemId);
  const selectedContact = type === 'purchase'
    ? warehouse.suppliers.find(s => s.id === supplierId)
    : warehouse.customers.find(c => c.id === customerId);

  const handleAddTransaction = async () => {
    if (!itemId) {
      Alert.alert('خطأ', 'يرجى اختيار عنصر');
      return;
    }
    if (!quantity || isNaN(Number(quantity))) {
      Alert.alert('خطأ', 'يرجى إدخال كمية صحيحة');
      return;
    }
    if (!price || isNaN(Number(price))) {
      Alert.alert('خطأ', 'يرجى إدخال سعر صحيح');
      return;
    }
    if (type === 'purchase' && !supplierId) {
      Alert.alert('خطأ', 'يرجى اختيار مورد');
      return;
    }
    if (type === 'sale' && !customerId) {
      Alert.alert('خطأ', 'يرجى اختيار عميل');
      return;
    }

    setLoading(true);
    try {
      await warehouse.addTransaction({
        type,
        itemId,
        quantity: Number(quantity),
        price: Number(price),
        customerId: type === 'sale' ? customerId : undefined,
        supplierId: type === 'purchase' ? supplierId : undefined,
        date: new Date(),
        notes: notes.trim(),
      });
      Alert.alert('نجاح', 'تم إضافة المعاملة بنجاح');
      router.back();
    } catch (error) {
      Alert.alert('خطأ', 'حدث خطأ أثناء إضافة المعاملة');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} showsVerticalScrollIndicator={false}>
        <View className="gap-6 pb-8">
          {/* الرأس */}
          <View className="gap-2">
            <Text className="text-2xl font-bold text-foreground">إضافة معاملة جديدة</Text>
            <Text className="text-sm text-muted">أدخل بيانات المعاملة</Text>
          </View>

          {/* نوع المعاملة */}
          <View className="gap-2">
            <Text className="text-sm font-medium text-foreground">نوع المعاملة</Text>
            <View className="flex-row gap-2">
              <TouchableOpacity
                onPress={() => {
                  setType('purchase');
                  setSupplierId('');
                }}
                className={`flex-1 rounded-lg p-3 ${type === 'purchase' ? 'bg-warning' : 'bg-surface border border-border'}`}
              >
                <Text className={`text-center font-medium ${type === 'purchase' ? 'text-white' : 'text-foreground'}`}>
                  شراء
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  setType('sale');
                  setCustomerId('');
                }}
                className={`flex-1 rounded-lg p-3 ${type === 'sale' ? 'bg-success' : 'bg-surface border border-border'}`}
              >
                <Text className={`text-center font-medium ${type === 'sale' ? 'text-white' : 'text-foreground'}`}>
                  بيع
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* النموذج */}
          <View className="gap-4">
            {/* اختيار العنصر */}
            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">العنصر</Text>
              <TouchableOpacity
                onPress={() => setShowItemPicker(true)}
                className="bg-surface border border-border rounded-lg p-3 flex-row justify-between items-center"
              >
                <Text className={selectedItem ? 'text-foreground font-medium' : 'text-muted'}>
                  {selectedItem ? selectedItem.name : 'اختر عنصر'}
                </Text>
                <Text className="text-muted">▼</Text>
              </TouchableOpacity>
            </View>

            {/* الكمية */}
            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">الكمية</Text>
              <TextInput
                placeholder="أدخل الكمية"
                placeholderTextColor="#687076"
                value={quantity}
                onChangeText={setQuantity}
                keyboardType="decimal-pad"
                className="bg-surface border border-border rounded-lg p-3 text-foreground"
              />
            </View>

            {/* السعر */}
            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">السعر</Text>
              <TextInput
                placeholder="أدخل السعر"
                placeholderTextColor="#687076"
                value={price}
                onChangeText={setPrice}
                keyboardType="decimal-pad"
                className="bg-surface border border-border rounded-lg p-3 text-foreground"
              />
            </View>

            {/* اختيار العميل/المورد */}
            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">
                {type === 'purchase' ? 'المورد' : 'العميل'}
              </Text>
              <TouchableOpacity
                onPress={() => setShowContactPicker(true)}
                className="bg-surface border border-border rounded-lg p-3 flex-row justify-between items-center"
              >
                <Text className={selectedContact ? 'text-foreground font-medium' : 'text-muted'}>
                  {selectedContact ? selectedContact.name : `اختر ${type === 'purchase' ? 'مورد' : 'عميل'}`}
                </Text>
                <Text className="text-muted">▼</Text>
              </TouchableOpacity>
            </View>

            {/* الملاحظات */}
            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">الملاحظات</Text>
              <TextInput
                placeholder="أدخل ملاحظات (اختياري)"
                placeholderTextColor="#687076"
                value={notes}
                onChangeText={setNotes}
                multiline
                numberOfLines={3}
                className="bg-surface border border-border rounded-lg p-3 text-foreground"
              />
            </View>
          </View>

          {/* الأزرار */}
          <View className="gap-3 mt-auto">
            <TouchableOpacity
              onPress={handleAddTransaction}
              disabled={loading}
              className={`rounded-lg p-4 ${loading ? 'bg-primary/50' : 'bg-primary'} active:opacity-80`}
            >
              <Text className="text-center text-white font-semibold">
                {loading ? 'جاري الإضافة...' : 'إضافة المعاملة'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => router.back()}
              disabled={loading}
              className="bg-surface border border-border rounded-lg p-4 active:opacity-80"
            >
              <Text className="text-center text-foreground font-semibold">إلغاء</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* منتقي العناصر */}
      <Modal
        visible={showItemPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowItemPicker(false)}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-background rounded-t-2xl p-4 max-h-96">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-bold text-foreground">اختر عنصر</Text>
              <TouchableOpacity onPress={() => setShowItemPicker(false)}>
                <Text className="text-primary font-semibold">إغلاق</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={warehouse.items}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => {
                    setItemId(item.id);
                    setShowItemPicker(false);
                  }}
                  className="bg-surface border border-border rounded-lg p-3 mb-2"
                >
                  <Text className="text-foreground font-medium">{item.name}</Text>
                  <Text className="text-xs text-muted">الكمية: {item.quantity}</Text>
                </TouchableOpacity>
              )}
              keyExtractor={(item) => item.id}
            />
          </View>
        </View>
      </Modal>

      {/* منتقي العميل/المورد */}
      <Modal
        visible={showContactPicker}
        transparent
        animationType="slide"
        onRequestClose={() => setShowContactPicker(false)}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-background rounded-t-2xl p-4 max-h-96">
            <View className="flex-row justify-between items-center mb-4">
              <Text className="text-lg font-bold text-foreground">
                {type === 'purchase' ? 'اختر مورد' : 'اختر عميل'}
              </Text>
              <TouchableOpacity onPress={() => setShowContactPicker(false)}>
                <Text className="text-primary font-semibold">إغلاق</Text>
              </TouchableOpacity>
            </View>
            <FlatList
              data={type === 'purchase' ? warehouse.suppliers : warehouse.customers}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => {
                    if (type === 'purchase') {
                      setSupplierId(item.id);
                    } else {
                      setCustomerId(item.id);
                    }
                    setShowContactPicker(false);
                  }}
                  className="bg-surface border border-border rounded-lg p-3 mb-2"
                >
                  <Text className="text-foreground font-medium">{item.name}</Text>
                  <Text className="text-xs text-muted">{item.phone}</Text>
                </TouchableOpacity>
              )}
              keyExtractor={(item) => item.id}
            />
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
