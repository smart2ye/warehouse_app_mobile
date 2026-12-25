import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { loginLocal } from "@/lib/_core/local-auth";

export default function LoginScreen() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!username.trim() || !password) {
      Alert.alert("بيانات ناقصة", "أدخل اسم المستخدم وكلمة المرور.");
      return;
    }

    setLoading(true);
    try {
      const success = await loginLocal(username, password);

      if (!success) {
        Alert.alert("تعذر تسجيل الدخول", "اسم المستخدم أو كلمة المرور غير صحيحة.");
        return;
      }

      router.replace("/(tabs)");
    } catch {
      Alert.alert("خطأ", "تعذر حفظ جلسة الدخول على هذا الجهاز.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer className="p-5">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1, justifyContent: "center" }}
      >
        <View className="gap-5">
          <View className="items-center gap-2 mb-4">
            <Text className="text-3xl font-bold text-foreground">
              إدارة المخازن
            </Text>
            <Text className="text-base text-muted">
              سجّل الدخول للمتابعة
            </Text>
          </View>

          <View className="gap-2">
            <Text className="font-semibold text-foreground">اسم المستخدم</Text>
            <TextInput
              value={username}
              onChangeText={setUsername}
              autoCapitalize="none"
              autoCorrect={false}
              placeholder="اسم المستخدم"
              placeholderTextColor="#687076"
              editable={!loading}
              className="rounded-xl border border-border bg-surface p-4 text-foreground"
            />
          </View>

          <View className="gap-2">
            <Text className="font-semibold text-foreground">كلمة المرور</Text>
            <TextInput
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              placeholder="كلمة المرور"
              placeholderTextColor="#687076"
              editable={!loading}
              onSubmitEditing={() => void submit()}
              className="rounded-xl border border-border bg-surface p-4 text-foreground"
            />
          </View>

          <TouchableOpacity
            disabled={loading}
            onPress={() => void submit()}
            className="rounded-xl bg-primary p-4"
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text className="text-center font-bold text-white">
                تسجيل الدخول
              </Text>
            )}
          </TouchableOpacity>

          <View className="rounded-xl border border-border bg-surface p-4 gap-2">
            <Text className="font-semibold text-foreground">
              حساب تجريبي
            </Text>
            <Text className="text-sm text-muted">اسم المستخدم: admin</Text>
            <Text className="text-sm text-muted">كلمة المرور: 123456</Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}
