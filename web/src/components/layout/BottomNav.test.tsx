import { fireEvent, render, screen } from "@testing-library/react";
import { createMemoryRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { expect, it } from "vitest";

import { routes } from "@/app/router/routes";

it("goes home from a product page and marks the current page", async () => {
  const router = createMemoryRouter(routes, {
    initialEntries: ["/products/2000000000077"],
  });
  render(<RouterProvider router={router} />);

  // A product page belongs to neither link, so none is marked.
  const homeLink = screen.getByRole("link", { name: "Home" });
  expect(homeLink).not.toHaveAttribute("aria-current");

  fireEvent.click(homeLink);

  await screen.findByRole("heading", { name: "Where does it go?" });
  expect(homeLink).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("link", { name: "Scan" })).not.toHaveAttribute(
    "aria-current",
  );
});
