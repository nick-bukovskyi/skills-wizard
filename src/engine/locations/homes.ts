import path from "node:path";

export interface Homes {
  claude: string;
  codex: string;
  agents: string;
  wizard: string;
}

export interface HomeEnv {
  CLAUDE_CONFIG_DIR?: string;
  CODEX_HOME?: string;
}

export function resolveHomes(homeDir: string, env: HomeEnv): Homes {
  return {
    claude: env.CLAUDE_CONFIG_DIR || path.join(homeDir, ".claude"),
    codex: env.CODEX_HOME || path.join(homeDir, ".codex"),
    agents: path.join(homeDir, ".agents"),
    wizard: path.join(homeDir, ".skills-wizard"),
  };
}
