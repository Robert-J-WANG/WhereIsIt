import { describe, expect, it } from "vitest";

import { getProduct, getStore } from "@/data/repository";

//————Store————
describe("getStore", () => {
  it("returns the store with its aisles", async () => {
    const store = await getStore();

    expect(store.name).toBe("Sample store");
    expect(store.aisles).toContain("Freezer");
  });
});

//————Product————
describe("getProduct", () => {
  // Known product with a location.
  it("returns a product with its location", async () => {
    const product = await getProduct("2000000000039");

    expect(product?.name).toBe("Clover honey");
    expect(product?.currentLocation?.location).toEqual({
      aisle: "1",
      side: "right",
      horizontal: "left",
      vertical: "top",
    });
  });

  // Tomato paste has two records.
  it("returns the newest location when a product has moved", async () => {
    const product = await getProduct("2000000000077");

    expect(product?.currentLocation?.location.aisle).toBe("2");
    expect(product?.currentLocation?.updatedBy).toBe("Alex");
  });

  // Known product that nobody has located yet.
  it("returns a product without a location", async () => {
    const product = await getProduct("2000000000206");

    expect(product?.name).toBe("Lemon tea");
    expect(product?.currentLocation).toBeNull();
  });

  // Product that is not in the data.
  it("returns null for an unknown barcode", async () => {
    expect(await getProduct("2000000000220")).toBeNull();
  });
});
