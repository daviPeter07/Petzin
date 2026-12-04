import {
  CreateBucketCommand,
  DeleteObjectCommand,
  HeadBucketCommand,
  PutBucketPolicyCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import {
  Injectable,
  Logger,
  OnModuleInit,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { AppConfig } from '@/config/app.config';
import { publicObjectUrl, publicReadPolicy } from './storage.functions';

type StorageConfig = AppConfig['storage'];

/** S3-compatible object storage (MinIO in development). Objects are public to read. */
@Injectable()
export class StorageService implements OnModuleInit {
  private readonly logger = new Logger(StorageService.name);
  private readonly config: StorageConfig;
  private readonly client: S3Client;
  private bucketReady: Promise<void> | null = null;

  constructor(configService: ConfigService) {
    this.config = configService.getOrThrow<StorageConfig>('storage');
    this.client = new S3Client({
      endpoint: this.config.endpoint,
      region: this.config.region,
      forcePathStyle: true,
      credentials: {
        accessKeyId: this.config.accessKey,
        secretAccessKey: this.config.secretKey,
      },
    });
  }

  // Storage being down must not keep the API from starting; uploads retry the setup.
  async onModuleInit() {
    await this.ensureBucket().catch((error: unknown) =>
      this.logger.warn(
        `Armazenamento indisponível na subida: ${error instanceof Error ? error.message : String(error)}`,
      ),
    );
  }

  publicUrl(key: string): string {
    return publicObjectUrl(this.config.publicUrl, this.config.bucket, key);
  }

  async put(key: string, body: Buffer, contentType: string): Promise<void> {
    await this.ensureBucket();
    try {
      await this.client.send(
        new PutObjectCommand({
          Bucket: this.config.bucket,
          Key: key,
          Body: body,
          ContentType: contentType,
          CacheControl: 'public, max-age=31536000, immutable',
        }),
      );
    } catch (error) {
      this.logger.error(
        `Falha ao gravar ${key}`,
        error instanceof Error ? error.stack : error,
      );
      throw new ServiceUnavailableException(
        'Não foi possível salvar a foto agora. Tente novamente em instantes.',
      );
    }
  }

  /** Best effort: a leftover object only takes space, it never breaks a record. */
  async remove(key: string): Promise<void> {
    try {
      await this.client.send(
        new DeleteObjectCommand({ Bucket: this.config.bucket, Key: key }),
      );
    } catch (error) {
      this.logger.warn(
        `Falha ao apagar ${key}: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  private ensureBucket(): Promise<void> {
    this.bucketReady ??= this.createBucketIfMissing().catch(
      (error: unknown) => {
        this.bucketReady = null;
        throw error;
      },
    );
    return this.bucketReady;
  }

  private async createBucketIfMissing() {
    const Bucket = this.config.bucket;
    const exists = await this.client
      .send(new HeadBucketCommand({ Bucket }))
      .then(() => true)
      .catch(() => false);

    if (!exists) {
      await this.client.send(new CreateBucketCommand({ Bucket }));
      this.logger.log(`Bucket ${Bucket} criado`);
    }

    await this.client.send(
      new PutBucketPolicyCommand({ Bucket, Policy: publicReadPolicy(Bucket) }),
    );
  }
}
