import { Suspense } from "react";
import { WageOwner } from "./WageOwner";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <WageOwner />
    </Suspense>
  );
}
