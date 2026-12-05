export const chapters = [
  { id: "inicio", label: "O primeiro olhar", time: 0 },
  { id: "frango", label: "Frango Crocante", time: 1.8 },
  { id: "camadas", label: "Sabor em camadas", time: 3.05 },
  { id: "encontro", label: "A combinação", time: 4.6 },
  { id: "cardapio", label: "Seu próximo favorito", time: 5.8 },
  { id: "a-brasa", label: "O encontro dos sabores", time: 7.5 },
  { id: "experimente", label: "Deu fome?", time: 10 },
] as const;

export const products = [
  {
    id: "frango-crocante",
    name: "Frango Crocante",
    category: "O protagonista",
    image: "/media/frango-poster.webp",
    alt: "Hambúrguer de frango empanado, bacon, cheddar e vegetais sobre uma tábua de madeira",
    facts: ["Frango empanado", "Bacon e cheddar", "Alface, tomate e cebola"],
    ingredients: "Pão, frango empanado, bacon, cheddar, cebola roxa, tomate e alface.",
  },
  {
    id: "bovino-cheddar",
    name: "Bovino com Cheddar",
    category: "Outra boa escolha",
    image: "/media/bovino-poster.webp",
    alt: "Hambúrguer bovino com cheddar e vegetais, sem bacon, sobre uma tábua de madeira",
    facts: ["Carne bovina", "Cheddar derretido", "Uma receita sem bacon"],
    ingredients: "Pão, carne bovina, cheddar, cebola roxa, tomate e alface. Sem bacon.",
  },
] as const;

// Dados comerciais reais entram aqui quando forem fornecidos pelo restaurante.
export const restaurant = {
  name: "Brasa Burger",
  address: null,
  openingHours: null,
  phone: null,
} as const;
