import { ScrollView, Text, View, TouchableOpacity, TextInput, Alert } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useWarehouse } from '@/lib/context/warehouse-context';
import { useRouter } from 'expo-router';
import { useState } from 'react';

export default function AddItemScreen() {
  const router = useRouter();
  const warehouse = useWarehouse();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState('');
  const [price, setPrice] = useState('');
  const [supplierId, setSupplierId] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAddItem = async () => {
    if (!name.trim()) {
      Alert.alert('خطأ', 'يرجى إدخال اسم العنصر');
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

    setLoading(true);
    try {
      await warehouse.addItem({
        name: name.trim(),
        description: description.trim(),
        quantity: Number(quantity),
        price: Number(price),
        supplierId: supplierId || 'default',
      });
      Alert.alert('نجاح', 'تم إضافة العنصر بنجاح');
      router.back();
    } catch (error) {
      Alert.alert('خطأ', 'حدث خطأ أثناء إضافة العنصر');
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
            <Text className="text-2xl font-bold text-foreground">إضافة عنصر جديد</Text>
            <Text className="text-sm text-muted">أدخل بيانات العنصر الجديد</Text>
          </View>

          {/* النموذج */}
          <View className="gap-4">
            {/* اسم العنصر */}
            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">اسم العنصر</Text>
              <TextInput
                placeholder="أدخل اسم العنصر"
                placeholderTextColor="#687076"
                value={name}
                onChangeText={setName}
                className="bg-surface border border-border rounded-lg p-3 text-foreground"
              />
            </View>

            {/* الوصف */}
            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">الوصف</Text>
              <TextInput
                placeholder="أدخل وصف العنصر (اختياري)"
                placeholderTextColor="#687076"
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
                className="bg-surface border border-border rounded-lg p-3 text-foreground"
              />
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
          </View>

          {/* الأزرار */}
          <View className="gap-3 mt-auto">
            <TouchableOpacity
              onPress={handleAddItem}
              disabled={loading}
              className={`rounded-lg p-4 ${loading ? 'bg-primary/50' : 'bg-primary'} active:opacity-80`}
            >
              <Text className="text-center text-white font-semibold">
                {loading ? 'جاري الإضافة...' : 'إضافة العنصر'}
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
    </ScreenContainer>
  );
}
