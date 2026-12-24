import { z } from "zod";

//————Barcode————
// Barcodes are text because they can start with zero.
export const barcodeSchema = z.string().regex(/^(\d{8}|\d{12,13})$/);

//————Store————
// Aisles are listed from left to right as they appear on the store map.
export const storeSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  aisles: z.array(z.string().min(1)).min(1),
});

export type Store = z.infer<typeof storeSchema>;

//————Product————
export const productSchema = z.object({
  barcode: barcodeSchema,
  name: z.string().min(1),
  brand: z.string().min(1).nullable(),
  size: z.string().min(1).nullable(),
  imageUrl: z.string().min(1).nullable(),
});

export type Product = z.infer<typeof productSchema>;

//————Location————
// Side is seen when walking in from the entrance.
// Horizontal is the part of the whole shelf, seen when facing it.
export const locationSchema = z.object({
  aisle: z.string().min(1),
  side: z.enum(["left", "right"]),
  horizontal: z.enum(["left", "centre", "right"]),
  vertical: z.enum(["top", "middle", "bottom"]),
});

export type Location = z.infer<typeof locationSchema>;

//————Location record————
// Each update adds a record, so earlier locations are kept.
export const locationRecordSchema = z.object({
  id: z.string().min(1),
  storeId: z.string().min(1),
  barcode: barcodeSchema,
  location: locationSchema,
  photoUrls: z.array(z.string().min(1)).max(3),
  updatedBy: z.string().min(1),
  updatedAt: z.iso.datetime(),
});

export type LocationRecord = z.infer<typeof locationRecordSchema>;

//————Product with its current location————
// currentLocation is null when nobody has added a location yet.
export const productWithLocationSchema = productSchema.extend({
  currentLocation: locationRecordSchema.nullable(),
});

export type ProductWithLocation = z.infer<typeof productWithLocationSchema>;
