function onCadastro(event) {
  event.preventDefault();

  const nome = document.getElementById("name").value;
  const email = document.getElementById("email").value;
  const senha = document.getElementById("password").value;
  const senha2 = document.getElementById("password2").value;

  if (senha !== senha2) {
    alert("As senhas não coincidem!");
    return;
  }

  const usuario = { nome, email, senha };

  localStorage.setItem("usuarioCadastrado", JSON.stringify(usuario));

  localStorage.setItem("usuarioLogado", JSON.stringify({
    nome: usuario.nome,
    email: usuario.email,
    tipo: "usuario"
  }));

  alert("Conta criada com sucesso!");
  window.location.href = "/";
}
function onLogin(event) {
  event.preventDefault();

  const email = document.getElementById("loginEmail").value;
  const senha = document.getElementById("loginPassword").value;

  if (email === "admin@admin.com" && senha === "admin123") {
    localStorage.setItem("usuarioLogado", JSON.stringify({
      nome: "Administrador",
      email: email,
      tipo: "admin"
    }));
    window.location.href = "/pokemon";
    return;
  }

  const usuarioSalvo = JSON.parse(localStorage.getItem("usuarioCadastrado"));

  if (usuarioSalvo && email === usuarioSalvo.email && senha === usuarioSalvo.senha) {
    localStorage.setItem("usuarioLogado", JSON.stringify({
      nome: usuarioSalvo.nome,
      email: usuarioSalvo.email,
      tipo: "usuario"
    }));
    window.location.href = "/";
  } else {
    alert("Email ou senha incorretos!");
  }
}
  document.addEventListener("DOMContentLoaded", () => {
  const user = JSON.parse(localStorage.getItem("usuarioLogado"));
  const nav = document.querySelector(".topbar nav");

  if (user) {
    nav.innerHTML = `
      <span>Olá, ${user.nome}</span>
      ${user.tipo === "admin" ? '<a href="/pokemon">Pokémons</a>' : ""}
      <a href="#" id="logoutBtn" class="btn-outline">Sair</a>
    `;

    document.getElementById("logoutBtn").addEventListener("click", () => {
      localStorage.removeItem("usuarioLogado");
      window.location.reload();
    });
  }
});
async function buscarPokemon(event) {
  event.preventDefault();

  const nome = document.getElementById("q").value.trim().toLowerCase();
  const resultado = document.getElementById("resultadoPokemon");

  if (!nome) {
    resultado.innerHTML = "<p>Digite o nome de um Pokémon.</p>";
    return;
  }

  try {
    const resposta = await fetch(`https://pokeapi.co/api/v2/pokemon/${nome}`);
    if (!resposta.ok) throw new Error("Pokémon não encontrado");

    const dados = await resposta.json();

    resultado.innerHTML = `
      <div class="pokemon-card" style="margin-top:20px">
        <img src="${dados.sprites.front_default}" alt="${dados.name}">
        <h3>${dados.name.toUpperCase()}</h3>
        <p>Altura: ${dados.height}</p>
        <p>Peso: ${dados.weight}</p>
        <p>Tipo: ${dados.types.map(t => t.type.name).join(", ")}</p>
      </div>
    `;
  } catch (error) {
    console.error("Erro na busca:", error);
    resultado.innerHTML = `<p style="color:red;">❌ Pokémon não encontrado. Verifique o nome e tente novamente.</p>`;
  }
}

// Para página pokemon.html
document.addEventListener("DOMContentLoaded", function() {
  const btnBuscar = document.getElementById("btnBuscar");
  const btnFavoritos = document.getElementById("btnFavoritos");
  const inputBuscar = document.getElementById("buscarPokemon");

  if (btnBuscar) {
    btnBuscar.addEventListener("click", async function() {
      const nome = inputBuscar.value.trim().toLowerCase();
      const container = document.getElementById("pokemonContainer");

      if (!nome) {
        container.innerHTML = "<p>Digite o nome de um Pokémon.</p>";
        return;
      }

      container.innerHTML = "<p>Carregando...</p>";

      try {
        const resposta = await fetch(`https://pokeapi.co/api/v2/pokemon/${nome}`);
        if (!resposta.ok) throw new Error("Pokémon não encontrado");

        const dados = await resposta.json();

        container.innerHTML = `
          <div class="pokemon-card">
            <img src="${dados.sprites.front_default || 'https://via.placeholder.com/200'}" alt="${dados.name}">
            <h3>${dados.name.toUpperCase()}</h3>
            <p><strong>ID:</strong> ${dados.id}</p>
            <p><strong>Altura:</strong> ${(dados.height / 10).toFixed(1)}m</p>
            <p><strong>Peso:</strong> ${(dados.weight / 10).toFixed(1)}kg</p>
            <p><strong>Tipo:</strong> ${dados.types.map(t => t.type.name).join(", ")}</p>
            <button onclick="adicionarFavorito('${dados.name}', '${dados.id}')">⭐ Adicionar aos Favoritos</button>
          </div>
        `;
      } catch (error) {
        console.error("Erro:", error);
        container.innerHTML = `<p style="color:red;">❌ Erro ao buscar Pokémon: ${error.message}</p>`;
      }
    });

    // Permitir busca com Enter
    inputBuscar.addEventListener("keypress", function(e) {
      if (e.key === "Enter") {
        btnBuscar.click();
      }
    });
  }

  if (btnFavoritos) {
    btnFavoritos.addEventListener("click", function() {
      const favoritos = JSON.parse(localStorage.getItem("pokemonFavoritos")) || [];
      const container = document.getElementById("pokemonContainer");

      if (favoritos.length === 0) {
        container.innerHTML = "<p>Nenhum Pokémon favorito ainda.</p>";
        return;
      }

      container.innerHTML = favoritos.map(fav => `
        <div class="pokemon-card">
          <h3>${fav.nome.toUpperCase()}</h3>
          <p><strong>ID:</strong> ${fav.id}</p>
          <button onclick="removerFavorito('${fav.nome}')">🗑️ Remover</button>
        </div>
      `).join("");
    });
  }
});

function adicionarFavorito(nome, id) {
  const favoritos = JSON.parse(localStorage.getItem("pokemonFavoritos")) || [];
  
  // Verificar se já existe
  if (!favoritos.find(f => f.nome === nome)) {
    favoritos.push({ nome, id });
    localStorage.setItem("pokemonFavoritos", JSON.stringify(favoritos));
    alert(`${nome} adicionado aos favoritos!`);
  } else {
    alert(`${nome} já está nos favoritos!`);
  }
}

function removerFavorito(nome) {
  const favoritos = JSON.parse(localStorage.getItem("pokemonFavoritos")) || [];
  const novosFavoritos = favoritos.filter(f => f.nome !== nome);
  localStorage.setItem("pokemonFavoritos", JSON.stringify(novosFavoritos));
  
  // Atualizar exibição
  document.getElementById("btnFavoritos").click();
}