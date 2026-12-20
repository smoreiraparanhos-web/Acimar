// Ponto de entrada: cada módulo procura o próprio elemento e só age se ele existir.
import { iniciarMenu } from './menu.js';
import { iniciarRaio } from './raio.js';
import { iniciarMovimento } from './movimento.js';
import { iniciarPilares } from './pilares.js';
import { iniciarContato } from './contato.js';
import { iniciarRevelar } from './revelar.js';
import { iniciarDiagnostico } from './diagnostico.js';
import { iniciarCorte } from './corte.js';
import { iniciarFio } from './fio.js';
import { iniciarCircuitos } from './circuitos.js';

iniciarMenu();
iniciarRaio();
iniciarMovimento();
iniciarPilares();
iniciarContato();
iniciarRevelar();
iniciarDiagnostico();
iniciarCorte();
iniciarFio();
iniciarCircuitos();

// Confirma ao script do <head> que os módulos foram executados.
document.documentElement.setAttribute('data-modulos', '');
