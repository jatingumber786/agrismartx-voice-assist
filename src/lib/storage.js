export async function uploadSingleImage(file) {
  if (!file) {
    return "";
  }

  return URL.createObjectURL(file);
}

export async function uploadMultipleImages(files = []) {
  return Promise.all([...files].map(uploadSingleImage));
}

export function getPublicFileUrl(path) {
  return path;
}
