import { Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import prisma from '../config/database';
import { AuthRequest } from '../middleware/auth';

// Presigned URL generation for direct upload to storage
export const presignUpload = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { contentType } = req.body;

    if (!contentType || !contentType.startsWith('image/')) {
      res.status(400).json({ error: 'Invalid content type. Only images allowed.' });
      return;
    }

    // Generate unique key for the file
    const fileExtension = contentType.split('/')[1];
    const key = `uploads/${req.user.id}/${uuidv4()}.${fileExtension}`;

    // In production, you would generate a presigned URL for S3/cloud storage
    // For now, we'll return a mock URL structure
    const publicUrl = `${process.env.API_URL || 'http://localhost:3000'}/uploads/${key}`;

    // Store upload record
    await prisma.upload.create({
      data: {
        key,
        url: publicUrl,
        contentType,
        size: 0, // Size will be updated when file is actually uploaded
        userId: req.user.id,
      },
    });

    res.json({
      url: publicUrl, // This would be the presigned URL in production
      key,
      publicUrl,
    });
  } catch (error) {
    console.error('Presign upload error:', error);
    res.status(500).json({ error: 'Server error generating upload URL' });
  }
};

// For local file uploads using multer
export const uploadFile = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }

    const publicUrl = `/uploads/${req.file.filename}`;

    // Store upload record
    const upload = await prisma.upload.create({
      data: {
        key: req.file.filename,
        url: publicUrl,
        contentType: req.file.mimetype,
        size: req.file.size,
        userId: req.user.id,
      },
    });

    res.json({
      url: publicUrl,
      key: upload.key,
      publicUrl,
    });
  } catch (error) {
    console.error('File upload error:', error);
    res.status(500).json({ error: 'Server error uploading file' });
  }
};

export const deleteUpload = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    const { key } = req.params;

    const upload = await prisma.upload.findUnique({
      where: { key },
    });

    if (!upload) {
      res.status(404).json({ error: 'Upload not found' });
      return;
    }

    if (upload.userId !== req.user.id && req.user.role !== 'ADMIN') {
      res.status(403).json({ error: 'Not authorized to delete this file' });
      return;
    }

    // In production, also delete from S3/cloud storage
    await prisma.upload.delete({
      where: { key },
    });

    res.json({ message: 'File deleted successfully' });
  } catch (error) {
    console.error('Delete upload error:', error);
    res.status(500).json({ error: 'Server error deleting file' });
  }
};
