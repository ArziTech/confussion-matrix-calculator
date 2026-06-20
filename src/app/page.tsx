import { Calculator } from "@/components/Calculator";

import { Suspense } from "react";

export default function Home() {
  return (
    <Suspense fallback={null}>
      <Calculator />
    </Suspense>
  );
}
