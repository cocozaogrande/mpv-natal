export const plans = [
  {
    id: "essencial",
    name: "Essencial",
    price: 27,
    description: "Para colocar sua primeira campanha na rua.",
    features: [
      "12 modelos de arte em PNG",
      "Mensagens prontas em 3 tons",
      "Calendário e calculadora de margem",
      "Campanhas salvas por 12 meses",
    ],
  },
  {
    id: "completo",
    name: "Completo",
    price: 47,
    description: "Mais possibilidades. A mesma simplicidade.",
    features: [
      "Tudo do Essencial",
      "36 variações de arte em PNG",
      "Assistente de textos com IA*",
      "Até 20 adaptações por dia*",
    ],
  },
];
const themes = [
  ["vermelho", "Natal clássico", "#9f2435", "#fff7ed"],
  ["verde", "Verde botânico", "#23493e", "#f3ead6"],
  ["creme", "Elegância natural", "#eee3d2", "#42392f"],
];
const layouts = [
  [
    "presente",
    "Um presente que diz tudo",
    "Encontre o seu próximo presente favorito.",
  ],
  [
    "colecao",
    "Pequenos detalhes. Grandes sorrisos.",
    "Uma seleção especial para o seu Natal.",
  ],
  ["oferta", "Seu Natal começa aqui", "Uma boa escolha para presentear."],
  [
    "convite",
    "Ainda dá tempo de escolher com carinho",
    "Converse com a gente e confira as opções.",
  ],
];
export const templates = themes.flatMap(([theme, name, bg, fg]) =>
  layouts.flatMap(([layout, title, subtitle]) =>
    ["quadrado", "story", "retrato"].map((format, i) => ({
      id: `${theme}-${layout}-${format}`,
      theme,
      name: `${name} · ${layout}`,
      bg,
      fg,
      layout,
      title,
      subtitle,
      format,
      premium: i !== 0,
    })),
  ),
);
export const sequences = [
  {
    id: "abertura",
    name: "Apresentar a coleção",
    description: "Comece com uma seleção que facilite a escolha.",
    text: "Olá! A seleção de Natal da {loja} chegou. Separei {produto} por {preco}. Quer conhecer as opções e escolher um presente com calma?",
  },
  {
    id: "interesse",
    name: "Retomar uma conversa",
    description: "Para quem já demonstrou interesse.",
    text: "Oi! Você comentou sobre {produto} e lembrei de te avisar: posso conferir as opções disponíveis para você. Na {loja}, está por {preco}. Quer que eu te envie os detalhes?",
  },
  {
    id: "presente",
    name: "Ajudar a escolher",
    description: "Tire a dúvida antes de falar do preço.",
    text: "Ainda escolhendo um presente? Me conta para quem é e qual valor você tem em mente. Aqui na {loja}, temos {produto} por {preco} e posso te ajudar a decidir.",
  },
  {
    id: "retirada",
    name: "Combinar a entrega",
    description: "Confirme prazos reais antes de enviar.",
    text: "Olá! Quer garantir {produto} para o Natal? Fale com a {loja} para consultar disponibilidade e combinar retirada ou entrega. O valor é {preco}.",
  },
  {
    id: "agradecer",
    name: "Agradecer a compra",
    description: "Um cuidado que continua depois da venda.",
    text: "Obrigada por escolher a {loja} para fazer parte do seu Natal! Espero que seu presente leve um sorriso a quem receber. Se precisar de algo, é só me chamar.",
  },
  {
    id: "status",
    name: "Publicar no status",
    description: "Uma vitrine curta para quem acompanha você.",
    text: "Presentes com carinho têm lugar aqui. {produto} por {preco} na {loja}. Me chame para conhecer os detalhes e conferir disponibilidade.",
  },
];
export const calendar = [
  [
    "12",
    "Escolha sua oferta",
    "Selecione um produto, confira estoque e calcule sua margem.",
  ],
  ["13", "Prepare a vitrine", "Crie a arte principal e uma versão de story."],
  [
    "14",
    "Apresente sua seleção",
    "Publique sua seleção e explique para quem cada produto combina.",
  ],
  [
    "15",
    "Mostre os detalhes",
    "Grave detalhes reais do produto, embalagem e acabamento.",
  ],
  [
    "16",
    "Responda às dúvidas",
    "Esclareça formas de pagamento e condições de entrega.",
  ],
  ["17", "Ajude a escolher", "Ofereça opções por faixa de preço."],
  [
    "18",
    "Retome conversas",
    "Fale apenas com quem já mostrou interesse ou autorizou contato.",
  ],
  ["19", "Mostre a embalagem", "Mostre como o presente será entregue."],
  [
    "20",
    "Confirme os prazos",
    "Atualize seu prazo real de entrega e retirada.",
  ],
  [
    "21",
    "Destaque a retirada",
    "Se disponível, explique como retirar o pedido.",
  ],
  [
    "22",
    "Revise o estoque",
    "Divulgue somente o que você ainda consegue entregar.",
  ],
  [
    "23",
    "Últimas combinações",
    "Confirme os horários de atendimento com clareza.",
  ],
  [
    "24",
    "Agradeça",
    "Agradeça clientes e informe os horários de funcionamento.",
  ],
].map(([day, title, task]) => ({ day, title, task }));
export function draftCopy({
  store,
  product,
  price,
  tone = "acolhedor",
  objective = "apresentar",
}) {
  const greetings = {
    acolhedor: "Um presente escolhido com carinho faz toda a diferença.",
    direto: "Sua próxima ideia de presente está aqui.",
    elegante: "Detalhes que transformam o gesto de presentear.",
  };
  const priceText = Number(price).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
  return {
    headline:
      objective === "retomar"
        ? "Ainda pensando no presente?"
        : objective === "agradecer"
          ? "Obrigada por fazer parte do nosso Natal"
          : "Um Natal com a sua escolha",
    caption: `${greetings[tone]} ${product} por ${priceText} na ${store}. Fale com a gente para conferir disponibilidade e condições de entrega.`,
    whatsapp:
      objective === "agradecer"
        ? `Obrigada por escolher a ${store}! Espero que ${product} torne este Natal ainda mais especial. Se precisar de algo, estou por aqui.`
        : `Olá! ${objective === "retomar" ? "Lembrei da nossa conversa e vim te mostrar" : "Separei uma ideia para o seu Natal:"} ${product}, por ${priceText}, na ${store}. Quer que eu te conte os detalhes?`,
    cta: "Me chame para saber mais",
  };
}
