import { v2 as cloudinary } from 'cloudinary';
import { env, integrations } from './env';

if (integrations.hasCloudinary) {
  cloudinary.config({
    cloud_name: env.cloudinaryCloudName,
    api_key: env.cloudinaryApiKey,
    api_secret: env.cloudinaryApiSecret,
    secure: true,
  });
}

export { cloudinary };

export async function uploadImageAsset(
  fileBuffer: Buffer,
  filename: string,
  folder = 'raas'
): Promise<{ url: string; provider: 'cloudinary' | 'local_dev_fallback'; publicId?: string }> {
  if (integrations.hasCloudinary) {
    const uploaded = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder, resource_type: 'image' },
        (err, res) => {
          if (err || !res) return reject(err || new Error('Cloudinary upload failed'));
          resolve({ secure_url: res.secure_url, public_id: res.public_id });
        }
      );
      stream.end(fileBuffer);
    });
    return {
      url: uploaded.secure_url,
      publicId: uploaded.public_id,
      provider: 'cloudinary',
    };
  }

  // Secure local disk fallback in backend/uploads/
  const fs = await import('fs/promises');
  const path = await import('path');
  const crypto = await import('crypto');
  const safeExt = path.extname(filename).toLowerCase() || '.jpg';
  const allowedExts = ['.jpg', '.jpeg', '.png', '.webp', '.avif'];
  const ext = allowedExts.includes(safeExt) ? safeExt : '.jpg';
  const storedName = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const uploadDir = path.resolve(process.cwd(), 'uploads');
  await fs.mkdir(uploadDir, { recursive: true });
  await fs.writeFile(path.join(uploadDir, storedName), fileBuffer);
  return {
    url: `/uploads/${storedName}`,
    provider: 'local_dev_fallback',
  };
}
