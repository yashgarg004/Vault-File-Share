import { Dropzone, DropzoneContent, DropzoneEmptyState } from '@/components/ui/shadcn-io/dropzone';
import { useState } from 'react';
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import axios from "axios";
import { API_ENDPOINTS } from "@/config/api";


type OptionType = "image" | "video" | "";


const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10 MB
const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100 MB
const MIN_SIZE = 1024; // 1 KB


const formatBytes = (bytes: number) => {
  const units = ["B", "KB", "MB", "GB"];
  let i = 0;
  let num = bytes;
  while (num >= 1024 && i < units.length - 1) {
    num /= 1024;
    i++;
  }
  return `${num.toFixed(2)} ${units[i]}`;
};


interface UploadData {
  url: string;
  publicId: string;
  format: string;
  resourceType: string;
  fileName: string;
  fileSize: number;
  uploadedAt: string;
}


interface DemoDropProps {
  onUploadSuccess?: (data: UploadData) => void;
  onReset?: () => void;
}


const DemoDrop: React.FC<DemoDropProps> = ({ onUploadSuccess, onReset }) => {
  const [selectedOption, setSelectedOption] = useState<OptionType>("");
  const [files, setFiles] = useState<File[]>([]);
  const [error, setError] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [uploadedFileUrl, setUploadedFileUrl] = useState<string>("");


  const isImageSelected = selectedOption === "image";
  const isVideoSelected = selectedOption === "video";


  const getAcceptTypes = () => {
    if (isImageSelected) {
      return { 'image/*': ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'] };
    }
    if (isVideoSelected) {
      return { 'video/*': ['.mp4', '.mov', '.avi', '.mkv', '.webm'] };
    }
    return undefined;
  };


  const getMaxSize = () => {
    if (isImageSelected) return MAX_IMAGE_SIZE;
    if (isVideoSelected) return MAX_VIDEO_SIZE;
    return undefined;
  };


  const handleDrop = (droppedFiles: File[]) => {
    setError("");
    setUploadedFileUrl("");

    if (!selectedOption) {
      setError("Please select an option first (Image or Video).");
      setFiles([]);
      return;
    }

    if (droppedFiles.length === 0) {
      setError("No valid file received.");
      setFiles([]);
      return;
    }

    const file = droppedFiles[0];

    if (file.size < MIN_SIZE) {
      setError("File is too small (minimum 1 KB).");
      setFiles([]);
      return;
    }

    if (isImageSelected && !file.type.startsWith('image')) {
      setError("Selected option is Image — only image files are allowed.");
      setFiles([]);
      return;
    }

    if (isVideoSelected && !file.type.startsWith('video')) {
      setError("Selected option is Video — only video files are allowed.");
      setFiles([]);
      return;
    }

    if (isImageSelected && file.size > MAX_IMAGE_SIZE) {
      setError("Image files must be ≤ 10 MB.");
      setFiles([]);
      return;
    }

    if (isVideoSelected && file.size > MAX_VIDEO_SIZE) {
      setError("Video files must be ≤ 100 MB.");
      setFiles([]);
      return;
    }

    console.log('Valid file:', file);
    setFiles([file]);
  };


  const handleError = (error: Error) => {
    console.error('Dropzone error:', error);
    setError(error.message || "File upload error");
  };


  const handleSubmit = async () => {
    if (!selectedOption) {
      setError("Please select an option (Image or Video).");
      return;
    }

    if (files.length === 0) {
      setError(
        selectedOption === "image"
          ? "Please upload an image file."
          : "Please upload a video file."
      );
      return;
    }

    setError("");
    setUploading(true);

    try {
      // ✅ GET TOKEN FROM LOCALSTORAGE
      const token = localStorage.getItem("token");
      // console.log('Token retrieved:', token ? '✅ EXISTS' : '❌ MISSING');

      if (!token) {
        setError("Please login first. Token not found.");
        setUploading(false);
        return;
      }

      const formData = new FormData();
      formData.append("file", files[0]);
      formData.append("option", selectedOption);
      formData.append("fileType", "demofile"); // ✅ Identify as demofile

      // console.log('Uploading file:', files[0].name);

      const response = await axios.post(API_ENDPOINTS.UPLOAD.SINGLE, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`, // ✅ ADD TOKEN HERE
        },
        withCredentials: true, // Keep this for cookies if needed
        timeout: 120000,
      });

      // console.log('Response received:', response.data);

      if (response.data && response.data.success) {
        setUploadedFileUrl(response.data.data.url);

        if (onUploadSuccess) {
          onUploadSuccess(response.data.data);
        }
      } else {
        throw new Error(response.data?.message || "Upload failed");
      }
    } catch (e: any) {
      // console.error('Full error object:', e);

      let errorMessage = "Upload failed.";

      if (e.response) {
        errorMessage = e.response.data?.message || `Server error: ${e.response.status}`;
        console.error('Server error:', e.response.data);
      } else if (e.request) {
        errorMessage = "No response from server. Check your connection.";
        console.error('No response received:', e.request);
      } else {
        errorMessage = e.message;
        console.error('Request setup error:', e.message);
      }

      setError(errorMessage);
    } finally {
      setUploading(false);
    }
  };


  const reset = () => {
    setFiles([]);
    setError("");
    setUploadedFileUrl("");
    setSelectedOption("");

    if (onReset) {
      onReset();
    }
  };


  return (
    <div className="max-w-2xl mx-auto space-y-4 p-6 border rounded-lg shadow-sm">
      <div className="space-y-2">
        <label className="text-sm font-medium">Select File Type</label>
        <Select
          onValueChange={(v) => {
            setSelectedOption(v as OptionType);
            setFiles([]);
            setError("");
            setUploadedFileUrl("");
          }}
          value={selectedOption}
        >
          <SelectTrigger>
            <SelectValue placeholder="Choose Image or Video" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="image">Image (≤ 10 MB)</SelectItem>
            <SelectItem value="video">Video (≤ 100 MB)</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Dropzone
        maxSize={getMaxSize()}
        minSize={MIN_SIZE}
        accept={getAcceptTypes()}
        onDrop={handleDrop}
        onError={handleError}
        src={files}
        disabled={!selectedOption || uploading}
        className={uploading ? "opacity-50 pointer-events-none" : ""}
      >
        <DropzoneEmptyState>
          <div className="text-center space-y-2">
            <p className="text-lg font-medium">
              {!selectedOption
                ? "Select a file type above first"
                : selectedOption === "image"
                  ? "Drop image files here or click to browse"
                  : "Drop video files here or click to browse"}
            </p>
            <p className="text-sm text-muted-foreground">
              {selectedOption === "image" && "Supported: JPG, PNG, GIF, WebP, SVG (Max: 10 MB)"}
              {selectedOption === "video" && "Supported: MP4, MOV, AVI, MKV, WebM (Max: 100 MB)"}
            </p>
          </div>
        </DropzoneEmptyState>
        <DropzoneContent />
      </Dropzone>

      

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded">
          <p className="text-red-600 text-sm font-medium">{error}</p>
        </div>
      )}

      

      <div className="flex gap-3">
        <Button
          onClick={handleSubmit}
          className="flex-1"
          disabled={uploading || files.length === 0 || !selectedOption}
        >
          {uploading ? "Uploading..." : "Upload File"}
        </Button>
        <Button variant="outline" onClick={reset} disabled={uploading}>
          Reset
        </Button>
      </div>
    </div>
  );
};


export default DemoDrop;
