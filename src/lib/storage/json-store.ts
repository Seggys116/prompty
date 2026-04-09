import { readTextFile, writeTextFile, exists, rename } from '@tauri-apps/plugin-fs';
import { invoke } from '@tauri-apps/api/core';

let dataDir: string | null = null;
let dataDirPromise: Promise<string> | null = null;

async function getDataDir(): Promise<string> {
  if (dataDir) return dataDir;
  if (!dataDirPromise) {
    dataDirPromise = invoke<string>('ensure_data_dir').then(dir => {
      dataDir = dir;
      return dir;
    });
  }
  return dataDirPromise;
}

const cache = new Map<string, unknown[]>();

export async function loadCollection<T>(filename: string): Promise<T[]> {
  if (cache.has(filename)) return cache.get(filename) as T[];
  const dir = await getDataDir();
  const path = `${dir}/${filename}`;
  const fileExists = await exists(path);
  if (!fileExists) {
    cache.set(filename, []);
    return [];
  }
  const text = await readTextFile(path);
  const data = JSON.parse(text) as T[];
  cache.set(filename, data);
  return data;
}

export async function saveCollection<T>(filename: string, data: T[]): Promise<void> {
  const dir = await getDataDir();
  const path = `${dir}/${filename}`;
  const tmpPath = `${path}.tmp`;
  await writeTextFile(tmpPath, JSON.stringify(data, null, 2));
  await rename(tmpPath, path);
  cache.set(filename, data);
}

export function invalidateCache(filename: string): void {
  cache.delete(filename);
}
