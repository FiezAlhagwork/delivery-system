'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UserInput, UserUpdateInput } from '@/lib/api/types';
import { authKeys } from '@/lib/auth/keys';
import { userKeys } from './keys';
import { activateUser, createUser, deactivateUser, listUsers, updateUser } from './services';

export function useUsers(enabled = true) {
  return useQuery({ queryKey: userKeys.list(), queryFn: listUsers, enabled });
}

/** A role change can be the signed-in user's own: refetch /me too, so permissions stay true. */
function useInvalidateUsers() {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: userKeys.all });
    void queryClient.invalidateQueries({ queryKey: authKeys.me });
  };
}

export function useCreateUser() {
  const invalidate = useInvalidateUsers();
  return useMutation({ mutationFn: (input: UserInput) => createUser(input), onSuccess: invalidate });
}

export function useUpdateUser() {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: UserUpdateInput }) => updateUser(id, input),
    onSuccess: invalidate,
  });
}

export function useSetUserActive() {
  const invalidate = useInvalidateUsers();
  return useMutation({
    mutationFn: ({ id, active }: { id: number; active: boolean }) =>
      active ? activateUser(id) : deactivateUser(id),
    onSettled: invalidate,
  });
}
