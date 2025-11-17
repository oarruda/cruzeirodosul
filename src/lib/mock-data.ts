import type { Cupcake } from "@/types";

let cupcakes: Cupcake[] = [
  {
    id: "vanilla-delight-1",
    name: "Vanilla Delight",
    description: "A classic vanilla cupcake with rainbow sprinkles.",
    price: 3.5,
    stock: 20,
    imageUrl: "https://picsum.photos/seed/1/400/400",
    imageHint: "vanilla cupcake"
  },
  {
    id: "chocolate-dream-2",
    name: "Chocolate Dream",
    description: "Rich dark chocolate cupcake with a creamy fudge frosting.",
    price: 3.75,
    stock: 15,
    imageUrl: "https://picsum.photos/seed/2/400/400",
    imageHint: "chocolate cupcake"
  },
  {
    id: "red-velvet-romance-3",
    name: "Red Velvet Romance",
    description: "A southern classic with cream cheese frosting.",
    price: 4.0,
    stock: 12,
    imageUrl: "https://picsum.photos/seed/3/400/400",
    imageHint: "red velvet"
  },
  {
    id: "strawberry-bliss-4",
    name: "Strawberry Bliss",
    description: "Fresh strawberry cupcake with a light, fruity frosting.",
    price: 3.75,
    stock: 18,
    imageUrl: "https://picsum.photos/seed/4/400/400",
    imageHint: "strawberry cupcake"
  },
  {
    id: "lemon-zest-5",
    name: "Lemon Zest",
    description: "Tangy lemon cupcake with a sweet citrus glaze.",
    price: 3.5,
    stock: 22,
    imageUrl: "https://picsum.photos/seed/5/400/400",
    imageHint: "lemon cupcake"
  },
  {
    id: "blueberry-burst-6",
    name: "Blueberry Burst",
    description: "Bursting with fresh blueberries and a hint of vanilla.",
    price: 3.75,
    stock: 10,
    imageUrl: "https://picsum.photos/seed/6/400/400",
    imageHint: "blueberry cupcake"
  },
  {
    id: "rainbow-surprise-7",
    name: "Rainbow Surprise",
    description: "A colorful cupcake with a funfetti-filled center.",
    price: 4.25,
    stock: 25,
    imageUrl: "https://picsum.photos/seed/7/400/400",
    imageHint: "rainbow cupcake"
  },
  {
    id: "caramel-craze-8",
    name: "Caramel Craze",
    description: "Sweet caramel cupcake drizzled with more caramel.",
    price: 4.0,
    stock: 8,
    imageUrl: "https://picsum.photos/seed/8/400/400",
    imageHint: "caramel cupcake"
  },
];

// Simulate database latency
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export async function getCupcakes(): Promise<Cupcake[]> {
  await delay(200);
  return cupcakes;
}

export async function getCupcakeById(id: string): Promise<Cupcake | undefined> {
  await delay(100);
  return cupcakes.find(c => c.id === id);
}

export async function addCupcake(cupcakeData: Omit<Cupcake, 'id'>): Promise<Cupcake> {
  await delay(300);
  const newCupcake: Cupcake = {
    ...cupcakeData,
    id: `${cupcakeData.name.toLowerCase().replace(/\s+/g, '-')}-${Math.random().toString(36).substr(2, 5)}`,
  };
  cupcakes.push(newCupcake);
  return newCupcake;
}

export async function updateCupcake(id: string, updates: Partial<Cupcake>): Promise<Cupcake | undefined> {
  await delay(300);
  const index = cupcakes.findIndex(c => c.id === id);
  if (index !== -1) {
    cupcakes[index] = { ...cupcakes[index], ...updates };
    return cupcakes[index];
  }
  return undefined;
}

export async function deleteCupcake(id: string): Promise<boolean> {
  await delay(300);
  const initialLength = cupcakes.length;
  cupcakes = cupcakes.filter(c => c.id !== id);
  return cupcakes.length < initialLength;
}

export async function placeOrder(order: any): Promise<void> {
    await delay(500);
    console.log("--- New Order Received ---");
    console.log("Customer:", order.customer);
    console.log("Items:");
    order.items.forEach((item: any) => {
        console.log(`- ${item.cupcake.name} x ${item.quantity} @ $${item.cupcake.price.toFixed(2)} each`);
    });
    console.log("Total:", `$${order.total.toFixed(2)}`);
    console.log("--- Email sent to shop owner ---");
    
    // Simulate stock reduction
    for (const item of order.items) {
        const cupcake = await getCupcakeById(item.cupcake.id);
        if (cupcake) {
            await updateCupcake(item.cupcake.id, { stock: cupcake.stock - item.quantity });
        }
    }
}
