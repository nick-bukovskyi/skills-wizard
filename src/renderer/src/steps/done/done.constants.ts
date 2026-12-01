import type { FailureReason } from "../../../../shared/contracts/run.types";

export const REASON_TEXT: Record<
  FailureReason,
  { because: string; short: string }
> = {
  "disk-full": { because: "the disk is full", short: "The disk is full" },
  "no-permission": {
    because: "Skills Wizard has no permission to write there",
    short: "No permission",
  },
  "in-use": {
    because: "another app is using it",
    short: "In use by another app",
  },
  missing: {
    because: "a file it needs is missing",
    short: "A file is missing",
  },
  unknown: { because: "something went wrong", short: "Could not be written" },
};
