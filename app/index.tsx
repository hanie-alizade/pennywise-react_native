import type { ReactElement } from "react";
import { Redirect } from "expo-router";
import { useAuth } from "@/providers";

export default function IndexRoute(): ReactElement {
  const { status } = useAuth();

  if (status === "signedIn") {
    return <Redirect href="/(app)/(tabs)" />;
  }

  return <Redirect href="/(auth)/sign-in" />;
}
