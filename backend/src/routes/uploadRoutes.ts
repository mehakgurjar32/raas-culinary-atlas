import { Router } from 'express';
import { uploadImageAsset } from '../config/cloudinary';
import { authenticate } from '../middleware/auth';
import { imageUpload } from '../middleware/upload';
import { AppError, asyncHandler } from '../utils/errors';

const router = Router();

router.post(
  '/image',
  authenticate,
  imageUpload.single('file'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      throw new AppError('Please attach an image file under the "file" field.', 400, 'NO_FILE');
    }
    const result = await uploadImageAsset(req.file.buffer, req.file.originalname, 'raas/community');
    res.status(201).json({ success: true, data: result });
  })
);

export default router;
