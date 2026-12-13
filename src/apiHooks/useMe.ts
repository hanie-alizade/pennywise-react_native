import { useQuery } from "@tanstack/react-query";
import type { UseQueryResult } from "@tanstack/react-query";
import { authApi } from "@/api";
import { queryKeys } from "@/constants";
import type { Me } from "@/types";

export interface UseMeOptions {
  enabled?: boolean;
}

export function useMe(
  options: UseMeOptions = {}
): UseQueryResult<Me, Error> {
  return useQuery({
    queryKey: queryKeys.auth.me(),
    queryFn: () => authApi.getMe(),
    enabled: options.enabled ?? true,
  });
}
