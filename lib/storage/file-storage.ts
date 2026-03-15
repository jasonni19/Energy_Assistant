import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

export interface StoredFile {
  path: string;
  filename: string;
}

export interface FileStorageProvider {
  save(filename: string, buffer: Buffer): Promise<StoredFile>;
}

export class LocalFileStorageProvider implements FileStorageProvider {
  constructor(
    private readonly basePath = process.env.LOCAL_FILE_STORAGE_PATH ?? "./uploads",
  ) {}

  async save(filename: string, buffer: Buffer): Promise<StoredFile> {
    await mkdir(this.basePath, { recursive: true });
    const path = join(this.basePath, `${Date.now()}-${filename}`);
    await writeFile(path, buffer);

    return {
      path,
      filename,
    };
  }
}
