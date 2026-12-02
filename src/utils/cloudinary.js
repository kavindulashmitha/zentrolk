const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'u8pbb7gv';
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'zentrolanka';

export const CLOUDINARY_CONFIG = {
  cloudName: CLOUD_NAME,
  uploadPreset: UPLOAD_PRESET,
  uploadUrl: `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
};

/**
 * Uploads an image File to Cloudinary using an unsigned upload preset.
 * Returns `{ url, publicId }` on success or throws a descriptive Error on failure.
 */
export async function uploadToCloudinary(file) {
  if (!file) {
    throw new Error('No image file selected.');
  }

  if (!file.type.startsWith('image/')) {
    throw new Error('කරුණාකර වලංගු Image ගොනුවක් (JPG, PNG, WEBP) තෝරන්න.');
  }

  const maxSizeBytes = 10 * 1024 * 1024;
  if (file.size > maxSizeBytes) {
    throw new Error('ඡායාරූපයේ ප්‍රමාණය 10MB ට වඩා අඩු විය යුතුය.');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', UPLOAD_PRESET);

  const response = await fetch(CLOUDINARY_CONFIG.uploadUrl, {
    method: 'POST',
    body: formData,
  });

  const data = await response.json();

  if (!response.ok || !data.secure_url) {
    const errorMsg = data?.error?.message || 'Cloudinary upload failed.';
    throw new Error(errorMsg);
  }

  return {
    url: data.secure_url,
    publicId: data.public_id,
  };
}
