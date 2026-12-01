import type { WizardApi } from "../../preload";

declare global {
  interface Window {
    wizard: WizardApi;
  }
}
