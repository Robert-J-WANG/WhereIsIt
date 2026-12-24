import { render, screen } from "@testing-library/react";
import { createMemoryRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { expect, it, vi } from "vitest";

import { routes } from "@/app/router/routes";

// The test environment has no camera, so the scanner reports a barcode at once.
vi.mock("@/lib/detect-barcode", () => ({
  detectBarcode: async () => "2000000000077",
}));

it("opens the product page for a scanned barcode", async () => {
  Object.defineProperty(navigator, "mediaDevices", {
    configurable: true,
    value: { getUserMedia: async () => ({ getTracks: () => [] }) },
  });
  HTMLMediaElement.prototype.play = async () => undefined;

  const router = createMemoryRouter(routes, { initialEntries: ["/scan"] });
  render(<RouterProvider router={router} />);

  // Scanning takes a moment, so wait longer than the default second.
  await screen.findByRole(
    "heading",
    { name: "Product location" },
    { timeout: 3000 },
  );
  expect(router.state.location.pathname).toBe("/products/2000000000077");
});
