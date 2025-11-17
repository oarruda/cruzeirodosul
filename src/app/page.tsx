import { CupcakeCard } from "@/components/CupcakeCard";
import { getCupcakes } from "@/lib/mock-data";

export default async function Home() {
  const cupcakes = await getCupcakes();

  return (
    <div className="container mx-auto px-4 py-8">
      <header className="text-center mb-12">
        <h1 className="font-headline text-5xl font-bold text-primary mb-2">
          Our Delicious Cupcakes
        </h1>
        <p className="text-lg text-muted-foreground">
          Baked with love, delivered with a smile.
        </p>
      </header>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
        {cupcakes.map((cupcake) => (
          <CupcakeCard key={cupcake.id} cupcake={cupcake} />
        ))}
      </div>
    </div>
  );
}
