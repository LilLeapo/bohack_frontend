import apiClient from "./client";
import type { ApiResponse } from "../../types/api";

export interface UploadResponse {
  url: string;
  filename: string;
}

export const uploadService = {
  /**
   * Upload a file to the server
   * @param file - The file to upload
   * @returns Promise with upload response containing file URL
   */
  async uploadFile(file: File): Promise<ApiResponse<UploadResponse>> {
    const formData = new FormData();
    formData.append("file", file);

    const response = await apiClient.post<any, ApiResponse<UploadResponse>>(
      "/upload",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return response;
  },
};
