import type { LocationRecord, Product, Store } from "@/data/contracts";

//————Store————
// The store, products and locations are invented.
// Barcodes start with 2, a range reserved for use inside a store,
// so they do not belong to real retail products.
export const mockStore: Store = {
  id: "sample-store",
  name: "Sample store",
  aisles: ["1", "2", "3", "4", "5", "Freezer"],
};

//————Products————
export const mockProducts: Product[] = [
  {
    barcode: "2000000000015",
    name: "Rolled oats",
    brand: "Sample Pantry",
    size: "750 g",
    imageUrl: null,
  },
  {
    barcode: "2000000000022",
    name: "Corn flakes",
    brand: "Sample Pantry",
    size: "500 g",
    imageUrl: null,
  },
  {
    barcode: "2000000000039",
    name: "Clover honey",
    brand: "Sample Pantry",
    size: "500 g",
    imageUrl: null,
  },
  {
    barcode: "2000000000046",
    name: "Peanut butter",
    brand: "Sample Pantry",
    size: "375 g",
    imageUrl: null,
  },
  {
    barcode: "2000000000053",
    name: "Strawberry jam",
    brand: "Sample Pantry",
    size: "320 g",
    imageUrl: null,
  },
  {
    barcode: "2000000000060",
    name: "Pasta spirals",
    brand: "Sample Pantry",
    size: "500 g",
    imageUrl: null,
  },
  {
    barcode: "2000000000077",
    name: "Tomato paste",
    brand: "Sample Pantry",
    size: "400 g",
    imageUrl: null,
  },
  {
    barcode: "2000000000084",
    name: "Green olives",
    brand: "Sample Pantry",
    size: "350 g",
    imageUrl: null,
  },
  {
    barcode: "2000000000091",
    name: "Jasmine rice",
    brand: "Sample Pantry",
    size: "1 kg",
    imageUrl: null,
  },
  {
    barcode: "2000000000107",
    name: "Salted crackers",
    brand: "Sample Snacks",
    size: "200 g",
    imageUrl: null,
  },
  {
    barcode: "2000000000114",
    name: "Potato chips",
    brand: "Sample Snacks",
    size: "150 g",
    imageUrl: null,
  },
  {
    barcode: "2000000000121",
    name: "Dark chocolate",
    brand: "Sample Snacks",
    size: "180 g",
    imageUrl: null,
  },
  {
    barcode: "2000000000138",
    name: "Sparkling water",
    brand: "Sample Drinks",
    size: "1.5 L",
    imageUrl: null,
  },
  {
    barcode: "2000000000145",
    name: "Orange juice",
    brand: "Sample Drinks",
    size: "1 L",
    imageUrl: null,
  },
  {
    barcode: "2000000000152",
    name: "Dishwashing liquid",
    brand: "Sample Home",
    size: "500 ml",
    imageUrl: null,
  },
  {
    barcode: "2000000000169",
    name: "Laundry powder",
    brand: "Sample Home",
    size: "1 kg",
    imageUrl: null,
  },
  {
    barcode: "2000000000176",
    name: "Paper towels",
    brand: null,
    size: null,
    imageUrl: null,
  },
  {
    barcode: "2000000000183",
    name: "Frozen peas",
    brand: "Sample Frozen",
    size: "1 kg",
    imageUrl: null,
  },
  {
    barcode: "2000000000190",
    name: "Vanilla ice cream",
    brand: "Sample Frozen",
    size: "2 L",
    imageUrl: null,
  },
  {
    barcode: "2000000000206",
    name: "Lemon tea",
    brand: "Sample Drinks",
    size: "50 bags",
    imageUrl: null,
  },
];

//————Location records————
// Values shared by the first record of each product.
const firstRecord = {
  storeId: mockStore.id,
  photoUrls: [],
  updatedBy: "Sam",
  updatedAt: "2026-12-01T09:00:00Z",
};

// Lemon tea has no record, so it shows the "no location yet" case.
export const mockLocationRecords: LocationRecord[] = [
  {
    ...firstRecord,
    id: "record-1",
    barcode: "2000000000015",
    location: {
      aisle: "1",
      side: "left",
      horizontal: "left",
      vertical: "middle",
    },
  },
  {
    ...firstRecord,
    id: "record-2",
    barcode: "2000000000022",
    location: {
      aisle: "1",
      side: "left",
      horizontal: "centre",
      vertical: "middle",
    },
  },
  {
    ...firstRecord,
    id: "record-3",
    barcode: "2000000000039",
    location: {
      aisle: "1",
      side: "right",
      horizontal: "left",
      vertical: "top",
    },
  },
  {
    ...firstRecord,
    id: "record-4",
    barcode: "2000000000046",
    location: {
      aisle: "1",
      side: "right",
      horizontal: "centre",
      vertical: "top",
    },
  },
  {
    ...firstRecord,
    id: "record-5",
    barcode: "2000000000053",
    location: {
      aisle: "1",
      side: "right",
      horizontal: "right",
      vertical: "top",
    },
  },
  {
    ...firstRecord,
    id: "record-6",
    barcode: "2000000000060",
    location: {
      aisle: "2",
      side: "left",
      horizontal: "left",
      vertical: "middle",
    },
  },
  {
    ...firstRecord,
    id: "record-7",
    barcode: "2000000000077",
    location: {
      aisle: "3",
      side: "right",
      horizontal: "left",
      vertical: "bottom",
    },
  },
  {
    ...firstRecord,
    id: "record-8",
    barcode: "2000000000084",
    location: {
      aisle: "2",
      side: "left",
      horizontal: "right",
      vertical: "middle",
    },
  },
  {
    ...firstRecord,
    id: "record-9",
    barcode: "2000000000091",
    location: {
      aisle: "2",
      side: "right",
      horizontal: "centre",
      vertical: "bottom",
    },
  },
  {
    ...firstRecord,
    id: "record-10",
    barcode: "2000000000107",
    location: { aisle: "3", side: "left", horizontal: "left", vertical: "top" },
  },
  {
    ...firstRecord,
    id: "record-11",
    barcode: "2000000000114",
    location: {
      aisle: "3",
      side: "left",
      horizontal: "centre",
      vertical: "middle",
    },
  },
  {
    ...firstRecord,
    id: "record-12",
    barcode: "2000000000121",
    location: {
      aisle: "3",
      side: "right",
      horizontal: "right",
      vertical: "top",
    },
  },
  {
    ...firstRecord,
    id: "record-13",
    barcode: "2000000000138",
    location: {
      aisle: "4",
      side: "left",
      horizontal: "centre",
      vertical: "bottom",
    },
  },
  {
    ...firstRecord,
    id: "record-14",
    barcode: "2000000000145",
    location: {
      aisle: "4",
      side: "right",
      horizontal: "left",
      vertical: "middle",
    },
  },
  {
    ...firstRecord,
    id: "record-15",
    barcode: "2000000000152",
    location: {
      aisle: "5",
      side: "left",
      horizontal: "left",
      vertical: "middle",
    },
  },
  {
    ...firstRecord,
    id: "record-16",
    barcode: "2000000000169",
    location: {
      aisle: "5",
      side: "left",
      horizontal: "right",
      vertical: "bottom",
    },
  },
  {
    ...firstRecord,
    id: "record-17",
    barcode: "2000000000176",
    location: {
      aisle: "5",
      side: "right",
      horizontal: "centre",
      vertical: "bottom",
    },
  },
  {
    ...firstRecord,
    id: "record-18",
    barcode: "2000000000183",
    location: {
      aisle: "Freezer",
      side: "left",
      horizontal: "left",
      vertical: "middle",
    },
  },
  {
    ...firstRecord,
    id: "record-19",
    barcode: "2000000000190",
    location: {
      aisle: "Freezer",
      side: "right",
      horizontal: "centre",
      vertical: "top",
    },
  },
  // Tomato paste moved, so it has two records.
  {
    ...firstRecord,
    id: "record-20",
    barcode: "2000000000077",
    location: {
      aisle: "2",
      side: "left",
      horizontal: "centre",
      vertical: "middle",
    },
    updatedBy: "Alex",
    updatedAt: "2026-12-15T20:30:00Z",
  },
];
