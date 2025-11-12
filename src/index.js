import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';
import Swal from 'sweetalert2';
import '../dist/public/css/main.css';

document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('expr');
  const genBtn = document.getElementById('gen');
  const historyBox = document.getElementById('history');
  const clearHistoryBtn = document.getElementById('clearHistory');
  const modeSelect = document.getElementById('mode');
  const resultMain = document.getElementById('resultMain');
  const generatedList = document.getElementById('generatedList');

  // Limpiar historial
  clearHistoryBtn.addEventListener('click', () => {
    historyBox.innerHTML = '';
  });

  // Función principal
  genBtn.addEventListener('click', () => {
    const expr = input.value.trim();
    const mode = modeSelect.value;

    if (expr === '') {
      Swal.fire({
        icon: 'warning',
        title: 'Campo vacío',
        text: 'Por favor ingresa una operación matemática.',
      });
      return;
    }

    try {
      // Función para generar pasos intermedios
      function procesar(expresion) {
        let temp = 1;
        let pasos = "";

        // Procesar paréntesis
        while (expresion.includes("(")) {
          const match = /\([^()]+\)/.exec(expresion);
          if (!match) break;
          const dentro = match[0].slice(1, -1);
          const resDentro = procesar(dentro);
          expresion = expresion.replace(match[0], resDentro.reemplazo);
          pasos += resDentro.pasos;
        }

        // Divisiones
        while (/[0-9.]+\/[0-9.]+/.test(expresion)) {
          const match = /([0-9.]+)\/([0-9.]+)/.exec(expresion);
          if (!match) break;
          const [_, izq, der] = match;
          const t = `t${temp++}`;
          pasos += `${t} = ${izq} / ${der}\n`;
          expresion = expresion.replace(match[0], t);
        }

        // Multiplicaciones
        while (/\*/.test(expresion)) {
          const match = /([0-9.]+|\bt\d+\b)\*([0-9.]+|\bt\d+\b)/.exec(expresion);
          if (!match) break;
          const [_, izq, der] = match;
          const t = `t${temp++}`;
          pasos += `${t} = ${izq} * ${der}\n`;
          expresion = expresion.replace(match[0], t);
        }

        // Sumas y restas
        while (/[\+\-]/.test(expresion)) {
          const match = /([0-9.]+|\bt\d+\b)([\+\-])([0-9.]+|\bt\d+\b)/.exec(expresion);
          if (!match) break;
          const [_, izq, op, der] = match;
          const t = `t${temp++}`;
          pasos += `${t} = ${izq} ${op} ${der}\n`;
          expresion = expresion.replace(match[0], t);
        }

        return { reemplazo: expresion, pasos };
      }

      // Generar según el modo seleccionado
      let salida = "";
      let resultadoFinal = 0;

      const generarBloque = (titulo, expresion) => {
        const res = procesar(expresion);
        const resultado = eval(expresion);
        return `
• ${titulo}
------------------------
${res.pasos}r = ${res.reemplazo}

Resultado: ${resultado}\n
`;
      };

      if (mode === 'triplo') {
        const expresionFinal = `(${expr})*3`;
        salida = generarBloque("TRIPLO", expresionFinal);
        resultadoFinal = eval(expresionFinal);
      } 
      else if (mode === 'cuadruplo') {
        const expresionFinal = `(${expr})*4`;
        salida = generarBloque("CUÁDRUPLO", expresionFinal);
        resultadoFinal = eval(expresionFinal);
      } 
      else if (mode === 'ambos') {
        const expresionTriplo = `(${expr})*3`;
        const expresionCuadruplo = `(${expr})*4`;
        salida = 
          generarBloque("TRIPLO", expresionTriplo) + 
          generarBloque("CUÁDRUPLO", expresionCuadruplo);
        resultadoFinal = `3x: ${eval(expresionTriplo)}, 4x: ${eval(expresionCuadruplo)}`;
      }

      // Mostrar en pantalla
      generatedList.textContent = salida.trim();
      resultMain.textContent = resultadoFinal;

      // Guardar historial
      const item = document.createElement('div');
      item.textContent = `${mode.toUpperCase()} → ${expr}`;
      item.className = 'border-bottom py-1 small';
      historyBox.prepend(item);

    } catch (error) {
      Swal.fire({
        icon: 'error',
        title: 'Error de operación',
        text: 'Verifica que la expresión sea válida. Ejemplo: 2*(3+4/2)',
      });
    }
  });
});
