import { api } from '@/lib/api/client';
import type { User, UserInput, UserUpdateInput } from '@/lib/api/types';

type Item<T> = { data: T };

export async function listUsers() {
  const { data } = await api.get<{ data: User[] }>('/users');
  return data.data;
}

export async function createUser(input: UserInput) {
  const { data } = await api.post<Item<User>>('/users', input);
  return data.data;
}

export async function updateUser(id: number, input: UserUpdateInput) {
  const { data } = await api.put<Item<User>>(`/users/${id}`, input);
  return data.data;
}

export async function deactivateUser(id: number) {
  const { data } = await api.post<Item<User>>(`/users/${id}/deactivate`);
  return data.data;
}

export async function activateUser(id: number) {
  const { data } = await api.post<Item<User>>(`/users/${id}/activate`);
  return data.data;
}
