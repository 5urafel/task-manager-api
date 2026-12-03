import {
  BadRequestException,
  Controller,
  Logger,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { unlink } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { diskStorage } from 'multer';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { ALLOWED_FILES, matchesSignature } from './file-signature.js';

export const UPLOAD_DIR = './uploads';
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

@Controller('uploads')
@UseGuards(JwtAuthGuard)
export class UploadsController {
  private readonly logger = new Logger(UploadsController.name);

  @Post()
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: UPLOAD_DIR,
        // Server-generated name; the client's filename is never used as a path.
        // The extension comes from the (filtered) MIME type, not the filename.
        filename: (_req, file, callback) => {
          callback(null, `${randomUUID()}${ALLOWED_FILES[file.mimetype].ext}`);
        },
      }),
      limits: { fileSize: MAX_FILE_SIZE },
      fileFilter: (_req, file, callback) => {
        if (!(file.mimetype in ALLOWED_FILES)) {
          return callback(new BadRequestException('File type not allowed'), false);
        }
        callback(null, true);
      },
    }),
  )
  async upload(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('A file is required (form-data field "file")');

    // Inspect what Multer gives us (diskStorage provides filename + path, not buffer).
    this.logger.log(
      `Upload: original="${file.originalname}" mimetype=${file.mimetype} size=${file.size} saved=${file.filename}`,
    );

    // The MIME type is client-supplied: verify the real file content too.
    if (!(await matchesSignature(file.path, file.mimetype))) {
      await unlink(file.path);
      throw new BadRequestException('File content does not match its declared type');
    }

    return {
      message: 'File uploaded',
      filename: file.filename,
      size: file.size,
      mimetype: file.mimetype,
    };
  }
}
