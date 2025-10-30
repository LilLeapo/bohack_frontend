import apiClient from "./client";
export const uploadService = {
    /**
     * Upload a file to the server
     * @param file - The file to upload
     * @returns Promise with upload response containing file URL
     */
    async uploadFile(file) {
        const formData = new FormData();
        formData.append("file", file);
        const response = await apiClient.post("/upload", formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        return response;
    },
};
