import { useCallback, useEffect } from "react";
import { Link, useNavigate } from "react-router";

import { BarcodeScanner } from "@/components/BarcodeScanner";
import { Button } from "@/components/ui/button";

// Opens the camera straight away, because the user has already chosen to scan.
export function ScanPage() {
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Scan a barcode | WhereIsIt";
  }, []);

  // useCallback keeps the same function, so the camera does not restart.
  const openProduct = useCallback(
    (barcode: string) => {
      navigate(`/products/${barcode}`);
    },
    [navigate],
  );

  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Scan a barcode
        </h1>
        <p className="mt-1 text-muted-foreground">
          Point the camera at the barcode.
        </p>
      </div>

      <BarcodeScanner onDetected={openProduct} />

      <Button asChild className="h-11" variant="outline">
        <Link to="/">Type the number instead</Link>
      </Button>
    </div>
  );
}
