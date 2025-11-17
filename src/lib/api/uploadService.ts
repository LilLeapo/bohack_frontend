import apiClient from "./client";
import type { ApiResponse } from "../../types/api";

export interface UploadResponse {
  attachment_id: number;
  url: string;
  size: number;
  mime: string;
  key: string;
  originalFilename: string;
}

export const uploadService = {
  /**
   * Upload a file to the server
   * @param file - The file to upload
   * @param context - 上传上下文，目前支持 "registration" 或 "project"
   * @returns Promise with upload response containing file URL
   */
  async uploadFile(file: File, context: string = "registration"): Promise<ApiResponse<UploadResponse>> {
    const formData = new FormData();
    formData.append("file", file);

    const response = await apiClient.post<any, ApiResponse<UploadResponse>>(
      `/upload/image?context=${context}`,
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