import { existsSync } from "node:fs";
import path from "node:path";

export function firstFreeNumber(target: string): number {
  let copyNumber = 1;

  while (existsSync(numberedPath(target, copyNumber))) {
    copyNumber += 1;
  }

  return copyNumber;
}

export function numberedPath(target: string, copyNumber: number): string {
  const extension = path.extname(target);

  return path.join(
    path.dirname(target),
    `${path.basename(target, extension)}-${copyNumber}${extension}`,
  );
}
