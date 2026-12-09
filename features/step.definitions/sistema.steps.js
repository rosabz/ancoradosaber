
const {
    Given,
    When,
    Then,
    Before
} = require("@cucumber/cucumber");

const assert = require("node:assert");

const API_URL = process.env.API_URL || "http://localhost:3000";

let usuario;

Before(async function () {
    usuario = {
        nome: "Usuario Teste",
        email: `teste${Date.now()}@email.com`,
        senha: "123456"
    };

    // Cadastra um usuário para os testes de login
    const resposta = await fetch(`${API_URL}/usuarios`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(usuario)
    });

    assert.strictEqual(
        resposta.status,
        201,
        "Não foi possível cadastrar o usuário de teste."
    );
});

Given("que existe um usuário cadastrado", function () {
    assert.ok(usuario.email);
});

When(
    "realizo login com o email e a senha corretos",
    async function () {
        this.resposta = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: usuario.email,
                senha: usuario.senha
            })
        });
    }
);

When(
    "realizo login com uma senha incorreta",
    async function () {
        this.resposta = await fetch(`${API_URL}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: usuario.email,
                senha: "senhaerrada"
            })
        });
    }
);

When(
    "tento acessar a lista de tarefas sem um token",
    async function () {
        this.resposta = await fetch(`${API_URL}/tarefas`);
    }
);

Then(
    "o sistema deve retornar o status {int}",
    function (statusEsperado) {
        assert.strictEqual(
            this.resposta.status,
            statusEsperado
        );
    }
);

When(
    "tento acessar a lista de tarefas com um token inválido",
    async function () {
        this.resposta = await fetch(`${API_URL}/tarefas`, {
            headers: {
                Authorization: "Bearer token_invalido"
            }
        });
    }
);

Given("que estou autenticado", async function () {
    const respostaLogin = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            email: usuario.email,
            senha: usuario.senha
        })
    });

    const dados = await respostaLogin.json();

    this.token = dados.token;
    this.usuarioId = dados.usuario.id;

    assert.ok(this.token, "O login não retornou um token JWT.");
    assert.ok(this.usuarioId, "O login não retornou o ID do usuário.");
});


When(
    "acesso a rota {string} com token válido",
    async function (rota) {
        this.resposta = await fetch(`${API_URL}${rota}`, {
            headers: {
                Authorization: `Bearer ${this.token}`
            }
        });
    }
);

When(
    "tento cadastrar um usuário sem preencher os dados",
    async function () {
        this.resposta = await fetch(`${API_URL}/usuarios`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({})
        });
    }
);

// Cria um registro para utilizar nos testes
async function criarRegistro(contexto, rota) {
    let dados = {};

    if (rota === "/disciplinas") {
        dados = {
            nome: `Disciplina ${Date.now()}`
        };
    }

    if (rota === "/tarefas") {
        // Primeiro cria uma disciplina para associar à tarefa
        const respostaDisciplina = await fetch(`${API_URL}/disciplinas`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${contexto.token}`
            },
            body: JSON.stringify({
                nome: `Disciplina ${Date.now()}`
            })
        });

        assert.strictEqual(respostaDisciplina.status, 201);

        const disciplina = await respostaDisciplina.json();

        dados = {
            titulo: "Estudar para a prova",
            descricao: "Revisar o conteúdo",
            status: "pendente",
            disciplinaId: disciplina.id
        };
    }

    if (rota === "/metas") {
        dados = {
            descricao: "Estudar todos os dias",
            percentual: 50
        };
    }

    if (rota === "/lembretes") {
        dados = {
            descricao: "Lembrar de estudar",
            dataHora: "2027-01-10T10:00:00"
        };
    }

    contexto.resposta = await fetch(`${API_URL}${rota}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${contexto.token}`
        },
        body: JSON.stringify(dados)
    });

    assert.strictEqual(
        contexto.resposta.status,
        201,
        `Não foi possível criar um registro em ${rota}.`
    );

    const registro = await contexto.resposta.json();

    contexto.recursoId = registro.id;

    assert.ok(contexto.recursoId, "O registro não retornou um ID.");
}

// Criação
When(
    "crio um registro de teste na rota {string}",
    async function (rota) {
        await criarRegistro(this, rota);
    }
);

// Listagem
When(
    "listo os registros da rota {string}",
    async function (rota) {
        await criarRegistro(this, rota);

        this.resposta = await fetch(`${API_URL}${rota}`, {
            headers: {
                Authorization: `Bearer ${this.token}`
            }
        });
    }
);

// Busca pelo ID
When(
    "busco um registro pelo ID na rota {string}",
    async function (rota) {
        await criarRegistro(this, rota);

        this.resposta = await fetch(
            `${API_URL}${rota}/${this.recursoId}`,
            {
                headers: {
                    Authorization: `Bearer ${this.token}`
                }
            }
        );
    }
);

// Atualização
When(
    "atualizo um registro na rota {string}",
    async function (rota) {
        await criarRegistro(this, rota);

        let dados = {};

        if (rota === "/disciplinas") {
            dados = { nome: "Disciplina atualizada" };
        }

        if (rota === "/tarefas") {
            dados = {
                titulo: "Tarefa atualizada",
                status: "em andamento"
            };
        }

        if (rota === "/metas") {
            dados = {
                descricao: "Meta atualizada",
                percentual: 75
            };
        }

        if (rota === "/lembretes") {
            dados = {
                descricao: "Lembrete atualizado",
                dataHora: "2027-01-11T10:00:00"
            };
        }

        this.resposta = await fetch(
            `${API_URL}${rota}/${this.recursoId}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${this.token}`
                },
                body: JSON.stringify(dados)
            }
        );
    }
);

// Exclusão
When(
    "excluo um registro na rota {string}",
    async function (rota) {
        await criarRegistro(this, rota);

        this.resposta = await fetch(
            `${API_URL}${rota}/${this.recursoId}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${this.token}`
                }
            }
        );
    }
);


// Impedir cadastro de disciplina sem nome
When(
    "tento cadastrar uma disciplina sem nome",
    async function () {
        this.resposta = await fetch(`${API_URL}/disciplinas`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${this.token}`
            },
            body: JSON.stringify({})
        });
    }
);

// Impedir cadastro de tarefa sem título
When(
    "tento cadastrar uma tarefa sem título",
    async function () {
        // Cria uma disciplina para atender ao relacionamento obrigatório
        const respostaDisciplina = await fetch(`${API_URL}/disciplinas`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${this.token}`
            },
            body: JSON.stringify({
                nome: `Disciplina teste ${Date.now()}`
            })
        });

        const disciplina = await respostaDisciplina.json();

        assert.strictEqual(respostaDisciplina.status, 201);

        this.resposta = await fetch(`${API_URL}/tarefas`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${this.token}`
            },
            body: JSON.stringify({
                descricao: "Teste de tarefa",
                disciplinaId: disciplina.id
            })
        });
    }
);

// Impedir cadastro de meta sem descrição
When(
    "tento cadastrar uma meta sem descrição",
    async function () {
        this.resposta = await fetch(`${API_URL}/metas`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${this.token}`
            },
            body: JSON.stringify({
                percentual: 50
            })
        });
    }
);

// Impedir percentual acima de 100
When(
    "tento cadastrar uma meta com percentual {int}",
    async function (percentual) {
        this.resposta = await fetch(`${API_URL}/metas`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${this.token}`
            },
            body: JSON.stringify({
                descricao: "Meta de teste",
                percentual
            })
        });
    }
);

// Impedir cadastro de lembrete sem data
When(
    "tento cadastrar um lembrete sem data",
    async function () {
        this.resposta = await fetch(`${API_URL}/lembretes`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${this.token}`
            },
            body: JSON.stringify({
                descricao: "Lembrete sem data"
            })
        });
    }
);



When(
    "busco um registro inexistente na rota {string}",
    async function (rota) {
        this.resposta = await fetch(
            `${API_URL}${rota}/999999999`,
            {
                headers: {
                    Authorization: `Bearer ${this.token}`
                }
            }
        );
    }
);



When(
    "tento acessar a lista de disciplinas sem um token",
    async function () {
        this.resposta = await fetch(`${API_URL}/disciplinas`);
    }
);

When(
    "tento acessar a lista de metas sem um token",
    async function () {
        this.resposta = await fetch(`${API_URL}/metas`);
    }
);

When(
    "tento acessar a lista de lembretes sem um token",
    async function () {
        this.resposta = await fetch(`${API_URL}/lembretes`);
    }
);



When(
    "crio e excluo uma tarefa de teste",
    async function () {
        await criarRegistro(this, "/tarefas");

        assert.strictEqual(this.resposta.status, 201);

        this.resposta = await fetch(
            `${API_URL}/tarefas/${this.recursoId}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${this.token}`
                }
            }
        );

        assert.strictEqual(this.resposta.status, 200);
    }
);

Then(
    "a tarefa não deve mais existir",
    async function () {
        this.resposta = await fetch(
            `${API_URL}/tarefas/${this.recursoId}`,
            {
                headers: {
                    Authorization: `Bearer ${this.token}`
                }
            }
        );

        assert.strictEqual(this.resposta.status, 404);
    }
);



When(
    "atualizo uma meta de teste",
    async function () {
        await criarRegistro(this, "/metas");

        assert.strictEqual(this.resposta.status, 201);

        this.resposta = await fetch(
            `${API_URL}/metas/${this.recursoId}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${this.token}`
                },
                body: JSON.stringify({
                    descricao: "Meta atualizada pelo teste",
                    percentual: 75
                })
            }
        );

        assert.strictEqual(this.resposta.status, 200);
    }
);


Then(
    "os dados da meta devem estar atualizados",
    async function () {
        this.resposta = await fetch(
            `${API_URL}/metas/${this.recursoId}`,
            {
                headers: {
                    Authorization: `Bearer ${this.token}`
                }
            }
        );

        assert.strictEqual(this.resposta.status, 200);

        const meta = await this.resposta.json();

        assert.strictEqual(
            meta.descricao,
            "Meta atualizada pelo teste"
        );

        assert.strictEqual(
            Number(meta.percentual),
            75
        );
    }
);
