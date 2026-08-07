import { api } from "./client";
import { Group } from "../types";

export async function fetchGroups() {
  const { data } = await api.get<{ groups: Group[] }>("/groups");
  return data.groups;
}

export async function fetchGroup(id: string) {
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
  await api.delete(`/groups/${id}/leave`);
}
