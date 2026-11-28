/**
 * Cloudinary Upload Service
 * Configured for SIAKAD Parenting:
 * - Cloud Name: dr3evkwcu
 * - Upload Preset: sistem siakad parenting
 */

export const CLOUDINARY_CONFIG = {
  cloudName: 'dr3evkwcu',
  uploadPreset: 'sistem siakad parenting',
  uploadUrl: 'https://api.cloudinary.com/v1_1/dr3evkwcu/image/upload',
};

export interface CloudinaryUploadResponse {
  url: string;
  secureUrl: string;
  publicId: string;
  format: string;
  width: number;
  height: number;
}

/**
 * Upload an image file directly to Cloudinary using unsigned upload preset
 * @param file The image file to upload
 * @param folder Optional dynamic folder (e.g. 'siakad/students', 'siakad/gallery')
 */
export async function uploadImageToCloudinary(
  file: File,
  folder: string = 'siakad/general'
): Promise<CloudinaryUploadResponse> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', CLOUDINARY_CONFIG.uploadPreset);
  if (folder) {
    formData.append('folder', folder);
  }

  const response = await fetch(CLOUDINARY_CONFIG.uploadUrl, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      errorData.error?.message ||
        `Gagal mengunggah foto ke Cloudinary (${response.status}: ${response.statusText})`
    );
  }

  const data = await response.json();

  return {
    url: data.url,
    secureUrl: data.secure_url,
    publicId: data.public_id,
    format: data.format,
    width: data.width,
    height: data.height,
  };
}
