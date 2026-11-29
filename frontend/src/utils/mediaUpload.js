import api from '../api/axios';

const MAX_DIMENSION = 1600;
const COMPRESS_THRESHOLD_BYTES = 1.2 * 1024 * 1024; // 1.2 MB
const JPEG_QUALITY = 0.84;

function normalizeFileNameToJpeg(name) {
  const base = (name || 'photo').replace(/\.[^/.]+$/, '');
  return `${base}.jpg`;
}

function loadHtmlImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(url);
      reject(err);
    };
    img.src = url;
  });
}

/**
 * Downscales and compresses large smartphone camera images client-side before upload
 * while preserving smaller files or falling back to the original File if the browser
 * cannot decode the source format on canvas.
 */
export async function prepareImageForUpload(file) {
  if (!file) return file;

  const isAlreadySmallStandard =
    file.size <= COMPRESS_THRESHOLD_BYTES &&
    ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'].includes(
      (file.type || '').toLowerCase()
    );
  if (isAlreadySmallStandard) {
    return file;
  }

  let bitmap = null;
  let img = null;
  try {
    let width = 0;
    let height = 0;
    if (typeof createImageBitmap === 'function') {
      bitmap = await createImageBitmap(file);
      width = bitmap.width;
      height = bitmap.height;
    } else {
      img = await loadHtmlImage(file);
      width = img.naturalWidth || img.width;
      height = img.naturalHeight || img.height;
    }

    if (!width || !height) {
      return file;
    }

    const scale = Math.min(1, MAX_DIMENSION / Math.max(width, height));
    const targetW = Math.max(1, Math.round(width * scale));
    const targetH = Math.max(1, Math.round(height * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return file;
    }

    ctx.drawImage(bitmap || img, 0, 0, targetW, targetH);

    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', JPEG_QUALITY)
    );
    if (!blob) {
      return file;
    }

    // If re-encoding a PNG/WEBP ended up larger without resizing, keep the original
    if (scale === 1 && blob.size >= file.size && file.size <= 5 * 1024 * 1024) {
      return file;
    }

    return new File([blob], normalizeFileNameToJpeg(file.name), {
      type: 'image/jpeg',
      lastModified: Date.now(),
    });
  } catch {
    return file;
  } finally {
    if (bitmap && typeof bitmap.close === 'function') {
      bitmap.close();
    }
  }
}

export function resolveMediaUrl(url) {
  if (!url || typeof url !== 'string') return url;
  if (url.startsWith('/uploads/') && import.meta.env.VITE_API_URL) {
    return `${import.meta.env.VITE_API_URL.replace(/\/+$/, '')}${url}`;
  }
  return url;
}

/**
 * Compresses (when helpful) and uploads an image to `/businesses/{businessId}/photos/upload`.
 * Returns `{ id, publicUrl, caption, sortOrder, createdAt }`.
 */
export async function uploadBusinessPhoto(businessId, file, caption) {
  const preparedFile = await prepareImageForUpload(file);
  const formData = new FormData();
  formData.append('file', preparedFile);
  if (caption) {
    formData.append('caption', caption);
  }
  const res = await api.post(`/businesses/${businessId}/photos/upload`, formData);
  return {
    ...res.data,
    publicUrl: resolveMediaUrl(res.data?.publicUrl),
  };
}
