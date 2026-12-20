// Dados da empresa em um só lugar. O que está como null fica fora da página até
// ser confirmado com o Acimar (por exemplo, atendimento e início das atividades).

export const empresa = {
  nome: 'Acimar Marins',
  // Enquanto for true, a página não é indexada pelos buscadores. Mude para false ao publicar em domínio próprio.
  previa: true,
  // TROCAR pelo WhatsApp real (formato 55 + DDD + número). Este é um número de teste: nenhuma mensagem chega a uma pessoa.
  whatsapp: '5500000000000',
  cnpj: '52.889.336/0001-50', // cadastro público do MEI (Receita Federal), conferido pelo Samuel
  local: 'Eldorado do Sul, RS', // cidade do cadastro do MEI; o raio de atendimento é o campo abaixo
  atendimento: null, // cidades e raio de atendimento
  inicio: null, // ano de início das atividades
};

// Empresas atendidas. A seção "Empresas atendidas" só aparece quando há itens aqui.
// Inclua uma empresa somente com a confirmação do Acimar e a autorização por escrito
// da própria empresa para exibir o nome. Formato: { nome: 'Nome', servico: 'Refrigeração' }
// (servico é opcional: use o nome de uma das quatro áreas).
export const empresasAtendidas = [];

export const linkWhatsApp = (texto = '') =>
  `https://wa.me/${empresa.whatsapp}${texto ? `?text=${encodeURIComponent(texto)}` : ''}`;

// Nove especialidades organizadas em quatro áreas.
export const areas = [
  {
    id: 'refrigeracao',
    descricao: 'Instalação, manutenção e montagem de sistemas de refrigeração para comércio e indústria, da câmara frigorífica à unidade condensadora.',
    nome: 'Refrigeração',
    icone: 'frio',
    especialidades: ['Refrigeração comercial', 'Refrigeração industrial', 'Montagem de câmaras frigoríficas'],
  },
  {
    id: 'eletrica',
    descricao: 'Instalações e manutenção elétrica, do quadro de distribuição aos circuitos de força e de iluminação.',
    nome: 'Elétrica',
    icone: 'disjuntor',
    especialidades: ['Instalações elétricas', 'Manutenção elétrica'],
  },
  {
    id: 'hidraulica',
    descricao: 'Instalação e manutenção de reservatórios, tubulações, registros e pontos de consumo.',
    nome: 'Hidráulica',
    icone: 'registro',
    especialidades: ['Instalação e manutenção de sistemas hidráulicos'],
  },
  {
    id: 'obras',
    descricao: 'Reformas, construção e serralheria: a estrutura que sustenta cada instalação.',
    nome: 'Obras e estruturas',
    icone: 'perfil',
    especialidades: ['Reformas', 'Construção', 'Serralheria'],
  },
];

export const segmentos = ['Indústria', 'Comércio', 'Residência'];
