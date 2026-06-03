import { useState, useEffect } from "react";
import { Camera, X } from "lucide-react";

const ProfilePic = ({ currentImage, onImageChange, onImageRemove }) => {
    const [preview, setPreview] = useState(currentImage || null);
    const [error, setError] = useState(null);
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        if (currentImage) {
            setPreview(currentImage);
        }
    }, [currentImage]);

    // ✅ Resize image to max 500x500 BEFORE converting to base64
    const resizeAndConvertToBase64 = (file) => {
        return new Promise((resolve, reject) => {
            const img = new Image();
            const objectUrl = URL.createObjectURL(file);

            img.onload = () => {
                URL.revokeObjectURL(objectUrl);

                // Target dimensions
                const MAX_SIZE = 500;
                let { width, height } = img;

                // Calculate new dimensions maintaining aspect ratio
                if (width > height) {
                    if (width > MAX_SIZE) {
                        height = Math.round((height * MAX_SIZE) / width);
                        width = MAX_SIZE;
                    }
                } else {
                    if (height > MAX_SIZE) {
                        width = Math.round((width * MAX_SIZE) / height);
                        height = MAX_SIZE;
                    }
                }

                console.log(`📐 Resized: ${img.width}x${img.height} → ${width}x${height}`);

                // Draw resized image on canvas
                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;

                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);

                // Convert canvas to base64 (JPEG for smaller size)
                const base64 = canvas.toDataURL('image/jpeg', 0.85); // 85% quality

                console.log(`📦 Base64 size: ${(base64.length / 1024).toFixed(1)} KB`);
                resolve(base64);
            };

            img.onerror = () => {
                URL.revokeObjectURL(objectUrl);
                reject(new Error('Failed to load image'));
            };

            img.src = objectUrl;
        });
    };

    const handleFileChange = async (e) => {
        const selectedFile = e.target.files[0];
        if (!selectedFile) return;

        // Validate type
        if (!selectedFile.type.startsWith('image/')) {
            setError('Please select an image file (JPG or PNG)');
            return;
        }

        // Validate size (max 10MB raw file)
        if (selectedFile.size > 10 * 1024 * 1024) {
            setError('Image size should be less than 10MB');
            return;
        }

        setError(null);
        setProcessing(true);

        try {
            // ✅ Resize first, then convert to base64
            const base64String = await resizeAndConvertToBase64(selectedFile);

            setPreview(base64String);
            onImageChange(base64String);
        } catch (err) {
            console.error('Error processing image:', err);
            setError('Failed to process image. Please try again.');
        } finally {
            setProcessing(false);
        }
    };

    const handleRemove = () => {
        setPreview(null);
        setError(null);
        onImageRemove();
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-col items-center">
                <div className="relative">
                    {preview ? (
                        <div className="relative w-32 h-32 rounded-full overflow-hidden border-4 border-orange-500 shadow-lg">
                            <img
                                src={preview}
                                alt="Profile preview"
                                className="w-full h-full object-cover"
                            />
                            {/* ✅ Remove button */}
                            {!processing && (
                                <button
                                    type="button"
                                    onClick={handleRemove}
                                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition-colors"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            )}
                            {/* ✅ Processing overlay */}
                            {processing && (
                                <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                                    <div className="animate-spin h-6 w-6 border-2 border-white border-t-transparent rounded-full" />
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="w-32 h-32 rounded-full bg-gradient-to-br from-orange-400 to-orange-600 flex items-center justify-center text-white border-4 border-orange-500 shadow-lg">
                            {processing
                                ? <div className="animate-spin h-8 w-8 border-2 border-white border-t-transparent rounded-full" />
                                : <Camera className="w-12 h-12" />
                            }
                        </div>
                    )}
                </div>

                {/* Upload Button */}
                <div className="mt-4">
                    <input
                        type="file"
                        id="profile-image"
                        accept="image/jpeg,image/png,image/jpg,image/webp"
                        onChange={handleFileChange}
                        className="hidden"
                        disabled={processing}
                    />
                    <label
                        htmlFor="profile-image"
                        className={`cursor-pointer inline-flex items-center px-4 py-2 
                            border border-gray-300 dark:border-gray-600 rounded-md shadow-sm 
                            text-sm font-medium text-gray-700 dark:text-gray-300 
                            bg-white dark:bg-gray-800 
                            hover:bg-gray-50 dark:hover:bg-gray-700 
                            transition-colors
                            ${processing ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        <Camera className="w-4 h-4 mr-2" />
                        {processing ? 'Processing...' : preview ? 'Change Photo' : 'Choose Photo'}
                    </label>
                </div>

                {error && (
                    <p className="text-red-500 text-xs mt-2">{error}</p>
                )}

                <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
                    JPG, PNG or WebP. Max 10MB. Auto-resized to 500px.
                </p>
            </div>
        </div>
    );
};

export default ProfilePic;
