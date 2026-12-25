import { useEffect, useState, type ReactNode } from "react";
import { ActivityIndicator, View } from "react-native";
import { useRouter, useSegments } from "expo-router";
import { isLocalLoggedIn } from "@/lib/_core/local-auth";

export function LocalAuthGate({ children }: { children: ReactNode }) {
  const router = useRouter();
  const segments = useSegments();
  const firstSegment = segments[0];

  const [ready, setReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);

  useEffect(() => {
    let mounted = true;

    isLocalLoggedIn().then((loggedIn) => {
      if (!mounted) return;

      setAuthenticated(loggedIn);
      setReady(true);

      if (firstSegment === "oauth") return;

      if (!loggedIn && firstSegment !== "login") {
        router.replace("/login");
      } else if (loggedIn && firstSegment === "login") {
        router.replace("/(tabs)");
      }
    });

    return () => {
      mounted = false;
    };
  }, [firstSegment, router]);

  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (firstSegment === "oauth") return <>{children}</>;
  if (!authenticated && firstSegment !== "login") return null;
  if (authenticated && firstSegment === "login") return null;

  return <>{children}</>;
}
