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

export interface R2UploadResponse {
  attachment_id: number;
  url: string;
  size: number;
  mime: string;
  key: string;
  context: string;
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

  /**
   * Upload an image to Cloudflare R2
   * @param file - The image file to upload
   * @param context - Storage category: 'avatar', 'project', 'registration', or 'other'
   * @returns Promise with R2 upload response containing file URL and attachment_id
   */
  async uploadToR2(file: File, context: string = "project"): Promise<ApiResponse<R2UploadResponse>> {
    const formData = new FormData();
    formData.append("file", file);

    const response = await apiClient.post<any, ApiResponse<R2UploadResponse>>(
      `/upload/r2/image?context=${context}`,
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