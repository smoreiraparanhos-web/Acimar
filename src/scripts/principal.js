// Ponto de entrada: cada módulo procura o próprio elemento e só age se ele existir.
import { iniciarMenu } from './menu.js';
import { iniciarMontagem } from './montagem.js';
import { iniciarPilares } from './pilares.js';
import { iniciarOrcamento } from './orcamento.js';
import { iniciarRevelar } from './revelar.js';

iniciarMenu();
iniciarMontagem();
iniciarPilares();
iniciarOrcamento();
iniciarRevelar();

// Confirma ao script do <head> que os módulos foram executados.
document.documentElement.setAttribute('data-modulos', '');
