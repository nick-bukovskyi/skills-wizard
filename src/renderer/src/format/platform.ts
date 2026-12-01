export function deviceName(platform: NodeJS.Platform): string {
  switch (platform) {
    case "darwin":
      return "Mac";
    case "win32":
      return "PC";
    default:
      return "computer";
  }
}

export function fileManagerName(platform: NodeJS.Platform): string {
  switch (platform) {
    case "darwin":
      return "Finder";
    case "win32":
      return "File Explorer";
    default:
      return "your file manager";
  }
}
