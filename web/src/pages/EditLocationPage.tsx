import { useEffect } from "react";
import { Link, useParams } from "react-router";

import { Button } from "@/components/ui/button";

// Changes the location of one product. The barcode comes from the URL.
export function EditLocationPage() {
  const { barcode } = useParams();

  useEffect(() => {
    document.title = "Update location | WhereIsIt";
  }, []);

  return (
    <section>
      <p className="text-sm text-muted-foreground">{barcode}</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">
        Update location
      </h1>
      <div className="mt-6 grid gap-2">
        <Button asChild className="h-11" variant="outline">
          <Link to={`/products/${barcode}`}>Cancel</Link>
        </Button>
      </div>
    </section>
  );
}
