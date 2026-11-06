import { v2 as cloudinary } from 'cloudinary';
import { prisma } from '@/lib/prisma';

export { cloudinary };

export async function configureCloudinary(): Promise<void> {
  const settings = await prisma.seoSetting.findMany({
    where: { key: { in: ['cloudinary_cloud_name', 'cloudinary_api_key', 'cloudinary_api_secret'] } },
    select: { key: true, value: true },
  });
  const values = Object.fromEntries(settings.map(({ key, value }) => [key, value]));
  const cloudName = values.cloudinary_cloud_name
    || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME
    || process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = values.cloudinary_api_key || process.env.CLOUDINARY_API_KEY;
  const apiSecret = values.cloudinary_api_secret || process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error('Cloudinary is not configured. Add its credentials in Admin > SEO Settings.');
  }

  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret, secure: true });
}

export async function uploadImage(
  file: string,
  folder: string = 'mobiles'
): Promise<{ url: string; publicId: string }> {
  await configureCloudinary();
  const result = await cloudinary.uploader.upload(file, {
    folder,
    transformation: [
      { quality: 'auto:best', fetch_format: 'auto' },
    ],
  });
  return { url: result.secure_url, publicId: result.public_id };
}

export async function deleteImage(publicId: string): Promise<void> {
  await configureCloudinary();
  await cloudinary.uploader.destroy(publicId);
}
