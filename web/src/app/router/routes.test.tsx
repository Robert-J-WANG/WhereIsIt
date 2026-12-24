import { render, screen } from "@testing-library/react";
import { createMemoryRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { describe, expect, it, vi } from "vitest";

import { RootLayout } from "@/app/RootLayout";
import { routes } from "@/app/router/routes";
import { RouteErrorPage } from "@/pages/RouteErrorPage";

function renderRoute(pathname: string) {
  const router = createMemoryRouter(routes, {
    initialEntries: [pathname],
  });

  render(<RouterProvider router={router} />);
}

describe("application routes", () => {
  it("renders the scan page", async () => {
    renderRoute("/");

    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: "Scan a barcode",
      }),
    ).toBeInTheDocument();
  });

  it("renders the product page with the barcode from the URL", async () => {
    renderRoute("/products/9400000000055");

    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: "Product location",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("9400000000055")).toBeInTheDocument();
  });

  it("renders the edit page with the barcode from the URL", async () => {
    renderRoute("/products/9400000000055/edit");

    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: "Update location",
      }),
    ).toBeInTheDocument();
    expect(screen.getByText("9400000000055")).toBeInTheDocument();
  });

  it("renders the not-found page for an unknown route", async () => {
    renderRoute("/unknown-page");

    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: "Page not found",
      }),
    ).toBeInTheDocument();
  });

  it("renders the route error without exposing its message", async () => {
    function BrokenPage(): never {
      throw new Error("Expected test error");
    }

    const router = createMemoryRouter(
      [
        {
          path: "/",
          Component: RootLayout,
          children: [
            {
              index: true,
              ErrorBoundary: RouteErrorPage,
              Component: BrokenPage,
            },
          ],
        },
      ],
      {
        initialEntries: ["/"],
      },
    );

    const consoleError = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);

    try {
      render(<RouterProvider router={router} />);

      expect(
        await screen.findByRole("heading", {
          level: 1,
          name: "Something went wrong",
        }),
      ).toBeInTheDocument();
      expect(screen.queryByText("Expected test error")).not.toBeInTheDocument();
    } finally {
      consoleError.mockRestore();
    }
  });
});
