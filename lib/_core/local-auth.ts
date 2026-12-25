import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import * as Auth from "@/lib/_core/auth";

const LOCAL_SESSION_KEY = "warehouse_local_demo_session";
const DEMO_USERNAME = "admin";
const DEMO_PASSWORD = "123456";

function createDemoUser(): Auth.User {
  return {
    id: -1,
    openId: "warehouse-local-demo-admin",
    name: "مدير المخزن",
    email: null,
    loginMethod: "local-demo",
    lastSignedIn: new Date(),
  };
}

async function getLocalSession(): Promise<string | null> {
  return Platform.OS === "web"
    ? window.localStorage.getItem(LOCAL_SESSION_KEY)
    : await SecureStore.getItemAsync(LOCAL_SESSION_KEY);
}

export async function isLocalLoggedIn(): Promise<boolean> {
  try {
    const value = await getLocalSession();

    if (value !== "active") return false;

    const currentUser = await Auth.getUserInfo();

    if (currentUser?.openId !== "warehouse-local-demo-admin") {
      await Auth.setUserInfo(createDemoUser());
    }

    const restoredUser = await Auth.getUserInfo();

    return restoredUser?.openId === "warehouse-local-demo-admin";
  } catch {
    return false;
  }
}

export async function loginLocal(
  username: string,
  password: string,
): Promise<boolean> {
  if (
    username.trim() !== DEMO_USERNAME ||
    password !== DEMO_PASSWORD
  ) {
    return false;
  }

  if (Platform.OS === "web") {
    window.localStorage.setItem(LOCAL_SESSION_KEY, "active");
  } else {
    await SecureStore.setItemAsync(LOCAL_SESSION_KEY, "active");
  }

  await Auth.setUserInfo(createDemoUser());

  const savedUser = await Auth.getUserInfo();

  return savedUser?.openId === "warehouse-local-demo-admin";
}

export async function logoutLocal(): Promise<void> {
  try {
    if (Platform.OS === "web") {
      window.localStorage.removeItem(LOCAL_SESSION_KEY);
    } else {
      await SecureStore.deleteItemAsync(LOCAL_SESSION_KEY);
    }
  } finally {
    await Auth.clearUserInfo();
  }
}
