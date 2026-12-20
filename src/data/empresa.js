// Dados da empresa em um só lugar. Tudo o que está como null aparece no site
// como "A confirmar" até a conversa com o Acimar (21/12).

export const empresa = {
  nome: 'Acimar Marins',
  // Enquanto for true: faixa de prévia no topo e noindex em todas as páginas.
  previa: true,
  // Número de teste (DDD 00 não existe): nenhuma mensagem chega a uma pessoa real.
  whatsapp: '5500000000000',
  cnpj: '52.889.336/0001-50', // cadastro público do MEI (Receita Federal), conferido pelo Samuel
  local: 'Eldorado do Sul, RS', // cidade do cadastro do MEI; o raio de atendimento é o campo abaixo
  atendimento: null, // cidades e raio de atendimento
  inicio: null, // ano de início das atividades
};

export const linkWhatsApp = (texto = '') =>
  `https://wa.me/${empresa.whatsapp}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`;

// Nove especialidades organizadas em quatro áreas.
export const areas = [
  {
    id: 'refrigeracao',
    nome: 'Refrigeração',
    icone: 'frio',
    especialidades: ['Refrigeração comercial', 'Refrigeração industrial', 'Montagem de câmaras frigoríficas'],
  },
  {
    id: 'eletrica',
    nome: 'Elétrica',
    icone: 'disjuntor',
    especialidades: ['Instalações elétricas', 'Manutenção elétrica'],
  },
  {
    id: 'hidraulica',
    nome: 'Hidráulica',
    icone: 'registro',
    especialidades: ['Instalação e manutenção de sistemas hidráulicos'],
  },
  {
    id: 'obras',
    nome: 'Obras e estruturas',
    icone: 'perfil',
    especialidades: ['Reformas', 'Construção', 'Serralheria'],
  },
];

export const segmentos = ['Indústria', 'Comércio', 'Residência'];
