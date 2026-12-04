import sharp from 'sharp';
import { BusinessRuleException } from '@/common/exceptions/business-rule.exception';
import { preparePetPhoto } from '@/modules/v1/pets/pet-photo.function';

const image = (width: number, height: number, format: 'png' | 'jpeg' | 'gif') =>
  sharp({
    create: {
      width,
      height,
      channels: 3,
      background: { r: 46, g: 107, b: 78 },
    },
  })
    .toFormat(format)
    .toBuffer();

describe('preparePetPhoto', () => {
  it('corta no centro e salva 800×800 em WebP', async () => {
    const output = await preparePetPhoto(await image(1600, 900, 'jpeg'));

    expect(await sharp(output).metadata()).toMatchObject({
      format: 'webp',
      width: 800,
      height: 800,
    });
  });

  it('recusa formato fora da lista, mesmo sendo imagem', async () => {
    await expect(
      preparePetPhoto(await image(10, 10, 'gif')),
    ).rejects.toBeInstanceOf(BusinessRuleException);
  });

  it('recusa arquivo que não é imagem', async () => {
    await expect(
      preparePetPhoto(Buffer.from('não sou uma foto')),
    ).rejects.toMatchObject({ code: 'PET_PHOTO_UNSUPPORTED' });
  });
});
