import "@testing-library/jest-dom/vitest";

import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

// Remove the rendered page, so tests do not affect each other.
afterEach(() => {
  cleanup();
});
