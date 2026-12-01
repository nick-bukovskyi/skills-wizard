import type { WizardApi } from "../../shared/ipc/ipc.types";

declare global {
  interface Window {
    wizard: WizardApi;
  }
}
