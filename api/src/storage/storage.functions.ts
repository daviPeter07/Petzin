export function publicObjectUrl(baseUrl: string, bucket: string, key: string) {
  return `${baseUrl.replace(/\/+$/, '')}/${bucket}/${key}`;
}

/** Anyone can read objects (the pets' photos); only the API, with its keys, writes. */
export function publicReadPolicy(bucket: string): string {
  return JSON.stringify({
    Version: '2012-10-17',
    Statement: [
      {
        Effect: 'Allow',
        Principal: { AWS: ['*'] },
        Action: ['s3:GetObject'],
        Resource: [`arn:aws:s3:::${bucket}/*`],
      },
    ],
  });
}
