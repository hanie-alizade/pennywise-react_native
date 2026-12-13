import type { ReactElement } from "react";
import { useRouter } from "expo-router";
import { AuthForm } from "@/components/common";
import { useAuth } from "@/providers";

export default function SignUpRoute(): ReactElement {
  const router = useRouter();
  const { signUp } = useAuth();

  return (
    <AuthForm
      mode="signUp"
      onSubmit={signUp}
      onSwitchMode={() => router.replace("/(auth)/sign-in")}
      submitLabel="Create Account"
      subtitle="Create your Pennywise account and personal workspace."
      switchLabel="Already have an account? Sign In"
      title="Create account"
    />
  );
}
