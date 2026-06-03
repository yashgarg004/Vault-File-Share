import React, { useState, useCallback, useMemo } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import axios from "axios";
import { API_ENDPOINTS } from "@/config/api";


type OptionType = "ZIP" | "normal" | "";


const MAX_NORMAL_SIZE = 10 * 1024 * 1024; // 10 MB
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


interface DropDownProps {
  onUploadSuccess?: (data: UploadData) => void;
  onReset?: () => void;
}


const DropDown: React.FC<DropDownProps> = ({ onUploadSuccess, onReset }) => {
  const [selectedOption, setSelectedOption] = useState<OptionType>("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string>("");
  const [uploading, setUploading] = useState(false);
  const [uploadedFileUrl, setUploadedFileUrl] = useState<string>("");


  const isZipSelected = selectedOption === "ZIP";


  const accept = useMemo(() => {
    if (isZipSelected) {
      return {
        "application/zip": [".zip"],
        "application/x-zip-compressed": [".zip"],
      };
    }
    return undefined;
  }, [isZipSelected]);


  const onDrop = useCallback(
    (acceptedFiles: File[], fileRejections) => {
      setError("");
      setFile(null);
      setUploadedFileUrl("");

      if (!selectedOption) {
        setError("Please select an option first.");
        return;
      }

      if (acceptedFiles.length === 0) {
        if (fileRejections?.length) {
          const reason =
            fileRejections[0]?.errors?.map((e) => e.message).join(", ") ||
            "File rejected.";
          setError(reason);
        } else {
          setError("No file received.");
        }
        return;
      }

      const uploaded = acceptedFiles[0];

      if (uploaded.size < MIN_SIZE) {
        setError("File is too small (minimum 1 KB).");
        return;
      }

      if (isZipSelected) {
        const isZip =
          uploaded.name.toLowerCase().endsWith(".zip") ||
          uploaded.type === "application/zip" ||
          uploaded.type === "application/x-zip-compressed";
        if (!isZip) {
          setError("Selected option is ZIP — only .zip files are allowed.");
          return;
        }
      } else {
        const looksZip = uploaded.name.toLowerCase().endsWith(".zip");
        if (looksZip) {
          setError("Selected option is Normal — .zip files are not allowed.");
          return;
        }
        if (uploaded.size > MAX_NORMAL_SIZE) {
          setError("Normal files must be ≤ 10 MB.");
          return;
        }
      }

      setFile(uploaded);
    },
    [selectedOption, isZipSelected]
  );


  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    accept,
    minSize: MIN_SIZE,
    maxSize: isZipSelected ? undefined : MAX_NORMAL_SIZE,
  });


  const handleSubmit = async () => {
    if (!selectedOption) {
      setError("Please select an option.");
      return;
    }
    if (!file) {
      setError(
        selectedOption === "ZIP"
          ? "Please upload a ZIP file."
          : "Please upload a normal file (non-zip) ≤ 10 MB."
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
      formData.append("file", file);
      formData.append("option", selectedOption);
      formData.append("fileType", "mainfile"); // ✅ Identify as mainfile

      // console.log('Uploading file:', file.name);

      const response = await axios.post(API_ENDPOINTS.UPLOAD.SINGLE, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
          Authorization: `Bearer ${token}`, // ✅ ADD TOKEN HERE
        },
        withCredentials: true,
      });

      // console.log('Response received:', response.data);

      const data = response.data;

      if (data.success) {
        setUploadedFileUrl(data.data.url);
        
        if (onUploadSuccess) {
          onUploadSuccess(response.data.data);
        }
      } else {
        throw new Error(data.message || "Upload failed");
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
    setFile(null);
    setError("");
    setUploadedFileUrl("");
    setSelectedOption("");

    if (onReset) {
      onReset();
    }
  };


  return (
    <div className="max-w-md mx-auto space-y-4 p-4 border rounded-lg shadow-sm">
      <Select
        onValueChange={(v) => setSelectedOption(v as OptionType)}
        value={selectedOption}
      >
        <SelectTrigger>
          <SelectValue placeholder="Select an option" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="ZIP">ZIP File</SelectItem>
          <SelectItem value="normal">Normal File</SelectItem>
        </SelectContent>
      </Select>

      <div
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed rounded-md p-6 text-center cursor-pointer transition",
          isDragActive ? "border-blue-500 bg-blue-50" : "border-gray-300",
          uploading && "opacity-50 pointer-events-none"
        )}
      >
        <input {...getInputProps()} />
        {file ? (
          <div className="space-y-1">
            <p className="text-green-600 font-medium">Selected: {file.name}</p>
            <p className="text-sm text-muted-foreground">
              Size: {formatBytes(file.size)}
            </p>
            <p className="text-xs text-muted-foreground">
              Mode:{" "}
              {selectedOption === "ZIP"
                ? "ZIP (.zip only)"
                : "Normal (non-zip, ≤ 10 MB)"}
            </p>
          </div>
        ) : (
          <div className="space-y-1">
            <p className="font-medium">
              {selectedOption === "ZIP"
                ? "Drag & drop a .zip file here, or click to select"
                : selectedOption === "normal"
                  ? "Drag & drop a normal file (non-zip, ≤ 10 MB), or click to select"
                  : "Select an option above, then drop your file here"}
            </p>
            <p className="text-xs text-muted-foreground">Minimum size: 1 KB</p>
          </div>
        )}
      </div>

      {error && <p className="text-red-500 text-sm">{error}</p>}

    

      <div className="flex gap-2">
        <Button
          onClick={handleSubmit}
          className="flex-1"
          disabled={uploading || !file}
        >
          {uploading ? "Uploading..." : "Submit"}
        </Button>
        <Button variant="outline" onClick={reset} disabled={uploading}>
          Reset
        </Button>
      </div>
    </div>
  );
};


export default DropDown;
