import apiClient from "./client";
import type { ApiResponse } from "../../types/api";

// Define types locally for now, or move to types/api.ts later
export interface WalletBalance {
  balance: number;
  currency: string;
}

export interface PublicUserProfile {
  uid: number;
  username: string;
  avatar_url?: string;
  nickname?: string;
}

export interface TransferRequest {
  to_uid: number;
  amount: number;
  currency: string;
  remark?: string;
  client_txn_id: string; // UUID for idempotency
}

export interface TransferResponse {
  txn_id: string;
  status: "success" | "pending" | "failed";
  timestamp: number;
}

export const walletService = {
  // Get current user's wallet balance
  async getBalance(): Promise<ApiResponse<WalletBalance>> {
    return apiClient.get("/wallet/balance");
  },

  // Get public profile of a user by UID (for transfer confirmation)
  async getUserBasicInfo(uid: number): Promise<ApiResponse<PublicUserProfile>> {
    return apiClient.get(`/user/${uid}/basic`);
  },

  // Execute a transfer
  async transfer(data: TransferRequest): Promise<ApiResponse<TransferResponse>> {
    return apiClient.post("/wallet/transfer", data);
  },

  // Check-in (Admin only - or maybe user initiated depending on final logic)
  async checkIn(uid: number): Promise<ApiResponse<{ status: string; reward: number }>> {
    return apiClient.post("/admin/checkin", { uid });
  }
};
