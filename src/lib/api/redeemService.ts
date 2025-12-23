/**
 * 兑换码服务
 * 处理兑换码兑换相关的API调用
 */

import apiClient from "./client";
import type { ApiResponse } from "../../types/api";

export interface RedeemResult {
    amount: number;
    balance: number;
    message?: string;
}

/**
 * 兑换码兑换
 * @param code 兑换码
 * @returns 兑换结果
 */
export async function redeemCode(code: string): Promise<RedeemResult> {
    const response = await apiClient.post("/breaker/redeem", { code }) as ApiResponse<RedeemResult>;

    if (response.code !== 0) {
        throw new Error(response.message || "兑换失败");
    }

    return response.data;
}
