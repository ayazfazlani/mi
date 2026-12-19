import { v2 as cloudinary } from 'cloudinary';
import { prisma } from '@/lib/prisma';

export { cloudinary };

export async function configureCloudinary(): Promise<void> {
  const directEnvConfig = {
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME || process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  };

  if (directEnvConfig.cloud_name && directEnvConfig.api_key && directEnvConfig.api_secret) {
    cloudinary.config({ ...directEnvConfig, secure: true });
    return;
  }

  const urlConfig = process.env.CLOUDINARY_URL ? cloudinary.config(true) : {};
  const envConfig = {
    cloud_name: directEnvConfig.cloud_name || urlConfig.cloud_name,
    api_key: directEnvConfig.api_key || urlConfig.api_key,
    api_secret: directEnvConfig.api_secret || urlConfig.api_secret,
  };

  if (envConfig.cloud_name && envConfig.api_key && envConfig.api_secret) {
    cloudinary.config({ ...envConfig, secure: true });
    return;
  }

  const settings = await prisma.seoSetting.findMany({
    where: { key: { in: ['cloudinary_cloud_name', 'cloudinary_api_key', 'cloudinary_api_secret'] } },
    select: { key: true, value: true },
  });
  const values = Object.fromEntries(settings.map(({ key, value }) => [key, value]));
  const config = {
    cloud_name: values.cloudinary_cloud_name || envConfig.cloud_name,
    api_key: values.cloudinary_api_key || envConfig.api_key,
    api_secret: values.cloudinary_api_secret || envConfig.api_secret,
  };

  if (config.cloud_name && config.api_key && config.api_secret) {
    cloudinary.config({ ...config, secure: true });
    return;
  }

  throw new Error('Cloudinary credentials are incomplete. Set CLOUDINARY_URL, provide all three CLOUDINARY_* values, or configure them in Admin > SEO Settings.');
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
