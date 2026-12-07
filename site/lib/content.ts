export const chapters = [
  { id: "inicio", label: "O primeiro olhar", time: 0 },
  { id: "frango", label: "Frango Crocante", time: 1.8 },
  { id: "camadas", label: "Oficina Brasa", time: 3.05 },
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
  {
    id: "onion-rings",
    name: "Onion Rings Burger",
    category: "Crocância em outra camada",
    image: "/media/workshop/onion-rings-poster.png",
    alt: "Hambúrguer bovino com onion rings, cheddar e bacon sobre a tábua de madeira",
    facts: ["Carne bovina", "Onion rings crocantes", "Cheddar e bacon"],
    ingredients: "Pão, carne bovina, onion rings, queijo cheddar e bacon.",
  },
] as const;

// Dados comerciais reais entram aqui quando forem fornecidos pelo restaurante.
export const restaurant = {
  name: "Brasa Burger",
  mapsUrl: "https://www.google.com/maps/place/Braza+House+Burger/@-2.4929149,-44.2643119,17z/data=!3m1!4b1!4m6!3m5!1s0x7f68d0079c3df39:0x59f7542f8df63c21!8m2!3d-2.4929149!4d-44.2643119!16s%2Fg%2F11p2ly7mdy?hl=pt&entry=ttu&g_ep=EgoyMDI2MTIwMi4wIKXMDSoASAFQAw%3D%3D",
  address: null,
  openingHours: null,
  phone: null,
} as const;
