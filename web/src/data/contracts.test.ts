import { describe, expect, it } from "vitest";

import {
  barcodeSchema,
  locationRecordSchema,
  locationSchema,
} from "@/data/contracts";

//————Shared test data————
const location = {
  aisle: "5",
  side: "left",
  horizontal: "right",
  vertical: "middle",
};

//————Barcode————
describe("barcodeSchema", () => {
  // 8, 12 and 13 digits, including one that starts with zero.
  it.each(["12345678", "012345678905", "9400000000055"])(
    "accepts %s",
    (barcode) => {
      expect(barcodeSchema.safeParse(barcode).success).toBe(true);
    },
  );

  // Empty, 7, 11 and 14 digits, and letters.
  it.each(["", "1234567", "12345678901", "94000000000551", "94000000000AB"])(
    "rejects '%s'",
    (barcode) => {
      expect(barcodeSchema.safeParse(barcode).success).toBe(false);
    },
  );
});

//————Location————
describe("locationSchema", () => {
  it.each(["5", "Freezer"])("accepts the aisle name %s", (aisle) => {
    expect(locationSchema.safeParse({ ...location, aisle }).success).toBe(true);
  });

  it("rejects an unknown side", () => {
    expect(
      locationSchema.safeParse({ ...location, side: "middle" }).success,
    ).toBe(false);
  });
});

//————Location record————
describe("locationRecordSchema", () => {
  const record = {
    id: "record-1",
    storeId: "sample-store",
    barcode: "9400000000055",
    location,
    photoUrls: ["1.svg", "2.svg", "3.svg"],
    updatedBy: "Sam",
    updatedAt: "2026-12-20T09:30:00Z",
  };

  // Three photos is the limit.
  it("accepts a record with three photos", () => {
    expect(locationRecordSchema.parse(record)).toEqual(record);
  });

  it("rejects a record with more than three photos", () => {
    const photoUrls = [...record.photoUrls, "4.svg"];

    expect(
      locationRecordSchema.safeParse({ ...record, photoUrls }).success,
    ).toBe(false);
  });
});
