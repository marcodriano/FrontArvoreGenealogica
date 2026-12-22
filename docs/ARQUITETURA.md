# Arquitetura

Visão do sistema inteiro: interface (este repositório) e API ([BackArvoreGenealogica](https://github.com/marcodriano/BackArvoreGenealogica)).

```mermaid
flowchart LR
  N[Navegador<br/>React, na Vercel] -->|JSON + token JWT| A[API<br/>Express, no Render]
  A -->|Mongoose| M[(MongoDB Atlas)]
```

## Modelo de dados

```mermaid
erDiagram
  USER ||--o{ MEMBER : "é dono de"
  MEMBER }o--o{ MEMBER : "parents (biológica ou adotiva)"
  MEMBER }o--o{ MEMBER : "partners"
  USER {
    string name
    string email
    string passwordHash
    boolean isGuest
    ObjectId focusMember
    date expiresAt
  }
  MEMBER {
    ObjectId owner
    string name
    string gender
    string birthDate
    string deathDate
    string birthPlace
    string notes
    date expiresAt
  }
```

## Organização da interface

| Pasta | Conteúdo |
|---|---|
| `src/lib` | Regras sem React: parentesco, desenho, datas |
| `src/components/tree` | Desenho da árvore: pessoa, galho, câmera e legenda |
| `src/components` | Painel, diálogos, formulários e barra superior |
| `src/hooks` | Dados da família, medidas da tela e espera do servidor |
| `src/context` | Sessão de quem está usando |
| `src/pages` | Entrada e árvore |
| `src/services` | Chamadas à API |

## Decisões

**Guardar vínculos, não rótulos.** A primeira versão guardava "avô" como texto. Isso não diz avô de quem, e muda conforme quem olha. Agora só existem pais e cônjuges, e os rótulos são calculados a partir da pessoa central.

**Datas como texto.** Em genealogia é comum saber só o ano. Além disso, o tipo `Date` guarda um instante em UTC: 10 de maio à meia-noite aparecia como 9 de maio no Brasil. O texto `AAAA`, `AAAA-MM` ou `AAAA-MM-DD` resolve os dois problemas e continua ordenável.

**Casais como um bloco no desenho.** O dagre não garante que dois nós fiquem lado a lado. Entregar o casal como um nó só, e dividi-lo depois, garante. Quem casou mais de uma vez fica entre os cônjuges.

**Toda escrita devolve a árvore inteira.** Um vínculo pode alterar várias pessoas. Com até 500 por conta, devolver a lista completa evita que a tela e o banco divirjam.

**Uma família por visitante.** Uma conta de demonstração compartilhada seria bagunçada pelo primeiro visitante. Cada um recebe uma cópia, que o próprio MongoDB apaga depois de 24 horas (índice TTL).

**Token no `localStorage`.** É simples e funciona com interface e API em domínios diferentes. Em troca, um script malicioso na página poderia lê-lo; um cookie `HttpOnly` evitaria isso, mas exigiria proteção contra CSRF e os dois lados no mesmo domínio.

## Limitações conhecidas

- Em famílias com muitos casamentos entre os mesmos ramos, alguns galhos ainda se cruzam.
- As gravações que alteram várias pessoas não usam transação, para funcionar também em um MongoDB local simples. Se o servidor cair no meio, um casamento pode ficar registrado só de um lado.
- Não há recuperação de senha, porque o projeto não envia e-mails.
- Cada árvore pertence a uma conta só. Não há compartilhamento.
