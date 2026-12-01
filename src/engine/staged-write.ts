import { mkdir, rename, rm } from "node:fs/promises";
import path from "node:path";

export async function writeStaged(
  target: string,
  build: (staged: string) => Promise<void>,
): Promise<void> {
  const staged = `${target}.skills-wizard-tmp`;

  await rm(staged, { recursive: true, force: true });
  await mkdir(path.dirname(target), { recursive: true });

  try {
    await build(staged);
  } catch (error) {
    await rm(staged, { recursive: true, force: true });
    throw error;
  }

  await rm(target, { recursive: true, force: true });
  await rename(staged, target);
}
