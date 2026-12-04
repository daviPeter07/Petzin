import sharp from 'sharp';
import { BusinessRuleException } from '@/common/exceptions/business-rule.exception';
import { PET_ERROR_CODES, PET_PHOTO } from './pets.constants';

const UNSUPPORTED = new BusinessRuleException(
  PET_ERROR_CODES.PET_PHOTO_UNSUPPORTED,
  'Envie uma foto em JPG, PNG ou WebP.',
);

/** Checks the real format, fixes the camera rotation and turns it into an 800×800 WebP. */
export async function preparePetPhoto(input: Buffer): Promise<Buffer> {
  const image = sharp(input, { limitInputPixels: PET_PHOTO.maxInputPixels });

  const format = await image
    .metadata()
    .then(({ format }) => format)
    .catch(() => undefined);
  if (!format || !(PET_PHOTO.formats as readonly string[]).includes(format)) {
    throw UNSUPPORTED;
  }

  return image
    .rotate()
    .resize(PET_PHOTO.size, PET_PHOTO.size, { fit: 'cover' })
    .webp({ quality: PET_PHOTO.quality })
    .toBuffer()
    .catch(() => {
      throw UNSUPPORTED;
    });
}
