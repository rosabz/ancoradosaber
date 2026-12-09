
let tarefaEmEdicao = null;

function obterToken() {
    return localStorage.getItem("token");
}

// LISTAR TAREFAS
async function carregarTarefas() {
    const token = obterToken();
    const lista = document.getElementById("listaTarefas");

    try {
        const resposta = await fetch("http://localhost:3000/tarefas", {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const tarefas = await resposta.json();

        if (!resposta.ok) {
            throw new Error(tarefas.erro || "Erro ao carregar tarefas.");
        }

        lista.innerHTML = "";

        if (tarefas.length === 0) {
            lista.innerHTML = `
                <tr>
                    <td colspan="2" class="text-muted">
                        Nenhuma tarefa cadastrada.
                    </td>
                </tr>
            `;
            return;
        }

        tarefas.forEach((tarefa) => {
            const linha = document.createElement("tr");
            const coluna = document.createElement("td");

            const titulo = document.createElement("strong");
            titulo.textContent = tarefa.titulo;

            const status = document.createElement("small");
            status.className = "d-block text-muted";
            status.textContent = tarefa.status;

            const data = document.createElement("small");
            data.className = "d-block text-muted";

            if (tarefa.dataEntrega) {
                data.textContent = "Entrega: " +
                    new Date(tarefa.dataEntrega).toLocaleString("pt-BR");
            }

            const botoes = document.createElement("div");
            botoes.className = "mt-2 d-flex gap-2";

            const botaoEditar = document.createElement("button");
            botaoEditar.type = "button";
            botaoEditar.className = "btn btn-sm btn-outline-primary";
            botaoEditar.textContent = "Editar";
            botaoEditar.addEventListener("click", () => {
                editarTarefa(tarefa);
            });

            const botaoExcluir = document.createElement("button");
            botaoExcluir.type = "button";
            botaoExcluir.className = "btn btn-sm btn-outline-danger";
            botaoExcluir.textContent = "Excluir";
            botaoExcluir.addEventListener("click", () => {
                excluirTarefa(tarefa.id);
            });

            botoes.appendChild(botaoEditar);
            botoes.appendChild(botaoExcluir);

            coluna.appendChild(titulo);
            coluna.appendChild(status);
            coluna.appendChild(data);
            coluna.appendChild(botoes);

            linha.appendChild(coluna);
            lista.appendChild(linha);
        });

    } catch (erro) {
        console.error("Erro ao carregar tarefas:", erro);

        lista.innerHTML = `
            <tr>
                <td class="text-danger">
                    Não foi possível carregar as tarefas.
                </td>
            </tr>
        `;
    }
}

// CARREGAR MATÉRIAS
async function carregarDisciplinas() {
    const token = obterToken();

    try {
        const resposta = await fetch("http://localhost:3000/disciplinas", {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const disciplinas = await resposta.json();

        if (!resposta.ok) {
            throw new Error("Erro ao carregar matérias.");
        }

        const select = document.getElementById("disciplinaTarefa");

        select.innerHTML =
            '<option value="">Selecione uma matéria</option>';

        disciplinas.forEach((disciplina) => {
            const opcao = document.createElement("option");

            opcao.value = disciplina.id;
            opcao.textContent = disciplina.nome;

            select.appendChild(opcao);
        });

    } catch (erro) {
        console.error("Erro ao carregar matérias:", erro);
        alert("Não foi possível carregar as matérias.");
    }
}

// ABRIR FORMULÁRIO PARA NOVA TAREFA
function prepararNovaTarefa() {
    tarefaEmEdicao = null;

    document.getElementById("formTarefa").reset();
    document.getElementById("tituloModalTarefa").textContent =
        "Nova Tarefa";
    document.getElementById("botaoSalvarTarefa").textContent =
        "Salvar tarefa";
}

// CONVERTER DATA PARA O CAMPO DO FORMULÁRIO
function formatarDataInput(data) {
    if (!data) return "";

    const dataObjeto = new Date(data);

    if (isNaN(dataObjeto.getTime())) return "";

    const ano = dataObjeto.getFullYear();
    const mes = String(dataObjeto.getMonth() + 1).padStart(2, "0");
    const dia = String(dataObjeto.getDate()).padStart(2, "0");
    const hora = String(dataObjeto.getHours()).padStart(2, "0");
    const minuto = String(dataObjeto.getMinutes()).padStart(2, "0");

    return `${ano}-${mes}-${dia}T${hora}:${minuto}`;
}

// EDITAR TAREFA
function editarTarefa(tarefa) {
    tarefaEmEdicao = tarefa.id;

    document.getElementById("tituloTarefa").value = tarefa.titulo;
    document.getElementById("descricaoTarefa").value =
        tarefa.descricao || "";
    document.getElementById("disciplinaTarefa").value =
        tarefa.disciplinaId;
    document.getElementById("dataEntregaTarefa").value =
        formatarDataInput(tarefa.dataEntrega);
    document.getElementById("statusTarefa").value = tarefa.status;

    document.getElementById("tituloModalTarefa").textContent =
        "Editar Tarefa";
    document.getElementById("botaoSalvarTarefa").textContent =
        "Salvar alterações";

    const modal = bootstrap.Modal.getOrCreateInstance(
        document.getElementById("modalTarefa")
    );

    modal.show();
}

// CADASTRAR OU ATUALIZAR TAREFA
async function salvarTarefa(event) {
    event.preventDefault();

    const token = obterToken();

    const dadosTarefa = {
        titulo: document.getElementById("tituloTarefa").value.trim(),
        descricao: document.getElementById("descricaoTarefa").value,
        disciplinaId: Number(
            document.getElementById("disciplinaTarefa").value
        ),
        dataEntrega:
            document.getElementById("dataEntregaTarefa").value || null,
        status: document.getElementById("statusTarefa").value
    };

    const editando = tarefaEmEdicao !== null;

    const url = editando
        ? `http://localhost:3000/tarefas/${tarefaEmEdicao}`
        : "http://localhost:3000/tarefas";

    try {
        const resposta = await fetch(url, {
            method: editando ? "PUT" : "POST",
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify(dadosTarefa)
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(dados.erro || "Não foi possível salvar a tarefa.");
        }

        alert(editando
            ? "Tarefa atualizada com sucesso!"
            : "Tarefa cadastrada com sucesso!"
        );

        document.getElementById("formTarefa").reset();

        tarefaEmEdicao = null;

        const modal = bootstrap.Modal.getOrCreateInstance(
            document.getElementById("modalTarefa")
        );

        modal.hide();

        await carregarTarefas();

    } catch (erro) {
        console.error("Erro ao salvar tarefa:", erro);
        alert(erro.message);
    }
}

// EXCLUIR TAREFA
async function excluirTarefa(id) {
    const confirmar = confirm(
        "Tem certeza de que deseja excluir esta tarefa?"
    );

    if (!confirmar) return;

    const token = obterToken();

    try {
        const resposta = await fetch(
            `http://localhost:3000/tarefas/${id}`,
            {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(dados.erro || "Erro ao excluir tarefa.");
        }

        alert("Tarefa excluída com sucesso!");

        await carregarTarefas();

    } catch (erro) {
        console.error("Erro ao excluir tarefa:", erro);
        alert(erro.message);
    }
}

// INICIALIZAÇÃO
document.addEventListener("DOMContentLoaded", () => {
    carregarTarefas();
    carregarDisciplinas();

    document.getElementById("botaoNovaTarefa")
        .addEventListener("click", prepararNovaTarefa);

    document.getElementById("formTarefa")
        .addEventListener("submit", salvarTarefa);
});