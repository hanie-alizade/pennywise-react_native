import type { ReactElement } from "react";
import { StyleSheet } from "react-native";
import { Stack } from "expo-router";
import { StateBlock } from "@/components/common";
import { Screen } from "@/components/ui";
import { Providers, useAuth } from "@/providers";

function RootNavigator(): ReactElement {
  const { status } = useAuth();

  if (status === "loading") {
    return (
      <Screen style={styles.splashContainer}>
        <StateBlock message="Loading session..." type="loading" />
      </Screen>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={status === "signedOut"}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
      <Stack.Protected guard={status === "signedIn"}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout(): ReactElement {
  return (
    <Providers>
      <RootNavigator />
    </Providers>
  );
}

const styles = StyleSheet.create({
  splashContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
});
