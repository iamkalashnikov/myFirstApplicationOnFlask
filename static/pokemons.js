const user = JSON.parse(localStorage.getItem("usuarioLogado"));
if (!user || user.tipo !== "admin") {
  alert("Acesso negado! Apenas administradores podem acessar os pokémons.");
  window.location.href = "index.html";
}

const pokemonContainer = document.getElementById("pokemonContainer");
const botaoAnterior = document.getElementById("anterior");
const botaoProximo = document.getElementById("proximo");
const buscarInput = document.getElementById("buscarPokemon");
const buscarBtn = document.getElementById("btnBuscar");
const verFavoritosBtn = document.getElementById("btnFavoritos");

let favoritos = JSON.parse(localStorage.getItem("favoritos")) || [];

let paginaAtual = 0;
const limite = 9;

document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("usuarioLogado");
  window.location.href = "index.html";
});

async function carregarPokemons() {
  pokemonContainer.innerHTML = "<p>Carregando...</p>";

  const resposta = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=${limite}&offset=${paginaAtual}`);
  const dados = await resposta.json();

  pokemonContainer.innerHTML = "";

  for (const pokemon of dados.results) {
    const resp = await fetch(pokemon.url);
    const p = await resp.json();
    criarCardPokemon(p);
  }

  botaoAnterior.disabled = paginaAtual === 0;
  botaoProximo.disabled = !dados.next;
}

function criarCardPokemon(pokemon) {
  const card = document.createElement("div");
  card.classList.add("pokemon-card");

  const isFavorito = favoritos.includes(pokemon.name);

  card.innerHTML = `
    <img src="${pokemon.sprites.front_default}" alt="${pokemon.name}">
    <h3>${pokemon.name.toUpperCase()}</h3>
    <p>Altura: ${pokemon.height}</p>
    <p>Peso: ${pokemon.weight}</p>
    <p>Tipo: ${pokemon.types.map(t => t.type.name).join(", ")}</p>
    <button class="btn-outline btnFav">${isFavorito ? "★ Favorito" : "☆ Favoritar"}</button>
  `;

  card.querySelector(".btnFav").addEventListener("click", (e) => {
    e.preventDefault();
    toggleFavorito(pokemon.name, e.target);
  });

  pokemonContainer.appendChild(card);
}

function toggleFavorito(nome, botao) {
  if (favoritos.includes(nome)) {
    favoritos = favoritos.filter(p => p !== nome);
    botao.textContent = "☆ Favoritar";
  } else {
    favoritos.push(nome);
    botao.textContent = "★ Favorito";
  }
  localStorage.setItem("favoritos", JSON.stringify(favoritos));
}

buscarBtn.addEventListener("click", async () => {
  const nome = buscarInput.value.toLowerCase().trim();
  if (!nome) return;

  try {
    const resp = await fetch(`https://pokeapi.co/api/v2/pokemon/${nome}`);
    if (!resp.ok) throw new Error("Pokémon não encontrado");

    const p = await resp.json();
    pokemonContainer.innerHTML = "";
    criarCardPokemon(p);
  } catch {
    pokemonContainer.innerHTML = "<p>Pokémon não encontrado 😢</p>";
  }
});

verFavoritosBtn.addEventListener("click", async () => {
  if (favoritos.length === 0) {
    pokemonContainer.innerHTML = "<p>Nenhum favorito ainda.</p>";
    return;
  }
  pokemonContainer.innerHTML = "";
  for (const nome of favoritos) {
    const resp = await fetch(`https://pokeapi.co/api/v2/pokemon/${nome}`);
    const p = await resp.json();
    criarCardPokemon(p);
  }
});

botaoProximo.addEventListener("click", () => {
  paginaAtual += limite;
  carregarPokemons();
});
botaoAnterior.addEventListener("click", () => {
  if (paginaAtual >= limite) {
    paginaAtual -= limite;
    carregarPokemons();
  }
});

carregarPokemons();