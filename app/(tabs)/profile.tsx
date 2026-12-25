import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'expo-router';
import {
  Alert,
  PanResponder,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { ScreenContainer } from '@/components/screen-container';
import * as Auth from '@/lib/_core/auth';
import { logoutLocal } from '@/lib/_core/local-auth';
import { getUserSettings, saveUserSettings } from '@/lib/storage/warehouse-storage';

export default function ProfileScreen() {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await logoutLocal();
      router.replace("/login");
    } catch {
      Alert.alert("تعذر تسجيل الخروج", "حاول مرة أخرى.");
    }
  };
  const [userId, setUserId] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [path, setPath] = useState('');
  const pathRef = useRef('');
  const [canvasWidth, setCanvasWidth] = useState(320);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const updatePath = (next: string) => {
    pathRef.current = next;
    setPath(next);
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderGrant: event => {
          const x = Math.max(0, event.nativeEvent.locationX);
          const y = Math.max(0, event.nativeEvent.locationY);
          updatePath(`${pathRef.current} M${x.toFixed(1)},${y.toFixed(1)}`);
        },
        onPanResponderMove: event => {
          const x = Math.max(0, event.nativeEvent.locationX);
          const y = Math.max(0, event.nativeEvent.locationY);
          updatePath(`${pathRef.current} L${x.toFixed(1)},${y.toFixed(1)}`);
        },
      }),
    [],
  );

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      try {
        const user = await Auth.getUserInfo();
        if (!mounted) return;

        if (!user || !Number.isFinite(user.id)) {
          setUserId('');
          return;
        }

        const id = String(user.id);
        const settings = await getUserSettings(id);
        if (!mounted) return;

        setUserId(id);
        setDisplayName(settings.displayName || user.name || '');
        // التوقيع المحفوظ لا يمكن تحويله تلقائياً إلى مسارات قابلة للتحرير.
        // يرسم المستخدم توقيعاً جديداً عند الرغبة في تحديثه.
      } catch (error) {
        Alert.alert(
          'تعذر تحميل الحساب',
          error instanceof Error ? error.message : 'حدث خطأ غير متوقع.',
        );
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void load();
    return () => {
      mounted = false;
    };
  }, []);

  const clearSignature = () => updatePath('');

  const save = async () => {
    if (!userId) {
      return Alert.alert('تسجيل الدخول مطلوب', 'سجّل الدخول أولاً لحفظ بيانات حسابك.');
    }
    if (!displayName.trim()) {
      return Alert.alert('الاسم مطلوب', 'أدخل اسم العرض الذي سيظهر في المستندات.');
    }
    if (!pathRef.current.trim()) {
      return Alert.alert('التوقيع مطلوب', 'ارسم توقيعك داخل المساحة المخصصة قبل الحفظ.');
    }
    if (pathRef.current.length > 50000) {
      return Alert.alert('التوقيع طويل جداً', 'امسح التوقيع وأعد رسمه بصورة أبسط.');
    }

    setSaving(true);
    try {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${canvasWidth}" height="120" viewBox="0 0 ${canvasWidth} 120"><path d="${pathRef.current}" fill="none" stroke="#111827" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      const signatureData = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

      if (signatureData.length > 100000) {
        throw new Error('حجم التوقيع كبير جداً. أعد رسمه بشكل أبسط.');
      }

      await saveUserSettings(userId, {
        displayName: displayName.trim(),
        signatureData,
      });

      Alert.alert('تم الحفظ', 'تم حفظ اسم العرض والتوقيع في حسابك.');
    } catch (error) {
      Alert.alert(
        'تعذر الحفظ',
        error instanceof Error ? error.message : 'حدث خطأ غير متوقع.',
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <ScreenContainer className="p-4">
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }} keyboardShouldPersistTaps="handled">
        <View className="gap-5">
          <View>
            <Text className="text-2xl font-bold text-foreground">حسابي</Text>
            <Text className="text-sm text-muted mt-1">
              بياناتك الشخصية التي ستظهر في مستندات وحركات المخزون.
            </Text>
          </View>

          {!loading && !userId ? (
            <View className="rounded-xl border border-border bg-surface p-4">
              <Text className="font-semibold text-foreground">لم يتم العثور على مستخدم مسجل الدخول.</Text>
              <Text className="text-sm text-muted mt-2">
                سجّل الدخول أولاً حتى نتمكن من ربط التوقيع بالحركات باسم صاحبه.
              </Text>
            </View>
          ) : (
            <>
              <View className="gap-2">
                <Text className="text-sm font-semibold text-foreground">اسم العرض</Text>
                <TextInput
                  value={displayName}
                  onChangeText={setDisplayName}
                  editable={!loading && !saving && Boolean(userId)}
                  placeholder="الاسم الذي سيظهر في التقارير"
                  placeholderTextColor="#687076"
                  className="rounded-xl border border-border bg-surface p-3 text-foreground"
                />
              </View>

              <View className="gap-3 rounded-2xl border border-border bg-surface p-4">
                <View>
                  <Text className="text-sm font-semibold text-foreground">التوقيع الشخصي</Text>
                  <Text className="text-xs text-muted mt-1">
                    ارسم توقيعك بإصبعك داخل المساحة البيضاء.
                  </Text>
                </View>

                <View
                  onLayout={event => setCanvasWidth(Math.max(1, event.nativeEvent.layout.width))}
                  {...panResponder.panHandlers}
                  style={{
                    height: 120,
                    backgroundColor: '#ffffff',
                    borderWidth: 1,
                    borderColor: '#cbd5e1',
                    borderRadius: 12,
                    overflow: 'hidden',
                  }}
                >
                  <Svg width="100%" height="120" viewBox={`0 0 ${canvasWidth} 120`}>
                    <Path
                      d={path}
                      fill="none"
                      stroke="#111827"
                      strokeWidth={3}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </Svg>
                  <View
                    pointerEvents="none"
                    style={{
                      position: 'absolute',
                      bottom: 22,
                      left: 12,
                      right: 12,
                      borderBottomWidth: 1,
                      borderBottomColor: '#cbd5e1',
                    }}
                  />
                </View>

                <TouchableOpacity
                  disabled={saving}
                  onPress={clearSignature}
                  className="self-start rounded-lg border border-border px-4 py-2"
                >
                  <Text className="text-sm font-semibold text-foreground">مسح التوقيع وإعادة الرسم</Text>
                </TouchableOpacity>
              </View>

              <TouchableOpacity
                disabled={loading || saving || !userId}
                onPress={() => void save()}
                className="rounded-xl bg-primary p-4"
              >
                <Text className="text-center font-bold text-white">
                  {saving ? 'جارٍ الحفظ...' : 'حفظ بياناتي وتوقيعي'}
                </Text>
              </TouchableOpacity>
            </>
          )}
          <TouchableOpacity
            onPress={() => void handleLogout()}
            className="rounded-xl border border-border p-4"
          >
            <Text className="text-center font-bold text-foreground">
              تسجيل الخروج
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
