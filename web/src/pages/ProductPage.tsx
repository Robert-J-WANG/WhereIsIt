import { useEffect } from "react";
import { Link, useParams } from "react-router";

import { Button } from "@/components/ui/button";

// Shows where one product goes. The barcode comes from the URL.
export function ProductPage() {
  const { barcode } = useParams();

  useEffect(() => {
    document.title = "Product location | WhereIsIt";
  }, []);

  return (
    <section>
      <p className="text-sm text-muted-foreground">{barcode}</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">
        Product location
      </h1>
      <div className="mt-6 grid gap-2">
        <Button asChild className="h-11">
          <Link to="/scan">Scan next</Link>
        </Button>
        <Button asChild className="h-11" variant="outline">
          <Link to={`/products/${barcode}/edit`}>Update location</Link>
        </Button>
      </div>
    </section>
  );
}
