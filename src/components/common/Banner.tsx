import type { ReactElement } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { StyleSheet, View } from "react-native";
import { AppText } from "@/components/ui";
import { colors, radius, spacing } from "@/theme";

export type BannerVariant = "error" | "warning" | "info" | "success";

export interface BannerProps {
  message: string;
  variant?: BannerVariant;
  style?: StyleProp<ViewStyle>;
}

export function Banner({
  message,
  variant = "error",
  style,
}: BannerProps): ReactElement {
  const role = variant === "error" || variant === "warning" ? "alert" : "text";

  return (
    <View
      accessibilityRole={role}
      style={[styles.base, styles[`variant_${variant}`], style]}
    >
      <AppText style={styles[`text_${variant}`]} variant="label">
        {message}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radius.sm,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  variant_error: {
    backgroundColor: colors.errorSoft,
    borderColor: colors.error,
  },
  variant_warning: {
    backgroundColor: colors.warningSoft,
    borderColor: colors.warning,
  },
  variant_info: {
    backgroundColor: colors.infoSoft,
    borderColor: colors.info,
  },
  variant_success: {
    backgroundColor: colors.successSoft,
    borderColor: colors.success,
  },
  text_error: {
    color: colors.error,
  },
  text_warning: {
    color: colors.warning,
  },
  text_info: {
    color: colors.info,
  },
  text_success: {
    color: colors.success,
  },
});
