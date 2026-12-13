import type { ReactElement } from "react";
import { useRouter } from "expo-router";
import { AuthForm } from "@/components/common";
import { useAuth } from "@/providers";

export default function SignInRoute(): ReactElement {
  const router = useRouter();
  const { signIn } = useAuth();

  return (
    <AuthForm
      mode="signIn"
      onSubmit={signIn}
      onSwitchMode={() => router.replace("/(auth)/sign-up")}
      submitLabel="Sign In"
      subtitle="Sign in to view your monthly budget and transactions."
      switchLabel="Don't have an account? Sign Up"
      title="Welcome back"
    />
  );
}
