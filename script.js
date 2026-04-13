const buttons = document.querySelectorAll("button");
const display = document.getElementById("display");

const operadores = ["+", "-", "*", "/"];

let resetarDisplay = false;

// ================= PORCENTAGEM =================
function tratarPorcentagem(texto) {
  return texto
    .replace(/(\d+\.?\d*)([+\-])(\d+\.?\d*)%/g,
      (_, base, op, porc) => {
        let valor = (parseFloat(base) * parseFloat(porc)) / 100;
        return `${base}${op}${valor}`;
      }
    )
    .replace(/(\d+\.?\d*)([*/])(\d+\.?\d*)%/g,
      (_, base, op, porc) => {
        let valor = parseFloat(porc) / 100;
        return `${base}${op}${valor}`;
      }
    )
    .replace(/(\d+\.?\d*)%/g,
      (_, porc) => parseFloat(porc) / 100
    );
}

// ================= CALCULAR =================
function calcular() {
  try {
    let conta = tratarPorcentagem(display.value);
    display.value = eval(conta);
    resetarDisplay = true;
  } catch {
    display.value = "Erro";
  }
}

// ================= BOTÕES =================
buttons.forEach(button => {
  button.addEventListener("click", () => {
    const valor = button.dataset.value;

    let cursor = display.selectionStart;
    let texto = display.value;

    if (valor === "C") {
      display.value = "0";
      return;
    }

    if (valor === "back") {
      display.value =
        texto.slice(0, cursor - 1) + texto.slice(cursor);

      display.setSelectionRange(cursor - 1, cursor - 1);

      if (display.value === "") display.value = "0";
      return;
    }

    if (valor === "+/-") {
      let match = texto.match(/(\-?\d+\.?\d*)$/);
      if (match) {
        let numero = match[0];
        let invertido = numero.startsWith("-")
          ? numero.slice(1)
          : "-" + numero;

        display.value = texto.replace(numero, invertido);
      }
      return;
    }

    if (valor === "()") {
      let abre = (texto.match(/\(/g) || []).length;
      let fecha = (texto.match(/\)/g) || []).length;

      let novo = (abre === fecha) ? "(" : ")";

      display.value =
        texto.slice(0, cursor) + novo + texto.slice(cursor);

      display.setSelectionRange(cursor + 1, cursor + 1);
      return;
    }

    if (valor === "%") {
      display.value =
        texto.slice(0, cursor) + "%" + texto.slice(cursor);

      display.setSelectionRange(cursor + 1, cursor + 1);
      return;
    }

    if (valor === "=") {
      calcular();
      return;
    }

    let ultimo = texto.slice(-1);

    if (operadores.includes(valor) && operadores.includes(ultimo)) return;

    if (display.value === "0" && operadores.includes(valor)) return;

    if (resetarDisplay) {
      display.value = valor;
      resetarDisplay = false;
      return;
    }

    if (display.value === "0" && !operadores.includes(valor) && valor !== ".") {
      display.value = valor;
      return;
    }

    display.value =
      texto.slice(0, cursor) + valor + texto.slice(cursor);

    display.setSelectionRange(cursor + valor.length, cursor + valor.length);
  });
});

// ================= TECLADO =================
document.addEventListener("keydown", (e) => {
  let cursor = display.selectionStart;
  let texto = display.value;

  const permitidos = "0123456789+-*/().%";

  // 🔴 BLOQUEAR QUALQUER COISA NÃO PERMITIDA
  if (
    !permitidos.includes(e.key) &&
    !["Backspace", "Enter", "=", "c", "C", "ArrowLeft", "ArrowRight"].includes(e.key)
  ) {
    e.preventDefault();
    return;
  }

  // LIMPAR COM C
  if (e.key.toLowerCase() === "c") {
    e.preventDefault();
    display.value = "0";
    return;
  }

  // NÚMEROS E OPERADORES
  if (permitidos.includes(e.key)) {
    e.preventDefault();

    if (display.value === "0" && e.key !== ".") {
      display.value = e.key;
      return;
    }

    display.value =
      texto.slice(0, cursor) + e.key + texto.slice(cursor);

    display.setSelectionRange(cursor + 1, cursor + 1);
  }

  // CALCULAR
  if (e.key === "Enter" || e.key === "=") {
    e.preventDefault();
    calcular();
  }

  // BACKSPACE
  if (e.key === "Backspace") {
    e.preventDefault();

    display.value =
      texto.slice(0, cursor - 1) + texto.slice(cursor);

    display.setSelectionRange(cursor - 1, cursor - 1);

    if (display.value === "") display.value = "0";
  }
});