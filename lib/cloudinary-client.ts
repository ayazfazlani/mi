export async function uploadImageFile(file: File, folder: 'mobiles' | 'brands' | 'blog' = 'mobiles'): Promise<{
  url: string;
  publicId: string;
}> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('folder', folder);

  const response = await fetch('/api/upload', { method: 'POST', body: formData });
  const result: unknown = await response.json();

  if (!response.ok) {
    const message = result && typeof result === 'object' && 'error' in result && typeof result.error === 'string'
      ? result.error
      : 'Image upload failed';
    throw new Error(message);
  }
  if (!result || typeof result !== 'object' || !('url' in result) || typeof result.url !== 'string'
      || !('publicId' in result) || typeof result.publicId !== 'string') {
    throw new Error('Image upload returned an invalid response');
  }

  return { url: result.url, publicId: result.publicId };
}
