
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




// ======================================
// METAS
// ======================================

let metaEmEdicao = null;

function abrirNovaMeta() {
    metaEmEdicao = null;

    document.getElementById("formMeta").reset();
    document.getElementById("percentualMeta").value = 0;
    document.getElementById("tituloModalMeta").textContent = "Nova Meta";
    document.getElementById("botaoSalvarMeta").textContent = "Salvar meta";

    bootstrap.Modal.getOrCreateInstance(
        document.getElementById("modalMeta")
    ).show();
}

async function carregarMetas() {
    const lista = document.getElementById("listaMetas");

    try {
        const resposta = await fetch("http://localhost:3000/metas", {
            headers: {
                "Authorization": `Bearer ${obterToken()}`
            }
        });

        const metas = await resposta.json();

        if (!resposta.ok) {
            throw new Error(metas.erro || "Erro ao carregar metas.");
        }

        lista.innerHTML = "";

        if (metas.length === 0) {
            lista.textContent = "Nenhuma meta cadastrada.";
            return;
        }

        metas.forEach(meta => {
            const card = document.createElement("div");
            card.className = "border rounded p-3 mb-3";

            const descricao = document.createElement("strong");
            descricao.textContent = meta.descricao;

            const progresso = document.createElement("div");
            progresso.className = "progress mt-2";
            progresso.setAttribute("role", "progressbar");
            progresso.setAttribute("aria-valuenow", meta.percentual);
            progresso.setAttribute("aria-valuemin", "0");
            progresso.setAttribute("aria-valuemax", "100");

            const barra = document.createElement("div");
            barra.className = "progress-bar";
            barra.style.width = `${meta.percentual}%`;
            barra.textContent = `${meta.percentual}%`;

            progresso.appendChild(barra);

            const botoes = document.createElement("div");
            botoes.className = "mt-3 d-flex gap-2";

            const editar = document.createElement("button");
            editar.className = "btn btn-sm btn-outline-primary";
            editar.textContent = "Editar";
            editar.addEventListener("click", () => editarMeta(meta));

            const excluir = document.createElement("button");
            excluir.className = "btn btn-sm btn-outline-danger";
            excluir.textContent = "Excluir";
            excluir.addEventListener("click", () => excluirMeta(meta.id));

            botoes.append(editar, excluir);
            card.append(descricao, progresso, botoes);
            lista.appendChild(card);
        });

    } catch (erro) {
        console.error("Erro ao carregar metas:", erro);
        lista.textContent = "Não foi possível carregar as metas.";
    }
}

function editarMeta(meta) {
    metaEmEdicao = meta.id;

    document.getElementById("descricaoMeta").value = meta.descricao;
    document.getElementById("percentualMeta").value = meta.percentual;

    document.getElementById("tituloModalMeta").textContent = "Editar Meta";
    document.getElementById("botaoSalvarMeta").textContent =
        "Salvar alterações";

    bootstrap.Modal.getOrCreateInstance(
        document.getElementById("modalMeta")
    ).show();
}

async function salvarMeta(event) {
    event.preventDefault();

    const dadosMeta = {
        descricao: document.getElementById("descricaoMeta").value.trim(),
        percentual: Number(
            document.getElementById("percentualMeta").value
        )
    };

    const editando = metaEmEdicao !== null;

    try {
        const resposta = await fetch(
            editando
                ? `http://localhost:3000/metas/${metaEmEdicao}`
                : "http://localhost:3000/metas",
            {
                method: editando ? "PUT" : "POST",
                headers: {
                    "Authorization": `Bearer ${obterToken()}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(dadosMeta)
            }
        );

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(dados.erro || "Erro ao salvar meta.");
        }

        alert(editando
            ? "Meta atualizada com sucesso!"
            : "Meta cadastrada com sucesso!"
        );

        document.getElementById("formMeta").reset();
        metaEmEdicao = null;

        bootstrap.Modal.getOrCreateInstance(
            document.getElementById("modalMeta")
        ).hide();

        await carregarMetas();
        await atualizarProgressoGeral();

    } catch (erro) {
        console.error("Erro ao salvar meta:", erro);
        alert(erro.message);
    }
}

async function excluirMeta(id) {
    if (!confirm("Deseja realmente excluir esta meta?")) return;

    try {
        const resposta = await fetch(
            `http://localhost:3000/metas/${id}`,
            {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${obterToken()}`
                }
            }
        );

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(dados.erro || "Erro ao excluir meta.");
        }

        alert("Meta excluída com sucesso!");
        await carregarMetas();
        await atualizarProgressoGeral();

    } catch (erro) {
        console.error("Erro ao excluir meta:", erro);
        alert(erro.message);
    }
}

// ======================================
// LEMBRETES
// ======================================

let lembreteEmEdicao = null;

function abrirNovoLembrete() {
    lembreteEmEdicao = null;

    document.getElementById("formLembrete").reset();
    document.getElementById("tituloModalLembrete").textContent =
        "Novo Lembrete";
    document.getElementById("botaoSalvarLembrete").textContent =
        "Salvar lembrete";

    bootstrap.Modal.getOrCreateInstance(
        document.getElementById("modalLembrete")
    ).show();
}

function formatarDataLembrete(data) {
    if (!data) return "";

    const objeto = new Date(data);

    if (isNaN(objeto.getTime())) return "";

    const ano = objeto.getFullYear();
    const mes = String(objeto.getMonth() + 1).padStart(2, "0");
    const dia = String(objeto.getDate()).padStart(2, "0");
    const hora = String(objeto.getHours()).padStart(2, "0");
    const minuto = String(objeto.getMinutes()).padStart(2, "0");

    return `${ano}-${mes}-${dia}T${hora}:${minuto}`;
}

async function carregarLembretes() {
    const lista = document.getElementById("listaLembretes");

    try {
        const resposta = await fetch("http://localhost:3000/lembretes", {
            headers: {
                "Authorization": `Bearer ${obterToken()}`
            }
        });

        const lembretes = await resposta.json();

        if (!resposta.ok) {
            throw new Error(
                lembretes.erro || "Erro ao carregar lembretes."
            );
        }

        lista.innerHTML = "";

        if (lembretes.length === 0) {
            lista.textContent = "Nenhum lembrete cadastrado.";
        }

        lembretes.sort(
            (a, b) => new Date(a.dataHora) - new Date(b.dataHora)
        );

        lembretes.forEach(lembrete => {
            const card = document.createElement("div");
            card.className = "border rounded p-3 mb-3";

            const descricao = document.createElement("strong");
            descricao.textContent = lembrete.descricao;

            const data = document.createElement("p");
            data.className = "text-muted mb-2";
            data.textContent =
                new Date(lembrete.dataHora).toLocaleString("pt-BR");

            const botoes = document.createElement("div");
            botoes.className = "d-flex gap-2";

            const editar = document.createElement("button");
            editar.className = "btn btn-sm btn-outline-primary";
            editar.textContent = "Editar";
            editar.addEventListener(
                "click",
                () => editarLembrete(lembrete)
            );

            const excluir = document.createElement("button");
            excluir.className = "btn btn-sm btn-outline-danger";
            excluir.textContent = "Excluir";
            excluir.addEventListener(
                "click",
                () => excluirLembrete(lembrete.id)
            );

            botoes.append(editar, excluir);
            card.append(descricao, data, botoes);
            lista.appendChild(card);
        });

        carregarProximosLembretes(lembretes);

    } catch (erro) {
        console.error("Erro ao carregar lembretes:", erro);
        lista.textContent = "Não foi possível carregar os lembretes.";

        document.getElementById("proximosLembretes").textContent =
            "Não foi possível carregar os lembretes.";
    }
}

function carregarProximosLembretes(lembretes) {
    const lista = document.getElementById("proximosLembretes");
    if (!lista) return;

    lista.innerHTML = "";

    const agora = new Date();

    const proximos = lembretes
        .filter(lembrete => new Date(lembrete.dataHora) >= agora)
        .sort((a, b) =>
            new Date(a.dataHora) - new Date(b.dataHora)
        )
        .slice(0, 3);

    if (proximos.length === 0) {
        lista.textContent = "Nenhum lembrete próximo.";
        return;
    }

    proximos.forEach(lembrete => {
        const item = document.createElement("div");
        item.className = "bg-light p-2 mb-2 rounded";

        const descricao = document.createElement("strong");
        descricao.textContent = lembrete.descricao;

        const data = document.createElement("p");
        data.className = "mb-0 text-muted";
        data.textContent =
            new Date(lembrete.dataHora).toLocaleString("pt-BR");

        item.append(descricao, data);
        lista.appendChild(item);
    });
}

function editarLembrete(lembrete) {
    lembreteEmEdicao = lembrete.id;

    document.getElementById("descricaoLembrete").value =
        lembrete.descricao;

    document.getElementById("dataHoraLembrete").value =
        formatarDataLembrete(lembrete.dataHora);

    document.getElementById("tituloModalLembrete").textContent =
        "Editar Lembrete";

    document.getElementById("botaoSalvarLembrete").textContent =
        "Salvar alterações";

    bootstrap.Modal.getOrCreateInstance(
        document.getElementById("modalLembrete")
    ).show();
}

async function salvarLembrete(event) {
    event.preventDefault();

    const dadosLembrete = {
        descricao: document.getElementById("descricaoLembrete").value.trim(),
        dataHora: document.getElementById("dataHoraLembrete").value
    };

    const editando = lembreteEmEdicao !== null;

    try {
        const resposta = await fetch(
            editando
                ? `http://localhost:3000/lembretes/${lembreteEmEdicao}`
                : "http://localhost:3000/lembretes",
            {
                method: editando ? "PUT" : "POST",
                headers: {
                    "Authorization": `Bearer ${obterToken()}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(dadosLembrete)
            }
        );

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(
                dados.erro || "Erro ao salvar lembrete."
            );
        }

        alert(editando
            ? "Lembrete atualizado com sucesso!"
            : "Lembrete cadastrado com sucesso!"
        );

        document.getElementById("formLembrete").reset();
        lembreteEmEdicao = null;

        bootstrap.Modal.getOrCreateInstance(
            document.getElementById("modalLembrete")
        ).hide();

        await carregarLembretes();

    } catch (erro) {
        console.error("Erro ao salvar lembrete:", erro);
        alert(erro.message);
    }
}

async function excluirLembrete(id) {
    if (!confirm("Deseja realmente excluir este lembrete?")) return;

    try {
        const resposta = await fetch(
            `http://localhost:3000/lembretes/${id}`,
            {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${obterToken()}`
                }
            }
        );

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(
                dados.erro || "Erro ao excluir lembrete."
            );
        }

        alert("Lembrete excluído com sucesso!");
        await carregarLembretes();

    } catch (erro) {
        console.error("Erro ao excluir lembrete:", erro);
        alert(erro.message);
    }
}




// GERENCIAMENTO DE MATÉRIAS

let disciplinaEmEdicao = null;

function abrirNovaDisciplina() {
    disciplinaEmEdicao = null;

    document.getElementById("tituloModalDisciplina").textContent =
        "Nova Matéria";

    document.getElementById("nomeDisciplina").value = "";

    document.getElementById("botaoSalvarDisciplina").textContent =
        "Salvar matéria";

    const modal = new bootstrap.Modal(
        document.getElementById("modalDisciplina")
    );

    modal.show();
}

async function carregarListaDisciplinas() {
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

        const lista = document.getElementById("listaDisciplinas");
        lista.innerHTML = "";

        if (disciplinas.length === 0) {
            lista.innerHTML =
                '<p class="text-muted">Nenhuma matéria cadastrada.</p>';
            return;
        }

        disciplinas.forEach((disciplina) => {
            const item = document.createElement("div");
            item.className =
                "d-flex justify-content-between align-items-center border rounded p-3 mb-2";

            const nome = document.createElement("strong");
            nome.textContent = disciplina.nome;

            const botoes = document.createElement("div");

            const botaoEditar = document.createElement("button");
            botaoEditar.className = "btn btn-warning btn-sm me-2";
            botaoEditar.textContent = "Editar";
            botaoEditar.onclick = () => editarDisciplina(disciplina);

            const botaoExcluir = document.createElement("button");
            botaoExcluir.className = "btn btn-danger btn-sm";
            botaoExcluir.textContent = "Excluir";
            botaoExcluir.onclick = () => excluirDisciplina(disciplina.id);

            botoes.appendChild(botaoEditar);
            botoes.appendChild(botaoExcluir);

            item.appendChild(nome);
            item.appendChild(botoes);

            lista.appendChild(item);
        });

    } catch (erro) {
        console.error("Erro ao carregar matérias:", erro);
        document.getElementById("listaDisciplinas").innerHTML =
            '<p class="text-danger">Não foi possível carregar as matérias.</p>';
    }
}

function editarDisciplina(disciplina) {
    disciplinaEmEdicao = disciplina.id;

    document.getElementById("tituloModalDisciplina").textContent =
        "Editar Matéria";

    document.getElementById("nomeDisciplina").value = disciplina.nome;

    document.getElementById("botaoSalvarDisciplina").textContent =
        "Salvar alterações";

    const modal = new bootstrap.Modal(
        document.getElementById("modalDisciplina")
    );

    modal.show();
}

async function salvarDisciplina(event) {
    event.preventDefault();

    const token = obterToken();
    const nome = document.getElementById("nomeDisciplina").value.trim();

    if (!nome) {
        alert("Digite o nome da matéria.");
        return;
    }

    const url = disciplinaEmEdicao
        ? `http://localhost:3000/disciplinas/${disciplinaEmEdicao}`
        : "http://localhost:3000/disciplinas";

    try {
        const resposta = await fetch(url, {
            method: disciplinaEmEdicao ? "PUT" : "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            },
            body: JSON.stringify({ nome })
        });

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(dados.erro || "Erro ao salvar matéria.");
        }

        alert("Matéria salva com sucesso!");

        bootstrap.Modal.getInstance(
            document.getElementById("modalDisciplina")
        ).hide();

        await carregarListaDisciplinas();
        await carregarDisciplinas();

    } catch (erro) {
        console.error(erro);
        alert(erro.message);
    }
}

async function excluirDisciplina(id) {
    if (!confirm("Deseja realmente excluir esta matéria?")) {
        return;
    }

    const token = obterToken();

    try {
        const resposta = await fetch(
            `http://localhost:3000/disciplinas/${id}`,
            {
                method: "DELETE",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const dados = await resposta.json();

        if (!resposta.ok) {
            throw new Error(dados.erro || "Erro ao excluir matéria.");
        }

        alert("Matéria excluída com sucesso!");

        await carregarListaDisciplinas();
        await carregarDisciplinas();

    } catch (erro) {
        console.error(erro);
        alert(erro.message);
    }
}




// ATUALIZAR PROGRESSO GERAL
async function atualizarProgressoGeral() {
    const token = obterToken();

    try {
        const resposta = await fetch("http://localhost:3000/metas", {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (!resposta.ok) {
            throw new Error("Erro ao buscar metas.");
        }

        const metas = await resposta.json();
       

        const percentual = metas.length > 0
            ? metas.reduce((soma, meta) => soma + Number(meta.percentual), 0) / metas.length
            : 0;

        const valor = Math.round(percentual);

        const percentualElemento = document.getElementById("percentualProgresso");
        const circulo = document.getElementById("circuloProgresso");
        const texto = document.getElementById("textoProgresso");

        if (!percentualElemento || !circulo || !texto) return;

        percentualElemento.textContent = `${valor}%`;

        circulo.style.background =
             `conic-gradient(#0d6efd ${valor}%, #e9ecef ${valor}%)`;

        texto.textContent = metas.length > 0
            ? "Média das suas metas"
            : "Cadastre uma meta para acompanhar seu progresso.";

    } catch (erro) {
        console.error("Erro ao atualizar progresso:", erro);
    }
}

// INICIALIZAÇÃO DAS PÁGINAS
document.addEventListener("DOMContentLoaded", () => {

    // TAREFAS
    if (document.getElementById("listaTarefas")) {
        carregarTarefas();

        const botao = document.getElementById("botaoNovaTarefa");
        if (botao) {
            botao.addEventListener("click", prepararNovaTarefa);
        }

        const formulario = document.getElementById("formTarefa");
        if (formulario) {
            formulario.addEventListener("submit", salvarTarefa);
        }

        if (document.getElementById("disciplinaTarefa")) {
            carregarDisciplinas();
        }
    }

    // METAS
    if (document.getElementById("listaMetas")) {
        carregarMetas();

        const formulario = document.getElementById("formMeta");
        if (formulario) {
            formulario.addEventListener("submit", salvarMeta);
        }
    }

    // LEMBRETES
    if (document.getElementById("listaLembretes")) {
        carregarLembretes();

        const formulario = document.getElementById("formLembrete");
        if (formulario) {
            formulario.addEventListener("submit", salvarLembrete);
        }
    }

    // DISCIPLINAS
    if (document.getElementById("listaDisciplinas")) {
        carregarListaDisciplinas();

        const formulario = document.getElementById("formDisciplina");
        if (formulario) {
            formulario.addEventListener("submit", salvarDisciplina);
        }
    }

    // PROGRESSO DO DASHBOARD
    if (document.getElementById("percentualProgresso")) {
        atualizarProgressoGeral();
    }
});
