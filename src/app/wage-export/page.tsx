import { Suspense } from "react";
import { WageExport } from "./WageExport";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <WageExport />
    </Suspense>
  );
}
