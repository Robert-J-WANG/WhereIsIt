import {
  productWithLocationSchema,
  storeSchema,
  type LocationRecord,
  type ProductWithLocation,
  type Store,
} from "@/data/contracts";
import { mockLocationRecords, mockProducts, mockStore } from "@/data/mock-data";

// Pages read data only through these functions.
// The API will replace the mock data here, without changing the pages.

//————Store————
export async function getStore(): Promise<Store> {
  return storeSchema.parse(mockStore);
}

//————Product————
// Returns null when the barcode is unknown.
export async function getProduct(
  barcode: string,
): Promise<ProductWithLocation | null> {
  // 1. Find the product.
  const product = mockProducts.find((item) => item.barcode === barcode);

  if (!product) {
    return null;
  }

  // 2. Add its current location and check the result.
  return productWithLocationSchema.parse({
    ...product,
    currentLocation: findCurrentLocation(barcode),
  });
}

//————Helper————
// The newest record is the current location.
function findCurrentLocation(barcode: string): LocationRecord | null {
  const records = mockLocationRecords
    .filter(
      (record) => record.storeId === mockStore.id && record.barcode === barcode,
    )
    .toSorted((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));

  return records[0] ?? null;
}
