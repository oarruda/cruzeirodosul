export type Cupcake = {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  imageUrl: string;
  imageHint: string;
};

export type CartItem = {
  cupcake: Cupcake;
  quantity: number;
};
