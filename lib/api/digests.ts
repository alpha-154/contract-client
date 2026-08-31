import apiClient from "@/lib/api-client";
import { DeadlineAlert, Digest } from "@/types/digest";

export async function getLatestDigest(): Promise<Digest> {
  const response = await apiClient.get<Digest>("/digests/latest");
  return response.data;
}

export async function getUpcomingDeadlines(windowDays: number = 30): Promise<DeadlineAlert[]> {
  const response = await apiClient.get<DeadlineAlert[]>("/documents/upcoming-deadlines", {
    params: { window_days: windowDays },
  });
  return response.data;
}
