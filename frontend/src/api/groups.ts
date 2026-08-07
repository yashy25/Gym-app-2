import { api } from "./client";
import { Group, CheckIn } from "../types";

export async function listGroups() {
  const { data } = await api.get<{ groups: Group[] }>("/groups");
  return data.groups;
}

export async function getGroup(id: string) {
  const { data } = await api.get<{ group: Group }>(`/groups/${id}`);
  return data.group;
}

export async function createGroup(name: string, description?: string) {
  const { data } = await api.post<{ group: Group }>("/groups", { name, description });
  return data.group;
}

export async function joinGroup(inviteCode: string) {
  const { data } = await api.post<{ group: Group }>("/groups/join", { inviteCode });
  return data.group;
}

export async function leaveGroup(id: string) {
  await api.delete(`/groups/${id}/members/me`);
}

export async function listGroupCheckIns(id: string) {
  const { data } = await api.get<{ checkIns: (CheckIn & { user: { id: string; name: string; avatarUrl?: string | null } })[] }>(
    `/groups/${id}/check-ins`
  );
  return data.checkIns;
}
