import { fireEvent, render, screen } from "@testing-library/react";
import { createMemoryRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { describe, expect, it } from "vitest";

import { routes } from "@/app/router/routes";

//————Helpers————
// Returns the router, so a test can check which page was opened.
function renderHomePage() {
  const router = createMemoryRouter(routes, { initialEntries: ["/"] });

  render(<RouterProvider router={router} />);

  return router;
}

function submitBarcode(barcode: string) {
  fireEvent.change(screen.getByLabelText("Or type the number"), {
    target: { value: barcode },
  });
  fireEvent.click(screen.getByRole("button", { name: "Find" }));
}

//————Tests————
describe("HomePage", () => {
  //————1. Scan————
  it("opens the scan page from the scan card", async () => {
    const router = renderHomePage();

    fireEvent.click(screen.getByRole("link", { name: "Scan barcode" }));

    await screen.findByRole("heading", { name: "Scan a barcode" });
    expect(router.state.location.pathname).toBe("/scan");
  });

  //————2. Typed barcode————
  it("opens the product page for a typed barcode", async () => {
    const router = renderHomePage();

    // The space is removed before the check.
    submitBarcode("2000000 000077");

    await screen.findByRole("heading", { name: "Product location" });
    expect(router.state.location.pathname).toBe("/products/2000000000077");
  });

  it("adds the leading zero to a 12-digit barcode", async () => {
    const router = renderHomePage();

    // A scan reads this barcode as 13 digits, so typing must match it.
    submitBarcode("036000291452");

    await screen.findByRole("heading", { name: "Product location" });
    expect(router.state.location.pathname).toBe("/products/0036000291452");
  });

  it("shows an error for an invalid barcode and clears it on typing", () => {
    const router = renderHomePage();

    submitBarcode("123");

    expect(screen.getByText("Enter 8, 12 or 13 digits.")).toBeInTheDocument();
    expect(router.state.location.pathname).toBe("/");

    // Typing again clears the old error.
    fireEvent.change(screen.getByLabelText("Or type the number"), {
      target: { value: "1234" },
    });

    expect(
      screen.queryByText("Enter 8, 12 or 13 digits."),
    ).not.toBeInTheDocument();
  });

  //————3. Sample product————
  it("opens a sample product", async () => {
    const router = renderHomePage();

    fireEvent.click(screen.getByRole("link", { name: "Lemon tea" }));

    await screen.findByRole("heading", { name: "Product location" });
    expect(router.state.location.pathname).toBe("/products/2000000000206");
  });
});
