"use client";

import { useCounterStore } from "@/store/counter.store";

export default function Counter() {
  const count = useCounterStore((state) => state.count);

  return (
    <h2 className="text-xl">
      Contador: {count}
    </h2>
  );
}