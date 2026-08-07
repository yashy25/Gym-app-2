import { api } from "./client";
import { Friendship } from "./types";

export async function listFriendships() {
  const { data } = await api.get<{ friendships: Friendship[] }>("/friends");
  return data.friendships;
}

export async function sendFriendRequest(email: string) {
  const { data } = await api.post("/friends/request", { email });
  return data.friendship;
}

export async function respondToFriendRequest(id: string, status: "accepted" | "declined") {
  const { data } = await api.patch(`/friends/${id}/respond`, { status });
  return data.friendship;
}

export async function removeFriendship(id: string) {
  await api.delete(`/friends/${id}`);
}
