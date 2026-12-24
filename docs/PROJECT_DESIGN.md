# WhereIsIt Project Design

This document defines the intended product. It does not report progress.

## 1. Purpose and users

WhereIsIt is a fast, single-purpose phone tool for shelf-stocking staff in one
store. The user usually has a product in hand and needs to know where it goes.
Location data is contributed and kept up to date by the users themselves.

## 2. Core flow

1. Scan a barcode to see the product's location. No sign-in is needed.
2. If there is no record, a signed-in user adds the location.
3. If there is a record, any signed-in user can update it.

Typing the barcode is the fallback when a scan fails.

## 3. Location

Each product has one regular location in the store.

| Part                | Values                                                             |
| ------------------- | ------------------------------------------------------------------ |
| Aisle               | A name from the store's aisle list, such as `3` or `Freezer`       |
| Side                | Left or right, seen when walking in from the entrance              |
| Horizontal position | Left, centre or right part of the whole shelf, seen when facing it |
| Vertical position   | Top, middle or bottom                                              |

The location is deliberately approximate. It leads the user to the right part of
a shelf, and the photos help them find the exact place.

Users choose every part by tapping. Each update is stored as a new record with
its user and time, so mistakes can be corrected.

## 4. Product details

- A new barcode is looked up in the app's own products first, then in an open
  product database.
- Name, brand, size and image are filled in where available, so the user enters
  only the location.
- If nothing is found, the user types the name once and it is saved for everyone.
- Users can correct a wrong name.

## 5. Pages

**Home page:** a large button that opens the scan page, typed entry, and sample
barcodes for visitors without a product in hand.

**Scan page:** the camera opens only here, after the user chooses to scan. "Scan
next" on the result page returns straight to it.

**Result page, in this order:**

1. Location text.
2. Store map with a marker calculated from the saved aisle, side and horizontal
   position.
3. Up to three optional photos of the product with its neighbours, which help the
   next user recognise the area.

When a location changes, its old photos are no longer shown. Photos must not
include people.

**Add or update page:** tap selection of the location, with the map marker
following the choice.

A bottom navigation bar with Home and Scan is shown on every page.

The layout is designed for phones. Wide screens show the same layout, centred at
a limited width.

### Visual style

- Purple is used for the location card, main buttons and selected options.
- Coral is used only for the marker on the store map.
- The light theme has a pale purple background. The dark theme has a neutral dark
  background with light purple.
- Cards, buttons and photos share 8 px corners.
- Main controls are at least 44 px high.
- The aisle name is the largest text on the result page.

## 6. Offline use

Saved locations and the map work without a signal. Changes made offline are
queued and sent when the app is open and online again.

## 7. Build order

1. Frontend with invented data: foundation, app shell, data layer, scanning,
   result page, then adding and updating.
2. Backend, database and real sign-in.
3. Photo uploads.
4. Offline lookup, then queued updates.
5. Public deployment.

## 8. Outside the first version

- Points, rankings, ratings and automatic indoor positioning are not planned.
- User roles, more stores and customer access may be considered after the core
  flow works in one store.
- Temporary promotional locations may be added later as a separate feature.

## 9. Demonstration data

The store, layout, products and images are all invented. The project does not use
a real store's information.
