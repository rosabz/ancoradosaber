
# language: pt

Funcionalidade: Autenticação e segurança do Âncora do Saber

  Cenário: Realizar login com dados corretos
    Dado que existe um usuário cadastrado
    Quando realizo login com o email e a senha corretos
    Então o sistema deve retornar o status 200

  Cenário: Impedir login com senha incorreta
    Dado que existe um usuário cadastrado
    Quando realizo login com uma senha incorreta
    Então o sistema deve retornar o status 401

  Cenário: Impedir acesso sem autenticação
    Quando tento acessar a lista de tarefas sem um token
    Então o sistema deve retornar o status 401

  Cenário: Impedir acesso com token inválido
    Quando tento acessar a lista de tarefas com um token inválido
    Então o sistema deve retornar o status 401

  Cenário: Permitir acesso às tarefas com token válido
    Dado que estou autenticado
    Quando acesso a rota "/tarefas" com token válido
    Então o sistema deve retornar o status 200

  Cenário: Permitir acesso às disciplinas com token válido
    Dado que estou autenticado
    Quando acesso a rota "/disciplinas" com token válido
    Então o sistema deve retornar o status 200

  Cenário: Permitir acesso às metas com token válido
    Dado que estou autenticado
    Quando acesso a rota "/metas" com token válido
    Então o sistema deve retornar o status 200

  Cenário: Permitir acesso aos lembretes com token válido
    Dado que estou autenticado
    Quando acesso a rota "/lembretes" com token válido
    Então o sistema deve retornar o status 200

  Cenário: Impedir cadastro de usuário sem dados obrigatórios
    Quando tento cadastrar um usuário sem preencher os dados
    Então o sistema deve retornar o status 400

  Esquema do Cenário: Criar registros
    Dado que estou autenticado
    Quando crio um registro de teste na rota "<rota>"
    Então o sistema deve retornar o status 201

    Exemplos:
      | rota        |
      | /disciplinas |
      | /tarefas     |
      | /metas       |
      | /lembretes   |

  Esquema do Cenário: Listar registros
    Dado que estou autenticado
    Quando listo os registros da rota "<rota>"
    Então o sistema deve retornar o status 200

    Exemplos:
      | rota        |
      | /disciplinas |
      | /tarefas     |
      | /metas       |
      | /lembretes   |

  Esquema do Cenário: Buscar registro pelo ID
    Dado que estou autenticado
    Quando busco um registro pelo ID na rota "<rota>"
    Então o sistema deve retornar o status 200

    Exemplos:
      | rota       |
      | /tarefas   |
      | /metas     |
      | /lembretes |

  Esquema do Cenário: Atualizar registros
    Dado que estou autenticado
    Quando atualizo um registro na rota "<rota>"
    Então o sistema deve retornar o status 200

    Exemplos:
      | rota        |
      | /disciplinas |
      | /tarefas     |
      | /metas       |
      | /lembretes   |

  Esquema do Cenário: Excluir registros
    Dado que estou autenticado
    Quando excluo um registro na rota "<rota>"
    Então o sistema deve retornar o status 200

    Exemplos:
      | rota        |
      | /disciplinas |
      | /tarefas     |
      | /metas       |
      | /lembretes   |



  Cenário: Impedir cadastro de disciplina sem nome
    Dado que estou autenticado
    Quando tento cadastrar uma disciplina sem nome
    Então o sistema deve retornar o status 400

  Cenário: Impedir cadastro de tarefa sem título
    Dado que estou autenticado
    Quando tento cadastrar uma tarefa sem título
    Então o sistema deve retornar o status 400

  Cenário: Impedir cadastro de meta sem descrição
    Dado que estou autenticado
    Quando tento cadastrar uma meta sem descrição
    Então o sistema deve retornar o status 400

  Cenário: Impedir cadastro de meta com percentual acima de 100
    Dado que estou autenticado
    Quando tento cadastrar uma meta com percentual 150
    Então o sistema deve retornar o status 400

  Cenário: Impedir cadastro de meta com percentual negativo
    Dado que estou autenticado
    Quando tento cadastrar uma meta com percentual -10
    Então o sistema deve retornar o status 400

  Cenário: Impedir cadastro de lembrete sem data
    Dado que estou autenticado
    Quando tento cadastrar um lembrete sem data
    Então o sistema deve retornar o status 400


  Esquema do Cenário: Impedir busca de registro inexistente
    Dado que estou autenticado
    Quando busco um registro inexistente na rota "<rota>"
    Então o sistema deve retornar o status 404

    Exemplos:
      | rota       |
      | /tarefas   |
      | /metas     |
      | /lembretes |


  Cenário: Impedir acesso às disciplinas sem token
    Quando tento acessar a lista de disciplinas sem um token
    Então o sistema deve retornar o status 401

  Cenário: Impedir acesso às metas sem token
    Quando tento acessar a lista de metas sem um token
    Então o sistema deve retornar o status 401

  Cenário: Impedir acesso aos lembretes sem token
    Quando tento acessar a lista de lembretes sem um token
    Então o sistema deve retornar o status 401

  Cenário: Confirmar exclusão de uma tarefa
    Dado que estou autenticado
    Quando crio e excluo uma tarefa de teste
    Então a tarefa não deve mais existir

  Cenário: Confirmar atualização de uma meta
    Dado que estou autenticado
    Quando atualizo uma meta de teste
    Então os dados da meta devem estar atualizados