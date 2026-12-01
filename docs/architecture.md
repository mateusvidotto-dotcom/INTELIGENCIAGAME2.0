# Arquitetura Mind Forge Omega

## Experiência publicada no GitHub Pages

A página inicial publicada é uma aplicação estática e independente. A entrada principal é `index.html`, que carrega:

- `question-bank.js`: banco de questões integrado à experiência principal;\n- `portuguese-forge.js`: expansão autoral de Português, carregada após o banco público e antes do controlador;\n- `scripts/core/question-context.js`: resolução, validação e renderização dos estímulos associados às questões;
- `english-forge.js` e `english-forge.css`: trilha de inglês A1–C2;
- `logic-forge.js` e `logic-forge.css`: quarto pilar de lógica e programação;
- `service-worker.js` e `manifest.webmanifest`: instalação PWA e cache do app shell.

O progresso dos módulos estáticos permanece no armazenamento do navegador. O painel principal migra `mindforge.v3` para `mfo:main:v4` sem apagar a cópia antiga; English Forge migra para `mfo:english:v2`; Logic Forge usa `mfo:logic-forge:v1`. Não há sincronização automática entre aparelhos. Um backup versionado reúne os três módulos e as preferências visuais.

## Núcleo modular adicional

O diretório `scripts/` contém outra arquitetura, com registro de módulos, questões, revisão, adaptação e experiências adicionais. Esses arquivos **não são todos importados pela página estática raiz**. O `scripts/app.js` representa uma experiência modular separada/alternativa; não deve ser descrito como se todos os seus laboratórios já estivessem integrados ao site publicado.

## Python Core

O backend FastAPI em `backend/app` funciona localmente com SQLite. Ele valida payloads com Pydantic e oferece endpoints para currículo, geração e correção de exercícios, tentativas, revisões, recomendações e diagnóstico heurístico.

- Não possui autenticação multiusuário.
- Não deve ser publicado diretamente na internet.
- Não sincroniza o progresso do site estático por padrão.
- A estimativa de domínio é heurística, não diagnóstico, QI nem avaliação psicométrica.

## Tutor IA opcional

O `worker/src/index.js` é um proxy separado para a Responses API. A chave fica como segredo do Worker, não no JavaScript público. O Tutor integrado só funciona quando o administrador configura o Worker e a pessoa fornece sua URL na interface. O Python Core não tem provedor de IA próprio.

O Worker restringe a origem por CORS, mas CORS não é autenticação. O binding `TUTOR_RATE_LIMITER` é obrigatório e está declarado em `worker/wrangler.toml`; o Worker falha de forma segura quando ele não está configurado ou fica indisponível. O limite nativo é aproximado por localização Cloudflare e por IP, não substitui um teto global do provedor. Mensagens enviadas ao Tutor deixam o aparelho e devem ser tratadas como conteúdo externo.

## Limites conhecidos

- A PWA armazena o app shell após a primeira visita online; serviços externos, voz e Tutor não se tornam offline.
- O executor de código Python/JavaScript dos estudantes ainda não está disponível na página publicada. Logic Forge ensina raciocínio e leitura de exemplos sem executar código arbitrário.
- A revisão de Logic Forge usa intervalos simples de 1, 3, 7, 14 e 30 dias. Não é FSRS nem SM-2 validado.
- As preferências visuais incluem Forja, Luz, Alto contraste, Explorador, Calmo e modo automático, além de redução de movimento. A acessibilidade automatizada verifica estrutura básica; não certifica WCAG 2.2 AA nem substitui leitor de tela, testes de teclado e avaliação humana.

## Implantação futura

Para sincronização ou backend público, exigir autenticação, autorização, isolamento por usuário, proteção de segredos, limitação de requisições, política de retenção, backups e revisão de segurança. Manter o frontend estático como experiência de fallback.


## Contexto e estímulos das questões — v2.4

A ordem efetiva de carregamento da aplicação publicada é: `question-bank.js` → `portuguese-forge.js` → `scripts/core/question-context.js` → módulos independentes → `scripts/site.js`. A extensão de Português insere unidades autorais no mesmo `MIND_FORGE_BANK` usado pelo controlador; não cria uma segunda tela ou aplicação.

`MindForgeQuestionContext` resolve o estímulo da questão (metadado específico, estímulo da unidade ou `passage` legado). Renderiza texto, fórmula, tabela, gráfico e imagem local, escapa conteúdo textual e rejeita imagens externas incompatíveis com a CSP. O controlador chama o componente tanto na aula quanto no exercício.

Em simulados, `sessionSourceIds[qi]` conserva a unidade-fonte da questão ativa. Se o estímulo exigido estiver ausente, a questão é bloqueada e não entra no conjunto do simulado. O caderno de erros reabre o item por `questionId` (ou texto legado) e restaura sua unidade de origem. Campos novos de tentativa são aditivos e não exigem migração do backup.


## Atualização da PWA, música e Tutor contextual — v2.5

A versão publicada do service worker não chama mais `skipWaiting()` automaticamente durante a instalação. A nova versão prepara o app shell em segundo plano e fica aguardando; a interface detecta a versão pronta, permite dispensar o aviso ou enviar `SKIP_WAITING` após escolha explícita. Somente depois de `controllerchange` autorizado ocorre o recarregamento. Isso evita substituir o controlador no meio de uma sessão sem consentimento.

O volume ambiente é controlado por um slider e guardado em `mfo:preferences:ambient-volume` no navegador atual. A música continua sendo gerada localmente por Web Audio API e não inicia automaticamente.

O botão de aprofundamento do Tutor encaminha o enunciado, as alternativas, a resposta, o gabarito, a habilidade, o objetivo, a dificuldade e o estímulo resolvido pelo componente de contexto. O envio ainda depende do Worker configurado e do aviso de privacidade da interface.

O painel por disciplina/habilidade usa as tentativas registradas no banco principal. Percentuais por agrupamento são omitidos quando há menos de cinco itens; isso é uma regra de apresentação, não uma estimativa estatística de proficiência.


## Tutor pedagógico e ciclo de atualização — v2.6

O Tutor recebe um dos seis modos permitidos pelo Worker (`professor`, `socratico`, `examinador`, `resolucao`, `revisor`, `mentor`). O servidor aplica fallback seguro para `professor` quando o valor não é reconhecido. As instruções permanentes ficam em uma mensagem `developer`; a pergunta e o histórico entram como conteúdo não confiável em uma mensagem `user`. O padrão configurado é `gpt-6.2-sol` com esforço `medium`, alterável por configuração.

O frontend exige confirmação de leitura do aviso de privacidade antes de enviar conteúdo ao Worker ou abrir a pergunta no serviço externo. A pergunta só é removida do campo depois de uma resposta válida; a chamada tem timeout no navegador. O histórico é volátil e é limpo ao sair da tela do Tutor ou recarregar a página.

A versão do app shell está em `mind-forge-shell-v12`. **Toda alteração que precise chegar aos usuários da PWA deve atualizar o identificador do cache em `service-worker.js`**, além de manter a lista `APP_SHELL` sincronizada com os recursos essenciais. A nova instalação aguarda a confirmação do estudante antes de ativar o worker.
