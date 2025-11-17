"use client";

import { CupcakeCard } from "@/components/CupcakeCard";
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase";
import { collection } from "firebase/firestore";
import type { Cupcake } from "@/types";
import { useStoreSettings } from "@/hooks/use-store-settings";

export default function Home() {
  const { firestore } = useFirebase();
  const cupcakesCollection = useMemoFirebase(
    () => (firestore ? collection(firestore, "cupcakes") : null),
    [firestore]
  );
  const { data: cupcakes, isLoading } = useCollection<Cupcake>(cupcakesCollection);
  const { settings } = useStoreSettings();

  return (
    <div className="container mx-auto px-4 py-8">
      <header className="text-center mb-12">
        <h1 
          className="font-headline text-5xl font-bold mb-2"
          style={{ color: settings.bodyTextColor || '#000000' }}
        >
          {settings.homeTitle || 'Nossos Deliciosos Cupcakes'}
        </h1>
        <p 
          className="text-lg"
          style={{ color: settings.bodyTextColor || '#000000' }}
        >
          {settings.homeSubtitle || 'Feitos com amor, entregues com carinho.'}
        </p>
      </header>
      {isLoading && (
         <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="flex flex-col space-y-3">
                    <div className="h-64 bg-muted rounded-lg animate-pulse"></div>
                    <div className="space-y-2">
                        <div className="h-6 bg-muted rounded w-3/4 animate-pulse"></div>
                        <div className="h-4 bg-muted rounded w-1/4 animate-pulse"></div>
                        <div className="h-12 bg-muted rounded animate-pulse"></div>
                    </div>
                </div>
            ))}
        </div>
      )}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
        {cupcakes?.map((cupcake) => (
          <CupcakeCard key={cupcake.id} cupcake={cupcake} />
        ))}
      </div>
    </div>
  );
}
