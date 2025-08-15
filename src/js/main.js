/**
 * @file main.js
 * @description Controla o comportamento da aplicação To-Do List: gerencia projetos, tarefas, filtros e persistência local.
 * @date 2025-08-15
 */

let projetos = JSON.parse(localStorage.getItem("projetos")) || [];
let tarefas = JSON.parse(localStorage.getItem("tarefas")) || [];
let projetoSelecionado = projetos[0] || null;

const listaProjetos = document.getElementById("lista-projetos");
const listaTarefas = document.getElementById("lista-tarefas");
const formProjeto = document.getElementById("form-projeto");
const formTarefa = document.getElementById("form-tarefa");

const inputTitulo = document.getElementById("titulo-tarefa");
const inputData = document.getElementById("data-tarefa");
const inputPrioridade = document.getElementById("prioridade-tarefa");

// NOVO: select para escolher projeto na tarefa
const selectProjetoTarefa = document.getElementById("projeto-tarefa");

const filtroStatus = document.getElementById("filtro-status");
const filtroPrioridade = document.getElementById("filtro-prioridade");

const mensagemSucesso = document.getElementById("mensagem-sucesso");
const tituloProjetoAtual = document.getElementById("projeto-atual");

/**
 * Exibe uma mensagem temporária de sucesso
 * @param {string} texto Texto da mensagem
 */
function mostrarMensagem(texto) {
  mensagemSucesso.textContent = texto;
  mensagemSucesso.style.display = "block";
  setTimeout(() => {
    mensagemSucesso.style.display = "none";
    mensagemSucesso.textContent = "";
  }, 3000);
}

/**
 * Atualiza o título do projeto atual na interface
 */
function atualizarProjetoAtual() {
  tituloProjetoAtual.textContent = projetoSelecionado
    ? `Projeto atual: ${projetoSelecionado.nome}`
    : "Projeto atual: Nenhum";
}

/**
 * Atualiza o select de projetos no formulário de tarefa
 */
function atualizarSelectProjetoTarefa() {
  if (!selectProjetoTarefa) return;

  selectProjetoTarefa.innerHTML = "";

  if (projetos.length === 0) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "Nenhum projeto disponível";
    option.disabled = true;
    option.selected = true;
    selectProjetoTarefa.appendChild(option);
    return;
  }

  projetos.forEach((proj) => {
    const option = document.createElement("option");
    option.value = proj.id;
    option.textContent = proj.nome;
    selectProjetoTarefa.appendChild(option);
  });

  // Seleciona o projeto atual se houver
  if (projetoSelecionado) {
    selectProjetoTarefa.value = projetoSelecionado.id;
  }
}

// Eventos de filtro
if (filtroStatus && filtroPrioridade) {
  filtroStatus.addEventListener("change", () => {
    renderizarTarefas({ status: filtroStatus.value, prioridade: filtroPrioridade.value });
  });
  filtroPrioridade.addEventListener("change", () => {
    renderizarTarefas({ status: filtroStatus.value, prioridade: filtroPrioridade.value });
  });
}

/**
 * Salva os dados de projetos e tarefas no localStorage.
 */
function salvarDados() {
  localStorage.setItem("projetos", JSON.stringify(projetos));
  localStorage.setItem("tarefas", JSON.stringify(tarefas));
  console.info("💾 Dados salvos no localStorage.");
}

/**
 * Renderiza a lista de projetos com botão para excluir
 */
function renderizarProjetos() {
  listaProjetos.innerHTML = "";

  if (projetos.length === 0) {
    listaProjetos.innerHTML = "<li>Nenhum projeto cadastrado.</li>";
    listaTarefas.innerHTML = "<li>Nenhuma tarefa para exibir.</li>";
    atualizarProjetoAtual();
    atualizarSelectProjetoTarefa();
    return;
  }

  projetos.forEach((proj) => {
    const li = document.createElement("li");
    li.style.display = "flex";
    li.style.justifyContent = "space-between";
    li.style.alignItems = "center";

    const spanNome = document.createElement("span");
    spanNome.textContent = proj.nome;
    spanNome.style.cursor = "pointer";
    if (proj.id === projetoSelecionado?.id) spanNome.style.fontWeight = "bold";

    spanNome.onclick = () => {
      projetoSelecionado = proj;
      renderizarProjetos();
      renderizarTarefas();
      atualizarProjetoAtual();
      atualizarSelectProjetoTarefa();
    };

    const btnExcluir = document.createElement("button");
    btnExcluir.textContent = "🗑️";
    btnExcluir.title = `Excluir projeto "${proj.nome}" e suas tarefas`;
    btnExcluir.style.marginLeft = "1rem";
    btnExcluir.onclick = (e) => {
      e.stopPropagation(); // evita disparar o clique do li/span
      if (confirm(`Tem certeza que deseja excluir o projeto "${proj.nome}" e todas as suas tarefas?`)) {
        // Remove o projeto
        projetos = projetos.filter(p => p.id !== proj.id);
        // Remove as tarefas associadas
        tarefas = tarefas.filter(t => t.projetoId !== proj.id);

        // Atualiza projeto selecionado
        if (projetoSelecionado?.id === proj.id) {
          projetoSelecionado = projetos[0] || null;
        }

        salvarDados();
        renderizarProjetos();
        renderizarTarefas();
        atualizarProjetoAtual();
        atualizarSelectProjetoTarefa();
        mostrarMensagem(`✅ Projeto "${proj.nome}" excluído com sucesso!`);
      }
    };

    li.appendChild(spanNome);
    li.appendChild(btnExcluir);
    listaProjetos.appendChild(li);
  });

  atualizarProjetoAtual();
  atualizarSelectProjetoTarefa();
}

/**
 * Renderiza a lista de tarefas com base nos filtros.
 * @param {Object} filtro 
 */
function renderizarTarefas(filtro = {}) {
  listaTarefas.innerHTML = "";

  const { prioridade = "todas", status = "todos" } = filtro;

  if (!projetoSelecionado) {
    listaTarefas.innerHTML = "<li>Selecione ou crie um projeto para ver as tarefas.</li>";
    return;
  }

  const tarefasFiltradas = tarefas.filter((t) => {
    return (
      t.projetoId === projetoSelecionado.id &&
      (prioridade === "todas" || t.prioridade === prioridade) &&
      (status === "todos" ||
        (status === "concluidas" && t.concluida) ||
        (status === "pendentes" && !t.concluida))
    );
  });

  if (tarefasFiltradas.length === 0) {
    listaTarefas.innerHTML = "<li>Nenhuma tarefa encontrada com os filtros aplicados.</li>";
    return;
  }

  tarefasFiltradas.forEach((tarefa) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <input type="checkbox" ${tarefa.concluida ? "checked" : ""} data-id="${tarefa.id}" class="marcar-tarefa" />
      <strong>${tarefa.titulo}</strong> - ${tarefa.prioridade} - ${tarefa.data}
      <button class="editar" data-id="${tarefa.id}" title="Editar tarefa">✏️</button>
      <button class="excluir" data-id="${tarefa.id}" title="Excluir tarefa">🗑️</button>
    `;
    if (tarefa.concluida) li.style.textDecoration = "line-through";
    listaTarefas.appendChild(li);
  });

  document.querySelectorAll(".marcar-tarefa").forEach((input) => {
    input.addEventListener("change", (e) => {
      const id = Number(e.target.dataset.id);
      const tarefa = tarefas.find((t) => t.id === id);
      if (tarefa) {
        tarefa.concluida = e.target.checked;
        salvarDados();
        renderizarTarefas(filtro);
      }
    });
  });

  document.querySelectorAll(".excluir").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      tarefas = tarefas.filter((t) => t.id !== id);
      salvarDados();
      renderizarTarefas(filtro);
    });
  });

  document.querySelectorAll(".editar").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.dataset.id);
      const tarefa = tarefas.find((t) => t.id === id);
      if (!tarefa) return;

      inputTitulo.value = tarefa.titulo;
      inputData.value = tarefa.data;
      inputPrioridade.value = tarefa.prioridade;

      // Seleciona no select o projeto da tarefa editada
      if (selectProjetoTarefa) {
        selectProjetoTarefa.value = tarefa.projetoId;
      }

      tarefas = tarefas.filter((t) => t.id !== id);
      salvarDados();
      renderizarTarefas(filtro);
    });
  });
}

// Evento de envio do formulário de projetos
formProjeto.onsubmit = (e) => {
  e.preventDefault();
  const nome = document.getElementById("nome-projeto").value.trim();
  if (!nome) {
    console.warn("⚠️ Nome do projeto vazio.");
    return;
  }
  const novoProjeto = { id: Date.now(), nome };
  projetos.push(novoProjeto);
  projetoSelecionado = novoProjeto;
  salvarDados();
  renderizarProjetos();
  renderizarTarefas();
  atualizarProjetoAtual();
  formProjeto.reset();
  mostrarMensagem("✅ Projeto adicionado com sucesso!");
};

// Evento de envio do formulário de tarefas
formTarefa.onsubmit = (e) => {
  e.preventDefault();

  if (!selectProjetoTarefa || !selectProjetoTarefa.value) {
    alert("Selecione um projeto para a tarefa.");
    return;
  }

  const novaTarefa = {
    id: Date.now(),
    titulo: inputTitulo.value.trim(),
    data: inputData.value,
    prioridade: inputPrioridade.value,
    projetoId: Number(selectProjetoTarefa.value),
    concluida: false,
  };

  if (!novaTarefa.titulo || !novaTarefa.data) {
    console.error("❌ Dados inválidos na tarefa.");
    return;
  }

  tarefas.push(novaTarefa);
  salvarDados();
  renderizarTarefas();
  formTarefa.reset();
  mostrarMensagem("✅ Tarefa adicionada com sucesso!");
};

// Inicialização da interface
renderizarProjetos();
atualizarSelectProjetoTarefa();
renderizarTarefas();
atualizar
