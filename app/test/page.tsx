import { Suspense } from "react";
import { TestRunner } from "@/components/test/TestRunner";

export default function TestPage() {
  return (
    <Suspense>
      <TestRunner />
    </Suspense>
  );
}
