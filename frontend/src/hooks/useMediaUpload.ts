import { useState } from "react";
import { useAppDispatch } from "./redux";
import { uploadMedia } from "@/store/slices/mediaSlice";

interface UseMediaUploadOptions {
  type?: string;
  onSuccess?: (media: any) => void;
  onError?: (error: any) => void;
}

export const useMediaUpload = (options: UseMediaUploadOptions = {}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const dispatch = useAppDispatch();

  const uploadFile = async (file: File) => {
    if (!file) return null;

    setIsUploading(true);
    setProgress(0);
    setError(null);

    try {
      const fileType = options.type || determineFileType(file);

      const result = await dispatch(
        uploadMedia({
          file,
          type: fileType,
          onProgress: (progress) => setProgress(progress),
        })
      ).unwrap();

      if (options.onSuccess) {
        options.onSuccess(result.media);
      }

      return result.media;
    } catch (err: any) {
      const errorMessage = err.message || "Upload failed";
      setError(errorMessage);

      if (options.onError) {
        options.onError(err);
      }

      return null;
    } finally {
      setIsUploading(false);
    }
  };

  // Helper function to determine file type
  const determineFileType = (file: File): string => {
    const mimeType = file.type.toLowerCase();

    if (mimeType.startsWith("image/")) {
      return "image";
    } else if (mimeType.startsWith("video/")) {
      return "video";
    } else if (mimeType.startsWith("audio/")) {
      return "audio";
    } else if (mimeType === "application/pdf") {
      return "pdf";
    } else {
      return "document";
    }
  };

  return {
    uploadFile,
    isUploading,
    progress,
    error,
    reset: () => {
      setIsUploading(false);
      setProgress(0);
      setError(null);
    },
  };
};
