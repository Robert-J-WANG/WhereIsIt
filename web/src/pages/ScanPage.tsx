import { useEffect } from "react";

export function ScanPage() {
  useEffect(() => {
    document.title = "WhereIsIt";
  }, []);

  return (
    <section>
      <h1 className="text-2xl font-semibold tracking-tight">Scan a barcode</h1>
      <p className="mt-2 text-muted-foreground">
        Find where a product goes in the store.
      </p>
    </section>
  );
}
