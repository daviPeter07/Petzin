# Análise e modelagem de dados

## 1. O rascunho recebido

```json
{
  "id_reserva": 901,
  "nome_do_dono": "Carlos Almeida",
  "telefone_dono": "11999999999",
  "nome_do_pet": "Rex e Bolinha",
  "raca_do_pet": "Labrador e Poodle",
  "data_entrada": "2023-11-10",
  "data_saida": "2023-11-15",
  "numero_do_canil": 5,
  "valor_total_pago": 350.00
}
```

O rascunho guarda uma reserva como uma linha de planilha. A leitura abaixo passa por cada campo,
mostra o que ele esconde e para onde vai no modelo novo.

## 2. Campo a campo

### `id_reserva: 901`

É o único identificador do registro, e ele identifica só a reserva. O Carlos, o Rex e o Bolinha não têm
identidade própria: existem apenas enquanto essa reserva existir.

**Vira:** `reservations.id`, e ganham `id` próprio também `owners`, `pets` e `kennels`.

### `nome_do_dono` e `telefone_dono`

O dono é escrito de novo em cada reserva e reconhecido só pelo nome. Dois "Carlos Almeida" diferentes
viram a mesma pessoa; um erro de digitação cria um dono novo.

> **E se o Carlos mudar de telefone?**
> No rascunho, o número está copiado em todas as reservas dele. É preciso achar e alterar cada uma, e
> nem dá para achar com segurança, porque a busca seria pelo nome. Qualquer reserva esquecida guarda
> o número antigo, e o sistema passa a ter dois telefones para a mesma pessoa sem saber qual vale.
>
> No modelo novo, o telefone mora em `owners.phone` e as reservas só apontam para o tutor (`owner_id`).
> Mudar o telefone é atualizar uma linha; todas as reservas, antigas e futuras, enxergam o número novo.

**Vira:** tabela `owners`. O telefone é guardado só com dígitos, para "(11) 99999-9999" e "11999999999"
serem o mesmo número.

### `nome_do_pet: "Rex e Bolinha"` e `raca_do_pet: "Labrador e Poodle"`

Dois animais dentro de um texto. Quem é Labrador depende da ordem das palavras; não dá para contar,
filtrar nem consultar um deles sozinho. Também falta a **espécie**, e sem ela a regra "até dois
**cachorros** por canil" não tem como ser verificada.

> **Como buscar o histórico médico do Rex individualmente?**
> No rascunho, não há como: o Rex não é um registro, é um pedaço de frase. Não existe onde pendurar
> uma vacina ou uma consulta, e uma busca por `'%Rex%'` traria qualquer outro Rex.
>
> No modelo novo, o Rex é uma linha em `pets`, e o histórico fica em `health_records` ligado a ele
> (`pet_id`): `GET /api/v1/pets/:id/health-records`. O histórico existe mesmo que o Rex nunca tenha se hospedado.

**Vira:** uma linha por animal em `pets` (com `species` e `breed`), e `reservation_pets` dizendo quais
pets estão em cada reserva.

### `data_entrada` e `data_saida`

São texto sem regra: nada impede saída antes da entrada ou um `2023-02-30`. Também não dizem se o
dia de saída é cobrado. O próprio rascunho responde: R$ 350 por 5 noites (10 a 15) dá R$ 70 exatos;
contando 6 dias, daria R$ 58,33. Então a diária é por **noite** e o dia de saída fica livre.

**Vira:** `check_in` e `check_out` do tipo `DATE`, com `CHECK (check_out > check_in)` e intervalo
semiaberto `[entrada, saída)`.

### `numero_do_canil: 5`

Um número solto. Nada impede o canil 16, nem uma segunda reserva no canil 5 nas mesmas datas, que é
justamente o overbooking que a cliente quer evitar.

**Vira:** tabela `kennels` com os 15 canis e uma constraint `EXCLUDE` que impede, no próprio banco,
duas reservas confirmadas no mesmo canil com períodos sobrepostos.

### `valor_total_pago: 350.00`

Um número só que mistura duas coisas: quanto a estadia custa e quanto foi pago. Não registra a diária
usada, então, se o preço mudar, não dá para conferir reservas antigas. Em ponto flutuante, ainda
acumula erro de arredondamento.

**Vira:** `daily_rate` (a diária copiada no momento da reserva), `nights` e `total_amount`, em `NUMERIC`.
Pagamento fica fora do escopo, como próximo passo.

### O que não está no rascunho

Não há **status**: uma reserva cancelada seria igual a uma ativa e continuaria ocupando o canil.

**Vira:** `status` (`CONFIRMED` ou `CANCELLED`) e `cancelled_at`. Reserva não é apagada.

## 3. Modelo corrigido

### 3.1 Diagrama

```mermaid
erDiagram
    owners ||--o{ pets : "possui"
    owners ||--o{ reservations : "faz"
    pets ||--o{ health_records : "tem"
    kennels ||--o{ reservations : "ocupado por"
    reservations ||--|{ reservation_pets : "hospeda"
    pets ||--o{ reservation_pets : "participa"
    species ||--o{ pets : "classifica"

    owners {
        uuid id PK
        varchar name
        varchar phone "só dígitos"
    }
    species {
        uuid id PK
        varchar name "único"
        boolean can_share_kennel
    }
    pets {
        uuid id PK
        uuid owner_id FK
        uuid species_id FK
        varchar name
        varchar breed "opcional"
    }
    health_records {
        uuid id PK
        uuid pet_id FK
        enum type "VACCINE | CONSULTATION | MEDICATION | ALLERGY | NOTE"
        text description
        date recorded_on
    }
    kennels {
        uuid id PK
        smallint number "1 a 15"
        boolean active
    }
    daily_rates {
        uuid id PK
        numeric amount
        timestamptz created_at
    }
    reservations {
        uuid id PK
        uuid owner_id FK
        uuid kennel_id FK
        date check_in
        date check_out
        int nights
        numeric daily_rate "cópia da diária"
        numeric total_amount
        enum status "CONFIRMED | CANCELLED"
        timestamptz cancelled_at
    }
    reservation_pets {
        uuid reservation_id PK, FK
        uuid pet_id PK, FK
        uuid owner_id FK
        smallint slot "1 ou 2"
        date check_in
        date check_out
        enum status
    }
```

`users` (funcionários que acessam o sistema) fica fora do diagrama por não se relacionar com o domínio.

### 3.2 A reserva do rascunho no modelo novo

```json
{
  "owner":  { "id": "o-1", "name": "Carlos Almeida", "phone": "11999999999" },
  "pets": [
    { "id": "p-1", "ownerId": "o-1", "name": "Rex",     "species": "DOG", "breed": "Labrador" },
    { "id": "p-2", "ownerId": "o-1", "name": "Bolinha", "species": "DOG", "breed": "Poodle" }
  ],
  "reservation": {
    "id": "r-1",
    "ownerId": "o-1",
    "kennel": { "number": 5 },
    "checkIn": "2023-11-10",
    "checkOut": "2023-11-15",
    "nights": 5,
    "dailyRate": "70.00",
    "totalAmount": "350.00",
    "status": "CONFIRMED",
    "petIds": ["p-1", "p-2"]
  }
}
```

### 3.3 Entidades

| Tabela | Papel | Decisões |
|---|---|---|
| `owners` | Tutor (dono) | Contato em um único lugar. Telefone normalizado para dígitos, para "(11) 99999-9999" e "11999999999" serem o mesmo número. |
| `species` | Espécies | Tabela, para a recepção cadastrar espécies novas (coelho, calopsita…). `can_share_kennel` diz quem divide canil: só Cachorro. O gatilho de `reservation_pets` lê essa coluna. |
| `pets` | Cada animal | Espécie por FK para `species` (a regra do canil depende dela). Raça opcional, porque "outros animais" podem não ter. `ON DELETE RESTRICT` para o tutor: tutor com pets não é apagado. |
| `health_records` | Histórico médico | Por pet, com tipo e data. `ON DELETE RESTRICT`: o histórico nunca some junto com outro registro. |
| `kennels` | Os 15 canis | Criados por uma migration; `CHECK (number BETWEEN 1 AND 15)`. Canil inativo não recebe reservas. |
| `daily_rates` | Histórico da diária | Alterar a diária insere um novo valor (o atual é o mais recente). O histórico permite auditar quando o preço mudou. |
| `reservations` | Estadia em **um** canil | Guarda a diária usada (`daily_rate`) e o total, para que mudar o preço não altere reservas existentes. `status` + `cancelled_at`: reserva nunca é apagada. |
| `reservation_pets` | Quais pets estão na reserva | Tabela de associação (N:N). Carrega `owner_id` e o período da reserva para que o próprio banco valide as regras abaixo. |

### 3.4 Regras garantidas pelo banco

A aplicação valida tudo antes e responde com mensagens claras; o banco é a última linha de defesa,
válida mesmo diante de requisições simultâneas ou de alguém escrevendo direto no banco.

| Regra | Como o banco garante |
|---|---|
| Um canil não tem duas reservas confirmadas no mesmo período (**overbooking**) | `EXCLUDE USING gist (kennel_id WITH =, daterange(check_in, check_out, '[)') WITH &&) WHERE (status = 'CONFIRMED')` |
| Um pet não está em duas reservas confirmadas ao mesmo tempo | O mesmo `EXCLUDE`, em `reservation_pets`, usando `pet_id` |
| O período de `reservation_pets` é sempre o da reserva | FK composta `(reservation_id, owner_id, check_in, check_out, status)` → `reservations` com `ON UPDATE CASCADE`: cancelar a reserva atualiza as linhas dos pets automaticamente |
| Todos os pets da reserva são do tutor da reserva | FK composta `(pet_id, owner_id)` → `pets(id, owner_id)` |
| No máximo 2 pets por canil | `slot` com `CHECK (slot IN (1, 2))` + `UNIQUE (reservation_id, slot)` |
| Dois pets no mesmo canil só se forem cachorros | Trigger em `reservation_pets` |
| Um pet que divide canil numa reserva confirmada em aberto não muda para uma espécie que não divide | Trigger `BEFORE UPDATE OF species_id` em `pets` (usa a data do banco; a API confere antes, no fuso do hotel) |
| Saída depois da entrada; diárias e total coerentes | `CHECK (check_out > check_in)`, `CHECK (nights = check_out - check_in)`, `CHECK (total_amount = nights * daily_rate)`, `CHECK (nights <= 90)` |
| Reserva cancelada tem data de cancelamento, e só ela | `CHECK ((status = 'CANCELLED') = (cancelled_at IS NOT NULL))` |
| Canil válido; valores positivos | `CHECK (number BETWEEN 1 AND 15)`, `CHECK (amount > 0)` |

`daterange(check_in, check_out, '[)')` é um intervalo semiaberto: o dia de saída não é ocupado,
então uma saída e uma entrada no mesmo dia, no mesmo canil, não conflitam.

### 3.5 Tipos

- **Datas de calendário** (`check_in`, `check_out`, `recorded_on`) são `DATE` e trafegam como `AAAA-MM-DD`,
  sem horário: evita o clássico bug de fuso em que `2025-11-10` vira 09/11 à noite. "Hoje" é calculado no
  fuso do hotel (`America/Manaus`).
- **Dinheiro** é `NUMERIC(10,2)` no banco e string decimal na API (`"350.00"`); os cálculos são em centavos inteiros.
- **IDs** são UUID: não expõem volume de cadastros nem permitem adivinhar IDs vizinhos.

## 4. Regras que moldaram o modelo

As regras completas, assunto por assunto, estão em
[`requisitos.md`](requisitos.md). Resumo das que mais afetam o modelo:

- **Diária = noite**, intervalo `[entrada, saída)`. O próprio rascunho confirma: R$ 350 ÷ 5 noites = R$ 70,00 exatos.
- **"Mesma família" = mesmo tutor.**
- **Só cachorros dividem canil**; gatos e outros animais ocupam um canil sozinhos.
- **O sistema escolhe o canil** livre de menor número; a recepção não precisa saber qual está vago.
- **Hotel lotado** = nenhum canil ativo livre durante todo o período.
- **Preço por canil**, não por pet: 1 ou 2 cachorros no mesmo canil pagam a mesma diária.
