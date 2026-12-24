import { useCallback, useEffect, useState, type SubmitEvent } from "react";
import { Link, useNavigate } from "react-router";

import { BarcodeScanner } from "@/components/BarcodeScanner";
import { Button } from "@/components/ui/button";
import { barcodeSchema } from "@/data/contracts";

//————Sample products————
// Shortcuts for visitors who do not have a product in hand.
const sampleProducts = [
  { name: "Tomato paste", barcode: "2000000000077" },
  { name: "Vanilla ice cream", barcode: "2000000000190" },
  { name: "Lemon tea", barcode: "2000000000206" },
];

//————Page————
export function ScanPage() {
  const navigate = useNavigate();
  const [barcode, setBarcode] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "WhereIsIt";
  }, []);

  //————Open the product page————
  // Scanning and typing both end here.
  // useCallback keeps the same function, so typing does not restart the camera.
  const openProduct = useCallback(
    (value: string) => {
      // A 12-digit barcode is the same number as 13 digits starting with 0.
      const fullBarcode = value.length === 12 ? "0" + value : value;

      navigate(`/products/${fullBarcode}`);
    },
    [navigate],
  );

  //————Typed barcode————
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    // 1. Remove spaces, which are often printed between the digits, and check.
    const result = barcodeSchema.safeParse(barcode.replaceAll(" ", ""));

    // 2. Stop and explain when the number is not valid.
    if (!result.success) {
      setError("Enter 8, 12 or 13 digits.");
      return;
    }

    // 3. Continue in the same way as a scan.
    openProduct(result.data);
  }

  //————Page output————
  return (
    <div className="grid gap-6">
      <h1 className="text-2xl font-semibold tracking-tight">Scan a barcode</h1>

      {/*————1. Scan with the camera————*/}
      <BarcodeScanner onDetected={openProduct} />

      {/*————2. Type the number when a scan fails————*/}
      <form onSubmit={handleSubmit}>
        <label className="text-sm text-muted-foreground" htmlFor="barcode">
          Barcode will not scan?
        </label>
        <div className="mt-2 flex gap-2">
          <input
            autoComplete="off"
            className="h-11 min-w-0 flex-1 rounded-lg border border-input bg-card px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            id="barcode"
            inputMode="numeric"
            onChange={(event) => {
              setBarcode(event.target.value);
              setError("");
            }}
            placeholder="Type the number"
            value={barcode}
          />
          <Button className="h-11 px-5" type="submit">
            Find
          </Button>
        </div>
        {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
      </form>

      {/*————3. Open a sample product————*/}
      <section>
        <h2 className="text-sm text-muted-foreground">Try a sample</h2>
        <div className="mt-2 grid gap-2">
          {sampleProducts.map((product) => (
            <Button
              asChild
              className="h-11"
              key={product.barcode}
              variant="outline"
            >
              <Link to={`/products/${product.barcode}`}>{product.name}</Link>
            </Button>
          ))}
        </div>
      </section>
    </div>
  );
}
