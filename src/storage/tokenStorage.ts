import * as SecureStore from "expo-secure-store";
import { z } from "zod";
import { STORAGE_KEYS } from "@/constants";

const refreshTokenSchema = z.string().min(1);

export const tokenStorage = {
  /**
   * Reads the persisted refresh token from SecureStore, returning null if missing,
   * malformed, or unreadable.
   */
  async getRefreshToken(): Promise<string | null> {
    try {
      const rawValue = await SecureStore.getItemAsync(
        STORAGE_KEYS.REFRESH_TOKEN
      );
      if (rawValue === null) {
        return null;
      }

      const parsed = refreshTokenSchema.safeParse(rawValue);
      return parsed.success ? parsed.data : null;
    } catch {
      return null;
    }
  },

  /**
   * Persists the rotating refresh token in SecureStore.
   */
  async setRefreshToken(token: string): Promise<void> {
    const parsed = refreshTokenSchema.parse(token);
    await SecureStore.setItemAsync(STORAGE_KEYS.REFRESH_TOKEN, parsed);
  },

  /**
   * Removes the stored refresh token from SecureStore.
   */
  async clearRefreshToken(): Promise<void> {
    try {
      await SecureStore.deleteItemAsync(STORAGE_KEYS.REFRESH_TOKEN);
    } catch {
      // Ignore errors if the key is already absent or keystore is unavailable
    }
  },
};
