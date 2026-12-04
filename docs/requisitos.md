# Requisitos

O enunciado é curto: um parágrafo da dona do hotel, um JSON de rascunho e a lista do que entregar.
Este documento parte do que ela pede e, assunto por assunto, descreve como o sistema se comporta.
Onde o enunciado não diz nada, a decisão tomada vem junto com o motivo; as que dependem da cliente
estão marcadas com **🟡 confirmar com a cliente**.

## O que foi pedido

A PetzIn, hotel e creche para pets, quer um sistema web simples para gerenciar pets e reservas de hospedagem.

A entrega tem três partes:

- **Análise do rascunho**: apontar os problemas e responder *o que acontece se o Carlos mudar de telefone* e
  *como buscar o histórico médico do Rex individualmente* — feita em [`analise-e-modelagem.md`](analise-e-modelagem.md);
- **Modelo corrigido**, separando donos, pets e reservas;
- **Sistema funcionando**: API REST sobre o modelo, interface componentizada consumindo a API, repositório público
  e README com passo a passo para rodar, tecnologias e a análise.

A avaliação olha qualidade de código, modelagem, tratamento de exceções (datas inválidas, IDs inexistentes) e Docker.

---

## Tutores

*No enunciado:* cadastrar o nome do dono; o rascunho traz também `telefone_dono`.

- Cadastrar, editar, listar (com busca por nome ou telefone), consultar e excluir tutores.
- Um tutor tem **nome e telefone**, ambos obrigatórios. O enunciado só cita esses dois; e-mail e CPF ficaram de fora.
- O telefone é guardado só com dígitos (10 a 13), para que formatos diferentes do mesmo número sejam iguais.
- **Tutor com pets não pode ser excluído** (`409`): apagar o tutor deixaria pets e reservas sem dono.

## Pets

*No enunciado:* cadastrar nome e raça do pet; o hotel recebe cachorros, gatos e outros animais.

- Cadastrar, editar, listar (busca por nome, filtro por espécie e por tutor), consultar e excluir pets.
- Todo pet pertence a um tutor e tem **nome e espécie** obrigatórios; a raça é opcional.
- A espécie vem de uma lista — começa com **cachorro, gato, outro** — e não de texto livre, porque a regra do canil
  depende dela: "Cachorra" ou "cão" escritos à mão quebrariam a verificação. A recepção pode cadastrar espécies
  novas (sem repetir nome); só cachorro divide canil.
- **Pet com reservas não pode ser excluído** (`409`), para não apagar o histórico de hospedagens.

## Histórico médico

*No enunciado:* a pergunta sobre como buscar o histórico médico do Rex individualmente.

- Cada pet tem seu próprio histórico, independente de reservas.
- Um registro tem **tipo** (vacina, consulta, medicação, alergia ou observação), **data** e **descrição**.
- A lista vem do mais recente para o mais antigo e pode ser filtrada por tipo.
- Data futura é recusada: o histórico registra o que já aconteceu.
- É possível remover um registro lançado por engano; o histórico nunca é apagado junto com outro cadastro.

## Canis

*No enunciado:* o hotel tem 15 canis.

- Os 15 canis já existem quando o sistema sobe (criados por uma migration) e não são criados nem apagados pela interface.
- Um canil pode ser **desativado** (reforma, manutenção) e reativado. Canil inativo não recebe reservas.
- **Não se desativa um canil com reserva em andamento ou futura** (`409`): os hóspedes já confirmados ficariam sem lugar.
- O sistema **escolhe o canil sozinho** — o livre de menor número. A recepção não precisa saber qual está vago.

## Quem divide canil

*No enunciado:* até dois cachorros no mesmo canil, se forem da mesma família.

- Uma reserva ocupa **um canil** com **1 ou 2 pets**, sem repetir pet.
- Dois pets só dividem se forem **os dois cachorros** e do **mesmo tutor**.
- Gatos e outros animais ficam sozinhos, mas também ocupam um dos 15 canis: os canis são a capacidade total do hotel.
  🟡 confirmar com a cliente.
- "Mesma família" foi lido como **mesmo tutor**. Um casal com cadastros separados não poderia juntar os cães.
  🟡 confirmar com a cliente.

## Preço

*No enunciado:* valor fixo por canil usado, por dia.

- O preço é **por canil**, não por pet: um ou dois cachorros no mesmo canil pagam a mesma diária.
- Diária conta **noites**: entrada dia 10 e saída dia 15 são 5 diárias, e o dia de saída fica livre para outra
  entrada. O rascunho confirma: R$ 350 ÷ 5 noites = R$ 70 exatos (contando 6 dias, daria R$ 58,33).
  🟡 confirmar com a cliente.
- A diária começa em **R$ 70,00** e pode ser alterada. Cada alteração fica registrada.
- A reserva **copia a diária do momento** em que foi feita: mudar o preço não altera reservas já confirmadas.
- Valores em decimal exato, nunca ponto flutuante.

## Reservas

*No enunciado:* registrar reservas com data de entrada e de saída.

**Antes de reservar**, a recepção consulta um período e vê quantos canis estão livres, as diárias e o valor.

**Para criar**, informa tutor, pets e período. A reserva só é aceita se tudo abaixo for verdade, e cada
recusa tem uma resposta própria:

| Verificação | Se falhar |
|---|---|
| Tutor e pets existem | `404` |
| Datas no formato `AAAA-MM-DD` e reais (`2026-02-30` não existe) | `400` |
| Saída depois da entrada | `422` |
| Entrada hoje ou no futuro, no fuso do hotel (Manaus) | `422` |
| No máximo 90 diárias, entrada até 1 ano à frente | `422` |
| Pets do tutor informado; 1 ou 2; dois só se forem cachorros | `422` |
| Nenhum dos pets já hospedado em período que se sobrepõe | `409` |
| Pelo menos um canil ativo livre durante **todo** o período | `409` — hotel lotado |

Os limites de 90 diárias e 1 ano evitam datas digitadas errado (ano 2062) e valores absurdos. 🟡 confirmar com a cliente.

**Hotel lotado**

*No enunciado:* não aceitar reservas se o hotel estiver lotado naquelas datas.

A regra vale também quando duas reservas são confirmadas ao mesmo tempo (duas abas, duas pessoas, clique
duplo): nunca há dois hóspedes no mesmo canil na mesma noite. A garantia é dupla: na aplicação e no próprio
banco. Detalhes em [`arquitetura.md`](arquitetura.md).

**Cancelar**: só antes da data de entrada. A reserva cancelada continua no histórico, com a data do
cancelamento, e libera o canil. Reservas nunca são apagadas. 🟡 confirmar a política de cancelamento com a cliente.

**Listar**: filtros por período, tutor, pet e status.

## Acesso

O enunciado não fala de usuários, mas um sistema com dados de clientes não pode ficar aberto.

- Cadastro e login com e-mail e senha. Quem se cadastra é **administrador**: é um sistema interno, sem papéis.
- Tudo exige login, exceto cadastro, login, renovação de sessão e a checagem de saúde.
- A sessão é renovada sem pedir a senha de novo (refresh token).

---

## Telas

| Tela | Conteúdo |
|---|---|
| Painel | Entradas e saídas do dia, ocupação dos canis |
| Tutores | Lista com busca, cadastro, edição, pets do tutor |
| Pets | Lista com busca e filtro por espécie; ficha com histórico médico e hospedagens |
| Nova reserva | Tutor → pets → período → disponibilidade e valor → confirmar |
| Reservas | Lista com filtros e cancelamento |
| Configurações | Diária atual e histórico; ativar/desativar canis |

## Como o sistema deve se comportar por dentro

- **Erros claros, nunca 500 por culpa do dado:** 400 para formato inválido, 404 para ID inexistente,
  409 para conflito com o estado atual, 422 para regra de negócio. Todos no mesmo formato de resposta.
- **Regras críticas também no banco:** sobreposição no canil e do pet, limite de pets, coerência de valores.
- **Concorrência comprovada por teste** contra PostgreSQL real.
- **Datas como datas de calendário** (sem horário, sem bug de fuso) e dinheiro em decimal exato.
- **Docker:** API e front sobem isolados, cada um com seu compose; o compose da raiz sobe tudo.
- **Testes automatizados** das regras (unidade) e da API (e2e com banco real).
- **Migrations versionadas**, incluindo os dados iniciais (canis e diária).

## Ficou para depois - Se fosse produto real

- Pagamentos (sinal, pagamento parcial, saldo): o rascunho mistura preço com pagamento; o sistema registra o
  preço, e o pagamento seria um módulo próprio.
- Check-in, check-out antecipado e no-show.
- Alterar datas de uma reserva existente.
- Papéis de acesso e recuperação de senha.
- Notificações e relatórios.
- Cadastro de novos canis.
