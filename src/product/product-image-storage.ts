import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';

export const uploadsPath = '/uploads/';
export const uploadsDirectory = resolve('uploads');

export async function saveProductMedia(file: {
  mimetype: string;
  buffer: Buffer;
}) {
  const subtype = file.mimetype.split('/')[1];
  const extension = subtype === 'quicktime' ? 'mov' : subtype;
  const filename = randomUUID() + '.' + extension;
  await mkdir(uploadsDirectory, { recursive: true });
  await writeFile(join(uploadsDirectory, filename), file.buffer, {
    flag: 'wx',
  });
  return { path: uploadsPath + filename };
}
