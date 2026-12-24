import { useEffect, useState, type SubmitEvent } from "react";
import { ArrowRight } from "lucide-react";
import { Link, useNavigate } from "react-router";

import { Button } from "@/components/ui/button";
import { barcodeSchema } from "@/data/contracts";

//————Page data————
// Widths in pixels of the bars drawn on the scan card. Decoration only.
const barWidths = [4, 2, 7, 2, 4, 8, 2, 5, 2, 8, 4, 2, 6, 2, 8, 3, 6, 2, 4, 8];

// Shortcuts for visitors who do not have a product in hand.
const sampleProducts = [
  { name: "Tomato paste", barcode: "2000000000077" },
  { name: "Vanilla ice cream", barcode: "2000000000190" },
  { name: "Lemon tea", barcode: "2000000000206" },
];

//————Page————
// Explains the app and lets the user choose how to find a product.
// The camera is not used here, so the browser does not ask for access yet.
export function HomePage() {
  const navigate = useNavigate();
  const [barcode, setBarcode] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "WhereIsIt";
  }, []);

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

    // 3. Add the leading zero to 12 digits, because a scan reads it as 13.
    const fullBarcode =
      result.data.length === 12 ? "0" + result.data : result.data;

    navigate(`/products/${fullBarcode}`);
  }

  //————Page output————
  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Where does it go?
        </h1>
        <p className="mt-1 text-muted-foreground">
          Scan a product to find its shelf.
        </p>
      </div>

      {/*————1. Scan with the camera————*/}
      <Link
        className="grid gap-4 rounded-lg bg-primary px-4 pt-6 pb-4 text-primary-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        to="/scan"
      >
        <span aria-hidden="true" className="flex h-16 justify-center gap-1">
          {barWidths.map((width, index) => (
            <span className="bg-current" key={index} style={{ width }} />
          ))}
        </span>
        <span className="flex items-center justify-center gap-2 font-medium">
          Scan barcode
          <ArrowRight aria-hidden="true" className="size-4" />
        </span>
      </Link>

      {/*————2. Type the number————*/}
      <form onSubmit={handleSubmit}>
        <label className="text-sm text-muted-foreground" htmlFor="barcode">
          Or type the number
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
            placeholder="Barcode"
            value={barcode}
          />
          <Button className="h-11 px-5" type="submit" variant="outline">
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
