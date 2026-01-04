import { ScrollView, Text, View, TouchableOpacity, TextInput, Alert } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useWarehouse } from '@/lib/context/warehouse-context';
import { useRouter } from 'expo-router';
import { useState } from 'react';

export default function AddSupplierScreen() {
  const router = useRouter();
  const warehouse = useWarehouse();
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAddSupplier = async () => {
    if (!name.trim()) {
      Alert.alert('خطأ', 'يرجى إدخال اسم المورد');
      return;
    }
    if (!phone.trim()) {
      Alert.alert('خطأ', 'يرجى إدخال رقم الهاتف');
      return;
    }

    setLoading(true);
    try {
      await warehouse.addSupplier({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim(),
        address: address.trim(),
        city: city.trim(),
      });
      Alert.alert('نجاح', 'تم إضافة المورد بنجاح');
      router.back();
    } catch (error) {
      Alert.alert('خطأ', 'حدث خطأ أثناء إضافة المورد');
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
            <Text className="text-2xl font-bold text-foreground">إضافة مورد جديد</Text>
            <Text className="text-sm text-muted">أدخل بيانات المورد الجديد</Text>
          </View>

          {/* النموذج */}
          <View className="gap-4">
            {/* اسم المورد */}
            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">اسم المورد</Text>
              <TextInput
                placeholder="أدخل اسم المورد"
                placeholderTextColor="#687076"
                value={name}
                onChangeText={setName}
                className="bg-surface border border-border rounded-lg p-3 text-foreground"
              />
            </View>

            {/* رقم الهاتف */}
            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">رقم الهاتف</Text>
              <TextInput
                placeholder="أدخل رقم الهاتف"
                placeholderTextColor="#687076"
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                className="bg-surface border border-border rounded-lg p-3 text-foreground"
              />
            </View>

            {/* البريد الإلكتروني */}
            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">البريد الإلكتروني</Text>
              <TextInput
                placeholder="أدخل البريد الإلكتروني (اختياري)"
                placeholderTextColor="#687076"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                className="bg-surface border border-border rounded-lg p-3 text-foreground"
              />
            </View>

            {/* العنوان */}
            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">العنوان</Text>
              <TextInput
                placeholder="أدخل العنوان (اختياري)"
                placeholderTextColor="#687076"
                value={address}
                onChangeText={setAddress}
                className="bg-surface border border-border rounded-lg p-3 text-foreground"
              />
            </View>

            {/* المدينة */}
            <View className="gap-2">
              <Text className="text-sm font-medium text-foreground">المدينة</Text>
              <TextInput
                placeholder="أدخل المدينة (اختياري)"
                placeholderTextColor="#687076"
                value={city}
                onChangeText={setCity}
                className="bg-surface border border-border rounded-lg p-3 text-foreground"
              />
            </View>
          </View>

          {/* الأزرار */}
          <View className="gap-3 mt-auto">
            <TouchableOpacity
              onPress={handleAddSupplier}
              disabled={loading}
              className={`rounded-lg p-4 ${loading ? 'bg-primary/50' : 'bg-primary'} active:opacity-80`}
            >
              <Text className="text-center text-white font-semibold">
                {loading ? 'جاري الإضافة...' : 'إضافة المورد'}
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
