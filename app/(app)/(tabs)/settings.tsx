import { useState } from "react";
import type { ReactElement } from "react";
import { StyleSheet, View } from "react-native";
import { AppText, Button, Card, Screen } from "@/components/ui";
import { useAuth } from "@/providers";
import { colors, spacing } from "@/theme";

export default function SettingsRoute(): ReactElement {
  const { user, workspace, signOut } = useAuth();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = async (): Promise<void> => {
    setIsSigningOut(true);
    try {
      await signOut();
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <Screen style={styles.container}>
      <AppText style={styles.title} variant="title">
        Settings
      </AppText>

      <Card padding="md" style={styles.card} variant="default">
        <AppText style={styles.sectionLabel} variant="label">
          Account
        </AppText>
        <AppText style={styles.value} variant="body">
          {user?.email ?? "—"}
        </AppText>

        {workspace ? (
          <View style={styles.workspaceSection}>
            <AppText style={styles.sectionLabel} variant="label">
              Workspace
            </AppText>
            <AppText style={styles.value} variant="body">
              {workspace.name} ({workspace.currency})
            </AppText>
          </View>
        ) : null}
      </Card>

      <View style={styles.buttonContainer}>
        <Button
          accessibilityHint="Signs out of your account on this device"
          isLoading={isSigningOut}
          onPress={() => void handleSignOut()}
          title="Sign Out"
          variant="danger"
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: spacing.md,
  },
  title: {
    marginBottom: spacing.md,
  },
  card: {
    marginBottom: spacing.lg,
  },
  sectionLabel: {
    color: colors.textSecondary,
    marginBottom: spacing.xxs,
  },
  value: {
    color: colors.textPrimary,
  },
  workspaceSection: {
    marginTop: spacing.md,
  },
  buttonContainer: {
    marginTop: spacing.xs,
  },
});
