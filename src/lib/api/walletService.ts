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
  currency?: string; // Optional now as backend might default to 'BK'
  memo?: string;    // Renamed from 'remark' to match backend spec
  client_txn_id: string; // UUID for idempotency
}

export interface TransferResponse {
  txn_id: string;
  current_balance: number; // Updated return field
  status: "success" | "pending" | "failed";
  timestamp?: number;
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

  // Execute a p2p transfer
  // Updated to match POST /api/transfer/p2p
  async transfer(data: TransferRequest): Promise<ApiResponse<TransferResponse>> {
    return apiClient.post("/transfer/p2p", data);
  },

  // Check-in
  // Updated to match POST /api/checkin
  async checkIn(uid: number): Promise<ApiResponse<{ status: string; reward: number }>> {
    return apiClient.post("/checkin", { uid });
  }
};
