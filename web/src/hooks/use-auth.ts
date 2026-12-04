'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import type { User } from '@/schemas/user';
import { authService } from '@/services/auth';

export const currentUserQueryKey = ['auth', 'me'] as const;

export function useCurrentUser() {
  return useQuery({
    queryKey: currentUserQueryKey,
    queryFn: ({ signal }) => authService.me(signal),
    staleTime: 5 * 60_000,
  });
}

export function useStartSession(getRedirectTo: () => string) {
  const queryClient = useQueryClient();
  const router = useRouter();

  return (user: User) => {
    queryClient.setQueryData(currentUserQueryKey, user);
    router.replace(getRedirectTo());
    router.refresh();
  };
}

export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: authService.logout,
    onSuccess: () => {
      queryClient.clear();
      router.replace('/login');
      router.refresh();
    },
  });
}
