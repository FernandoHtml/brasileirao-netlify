const API_FN = "/.netlify/functions/api"; // function Netlify (proxy seguro)

const tabelaBody = document.getElementById("tabela-body");
const jogosLista = document.getElementById("jogos-lista");
const btnAtualizar = document.getElementById("btn-atualizar");

btnAtualizar.addEventListener("click", carregarTudo);

async function carregarTudo(){
  carregarTabela();
  carregarProximos();
}

async function carregarTabela(){
  tabelaBody.innerHTML = `<tr><td colspan="7">Carregando...</td></tr>`;
  try {
    const res = await fetch(`${API_FN}?endpoint=standings`);
    if (!res.ok) throw new Error(`${res.status}`);
    const data = await res.json();
    const tabela = data.standings?.[0]?.table || [];
    tabelaBody.innerHTML = "";
    tabela.forEach(row => {
      const sg = (row.goalsFor ?? 0) - (row.goalsAgainst ?? 0);
      tabelaBody.innerHTML += `
        <tr>
          <td>${row.position}</td>
          <td style="text-align:left;padding-left:8px;">${row.team?.name ?? ''}</td>
          <td>${row.points}</td>
          <td>${row.won}</td>
          <td>${row.draw}</td>
          <td>${row.lost}</td>
          <td>${sg}</td>
        </tr>
      `;
    });
    if (!tabela.length) tabelaBody.innerHTML = `<tr><td colspan="7">Sem dados.</td></tr>`;
  } catch (err) {
    tabelaBody.innerHTML = `<tr><td colspan="7">Erro ao carregar: ${err.message}</td></tr>`;
    console.error(err);
  }
}

async function carregarProximos(){
  jogosLista.innerHTML = "Carregando...";
  try {
    const res = await fetch(`${API_FN}?endpoint=matches&status=SCHEDULED`);
    if (!res.ok) throw new Error(`${res.status}`);
    const data = await res.json();
    const jogos = (data.matches || []).slice(0, 12);
    if (!jogos.length) { jogosLista.innerHTML = "<p>Sem jogos agendados.</p>"; return; }
    jogosLista.innerHTML = "";
    jogos.forEach(j => {
      const date = new Date(j.utcDate).toLocaleString("pt-BR");
      jogosLista.innerHTML += `
        <div class="jogo-card">
          <strong>${j.homeTeam?.name ?? ''} 🆚 ${j.awayTeam?.name ?? ''}</strong>
          <div>Data: ${date}</div>
          <div>${j.score?.fullTime ? `Resultado: ${j.score.fullTime.home ?? 0}–${j.score.fullTime.away ?? 0}` : "Sem resultado"}</div>
        </div>
      `;
    });
  } catch(err) {
    jogosLista.innerHTML = `<p>Erro ao carregar: ${err.message}</p>`;
    console.error(err);
  }
}

// carregar ao abrir
carregarTudo();
