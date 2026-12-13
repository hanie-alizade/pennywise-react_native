import { useState } from "react";
import type { ReactElement } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { StyleSheet, View } from "react-native";
import { AppText, Button, Card, Screen, TextField } from "@/components/ui";
import { getErrorMessage, getFieldErrors } from "@/helpers";
import type { SignIn } from "@/schemas";
import { signInSchema, signUpSchema } from "@/schemas";
import { colors, spacing } from "@/theme";
import type { Credentials } from "@/types";
import { Banner } from "./Banner";

export interface AuthFormProps {
  mode: "signIn" | "signUp";
  title: string;
  subtitle: string;
  submitLabel: string;
  switchLabel: string;
  onSubmit: (credentials: Credentials) => Promise<void>;
  onSwitchMode: () => void;
}

export function AuthForm({
  mode,
  title,
  subtitle,
  submitLabel,
  switchLabel,
  onSubmit,
  onSwitchMode,
}: AuthFormProps): ReactElement {
  const [formError, setFormError] = useState<string | null>(null);

  const schema = mode === "signIn" ? signInSchema : signUpSchema;

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignIn>({
    resolver: zodResolver(schema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const handleFormSubmit = async (values: SignIn): Promise<void> => {
    setFormError(null);

    try {
      await onSubmit(values);
    } catch (error: unknown) {
      const fieldErrors = getFieldErrors(error);
      let hasMatchedField = false;

      if (fieldErrors.email) {
        setError("email", { type: "server", message: fieldErrors.email });
        hasMatchedField = true;
      }

      if (fieldErrors.password) {
        setError("password", { type: "server", message: fieldErrors.password });
        hasMatchedField = true;
      }

      if (!hasMatchedField) {
        setFormError(getErrorMessage(error));
      }
    }
  };

  return (
    <Screen contentContainerStyle={styles.screenContent} scrollable>
      <View style={styles.header}>
        <AppText style={styles.title} variant="title">
          {title}
        </AppText>
        <AppText style={styles.subtitle} variant="body">
          {subtitle}
        </AppText>
      </View>

      <Card padding="lg" style={styles.card} variant="default">
        {formError ? (
          <Banner message={formError} style={styles.banner} variant="error" />
        ) : null}

        <Controller
          control={control}
          name="email"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              accessibilityHint="Enter your email address"
              autoCapitalize="none"
              autoCorrect={false}
              disabled={isSubmitting}
              error={errors.email?.message}
              keyboardType="email-address"
              label="Email"
              onBlur={onBlur}
              onChangeText={onChange}
              placeholder="you@example.com"
              value={value}
            />
          )}
        />

        <Controller
          control={control}
          name="password"
          render={({ field: { onChange, onBlur, value } }) => (
            <TextField
              accessibilityHint="Enter your password (minimum 10 characters)"
              autoCapitalize="none"
              autoCorrect={false}
              disabled={isSubmitting}
              error={errors.password?.message}
              label="Password"
              onBlur={onBlur}
              onChangeText={onChange}
              placeholder="Minimum 10 characters"
              secureTextEntry
              value={value}
            />
          )}
        />

        <Button
          accessibilityHint={submitLabel}
          isLoading={isSubmitting}
          onPress={() => void handleSubmit(handleFormSubmit)()}
          style={styles.submitButton}
          title={submitLabel}
          variant="primary"
        />
      </Card>

      <Button
        accessibilityHint={switchLabel}
        disabled={isSubmitting}
        onPress={onSwitchMode}
        style={styles.switchButton}
        title={switchLabel}
        variant="ghost"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  screenContent: {
    flexGrow: 1,
    justifyContent: "center",
    padding: spacing.lg,
  },
  header: {
    marginBottom: spacing.lg,
  },
  title: {
    marginBottom: spacing.xs,
  },
  subtitle: {
    color: colors.textSecondary,
  },
  card: {
    marginBottom: spacing.md,
  },
  banner: {
    marginBottom: spacing.md,
  },
  submitButton: {
    marginTop: spacing.xs,
  },
  switchButton: {
    alignSelf: "center",
  },
});
