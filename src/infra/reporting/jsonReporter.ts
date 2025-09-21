import fs from 'fs/promises'; import path from 'path';
export async function ensureDir(dir: string) {
  // Log directory creation for easier troubleshooting
  console.log('[jsonReporter] ensureDir', dir);
  await fs.mkdir(dir, { recursive: true });
}
export async function writeJson(filePath: string, data: any) {
  // Ensure the directory exists before writing
  await ensureDir(path.dirname(filePath));
  console.log('[jsonReporter] writeJson', filePath);
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), 'utf8');
}
