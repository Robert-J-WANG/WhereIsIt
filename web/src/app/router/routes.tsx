import type { RouteObject } from "react-router";

import { RootLayout } from "@/app/RootLayout";
import { EditLocationPage } from "@/pages/EditLocationPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { ProductPage } from "@/pages/ProductPage";
import { RouteErrorPage } from "@/pages/RouteErrorPage";
import { ScanPage } from "@/pages/ScanPage";
import { HomePage } from "@/pages/HomePage";

export const routes = [
  {
    path: "/",
    Component: RootLayout,
    children: [
      {
        // Page errors are shown inside the layout, so the header stays visible.
        ErrorBoundary: RouteErrorPage,
        children: [
          {
            index: true,
            Component: HomePage,
          },
          {
            path: "scan",
            Component: ScanPage,
          },
          {
            path: "products/:barcode",
            Component: ProductPage,
          },
          {
            path: "products/:barcode/edit",
            Component: EditLocationPage,
          },
          {
            path: "*",
            Component: NotFoundPage,
          },
        ],
      },
    ],
  },
] satisfies RouteObject[];
