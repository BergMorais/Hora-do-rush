const gerar = document.getElementById("gerar"),
  reset = document.getElementById("reset"),
  buscar = document.getElementById("buscar");
const lista = document.getElementById("listaMissoes"),
  ganhosEl = document.getElementById("ganhos"),
  missEl = document.getElementById("miss"),
  doneEl = document.getElementById("done"),
  kmTotalEl = document.getElementById("kmTotal"),
  xpBar = document.getElementById("xp"),
  nivelEl = document.getElementById("nivel");
const popup = document.getElementById("popup"),
  aceitarBtn = document.getElementById("aceitar"),
  recusarBtn = document.getElementById("recusar"),
  escolha = document.getElementById("escolha"),
  resultado = document.getElementById("resultado");
const somXP = document.getElementById("somXP"),
  somMissao = document.getElementById("somMissao");
let missoes = [],
  xp = 0,
  nivel = 1,
  excedenteKm = 0,
  excedenteValor = 0,
  melhor = null;

// ======== DARK MODE ========
const toggle = document.getElementById("darkToggle");
function atualizarIcone() {
  toggle.innerHTML = document.body.classList.contains("light")
    ? '<i class="lucide-sun"></i>'
    : '<i class="lucide-moon"></i>';
}
if (localStorage.getItem("modo") === "light")
  document.body.classList.add("light");
atualizarIcone();
toggle.onclick = () => {
  document.body.classList.toggle("light");
  localStorage.setItem(
    "modo",
    document.body.classList.contains("light") ? "light" : "dark"
  );
};

function atualizarIcone() {
  toggle.innerHTML = document.body.classList.contains("dark")
    ? '<i data-lucide="moon"></i>'
    : '<i data-lucide="sun"></i>';
  lucide.createIcons();
}

// ======== MISSÕES ========
function gerarMissao(tipo, valorKm) {
  let km;
  if (tipo == "medio") km = Math.floor(Math.random() * 10) + 3;
  else if (tipo == "alto") km = Math.floor(Math.random() * 18) + 3;
  else km = Math.floor(Math.random() * 18) + 3;
  const preco = parseFloat((km * valorKm).toFixed(2));
  return { km, preco, concluida: false };
}

function atualizar() {
  const ganhos = missoes
    .filter((m) => m.concluida)
    .reduce((a, b) => a + b.preco, 0);
  const concluidas = missoes.filter((m) => m.concluida).length;
  const totalKm = missoes.reduce((a, b) => a + b.km, 0);
  ganhosEl.textContent = ganhos.toFixed(2);
  doneEl.textContent = concluidas;
  missEl.textContent = missoes.length;
  kmTotalEl.textContent = totalKm;
  xp = Math.min((concluidas / 10) * 100, 100);
  xpBar.style.width = xp + "%";
  nivelEl.textContent = `Nível ${Math.floor(concluidas / 10) + 1} - ${
    concluidas < 10 ? "Piloto Iniciante" : "Corredor Pro"
  }`;
}

function render() {
  lista.innerHTML = "";
  missoes.forEach((m) => {
    const div = document.createElement("div");
    div.className = "card " + (m.concluida ? "concluida" : "");
    div.innerHTML = `
                  <div><i data-lucide="route"></i> <span class="km">${
                    m.km
                  } km</span></div>
                  <div><i data-lucide="wallet"></i> <span class="valor">R$ ${m.preco.toFixed(
                    2
                  )}</span></div>`;
    div.onclick = () => {
      m.concluida = !m.concluida;
      atualizar();
      render();
    };
    lista.appendChild(div);
  });

  lucide.createIcons();
}

gerar.onclick = () => {
  missoes = [];
  const meta = parseFloat(document.getElementById("meta").value) || 0;
  const valorKm = parseFloat(document.getElementById("valorKm").value) || 1.8;
  const tipo = document.getElementById("tipo").value;
  let total = 0;
  while (total < meta) {
    const m = gerarMissao(tipo, valorKm);
    missoes.push(m);
    total += m.preco;
  }
  atualizar();
  render();
};

reset.onclick = () => {
  missoes = [];
  render();
  atualizar();
};

// ======== BUSCA ========
buscar.onclick = () => {
  const km = parseFloat(document.getElementById("kmReal").value);
  const val = parseFloat(document.getElementById("valorReal").value);
  if (!km || !val) return alert("Preencha todos os campos.");
  melhor = null;
  let dif = Infinity;
  missoes.forEach((m) => {
    if (m.concluida) return;
    const d = Math.abs(m.km - km) + Math.abs(m.preco - val);
    if (d < dif) {
      dif = d;
      melhor = m;
    }
  });
  if (!melhor) return alert("Sem missões disponíveis.");
  resultado.innerHTML = `Missão mais próxima: <b>${
    melhor.km
  } km</b> | <b>R$ ${melhor.preco.toFixed(2)}</b>`;
  escolha.style.display = "block";
};

aceitarBtn.onclick = () => {
  if (!melhor) return;
  melhor.concluida = true;
  const km = parseFloat(document.getElementById("kmReal").value);
  const val = parseFloat(document.getElementById("valorReal").value);
  excedenteKm += Math.max(0, km - melhor.km);
  excedenteValor += Math.max(0, val - melhor.preco);
  document.getElementById("kmReal").value = "";
  document.getElementById("valorReal").value = "";
  if (excedenteKm >= 2 || excedenteValor >= 5.8) {
    const nova = gerarMissao(
      document.getElementById("tipo").value,
      parseFloat(document.getElementById("valorKm").value) || 1.8
    );
    missoes.push(nova);
    excedenteKm = 0;
    excedenteValor = 0;
    popup.classList.add("show");
    somMissao.play();
    setTimeout(() => popup.classList.remove("show"), 2000);
  } else somXP.play();
  atualizar();
  render();
  resultado.innerHTML = "Missão concluída!";
  escolha.style.display = "none";
};

recusarBtn.onclick = () => {
  resultado.innerHTML = "Busca cancelada.";
  escolha.style.display = "none";
  document.getElementById("kmReal").value = "";
  document.getElementById("valorReal").value = "";
  melhor = null;
};
