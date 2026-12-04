import { publicObjectUrl, publicReadPolicy } from '@/storage/storage.functions';

describe('storage', () => {
  it('monta a URL pública sem barra duplicada', () => {
    expect(
      publicObjectUrl('http://localhost:9000/', 'petzin', 'pets/1/a.webp'),
    ).toBe('http://localhost:9000/petzin/pets/1/a.webp');
  });

  it('a política só libera leitura dos objetos do bucket', () => {
    const policy = JSON.parse(publicReadPolicy('petzin'));
    expect(policy.Statement).toEqual([
      expect.objectContaining({
        Action: ['s3:GetObject'],
        Resource: ['arn:aws:s3:::petzin/*'],
      }),
    ]);
  });
});
