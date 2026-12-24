// Checks the sample data for mistakes that TypeScript cannot find.
import { describe, expect, it } from "vitest";
import { z } from "zod";

import {
  locationRecordSchema,
  productSchema,
  storeSchema,
} from "@/data/contracts";
import { mockLocationRecords, mockProducts, mockStore } from "@/data/mock-data";

describe("mock data", () => {
  //————1. Format————
  it("matches the data contracts", () => {
    expect(storeSchema.safeParse(mockStore).success).toBe(true);
    expect(z.array(productSchema).safeParse(mockProducts).success).toBe(true);
    expect(
      z.array(locationRecordSchema).safeParse(mockLocationRecords).success,
    ).toBe(true);
  });

  //————2. No duplicates————
  it("uses each barcode and record ID once", () => {
    const barcodes = mockProducts.map((product) => product.barcode);
    const recordIds = mockLocationRecords.map((record) => record.id);

    // A set removes duplicates, so its size shows whether there were any.
    expect(new Set(barcodes).size).toBe(barcodes.length);
    expect(new Set(recordIds).size).toBe(recordIds.length);
  });

  //————3. Links between the data————
  it("links every record to a known store, product and aisle", () => {
    const barcodes = mockProducts.map((product) => product.barcode);

    for (const record of mockLocationRecords) {
      expect(record.storeId).toBe(mockStore.id);
      expect(barcodes).toContain(record.barcode);
      expect(mockStore.aisles).toContain(record.location.aisle);
    }
  });
});
