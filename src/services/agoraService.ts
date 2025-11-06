import type { AppResponse } from "../models/AppResponse";


const API_BASE_URL = import.meta.env.VITE_API_URL; // 👈 your backend URL

export interface AgoraTokenRequestDto {
  roomName: string;
  uniqueId: string;
}

export const generateAgoraToken = async (
  payload: AgoraTokenRequestDto
): Promise<AppResponse<string>> => {
  const response = await fetch(`${API_BASE_URL}/api/Agora/generate-token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("Failed to generate Agora token");
  }

  const data: AppResponse<string> = await response.json();
  return data;
};
