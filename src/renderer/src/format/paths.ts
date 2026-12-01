export function fileName(filePath: string): string {
  return filePath.split(/[\\/]/).at(-1) ?? filePath;
}

export function folderOf(filePath: string): string {
  return filePath.slice(
    0,
    Math.max(filePath.lastIndexOf("/"), filePath.lastIndexOf("\\")),
  );
}

export function displayPath(
  filePath: string,
  homeDir: string,
  platform: NodeJS.Platform,
): string {
  if (platform === "win32" || !filePath.startsWith(homeDir)) {
    return filePath;
  }

  return `~${filePath.slice(homeDir.length)}`;
}
