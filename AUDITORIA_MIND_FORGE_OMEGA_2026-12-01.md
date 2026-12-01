# Auditoria técnica e plano de evolução — MIND FORGE OMEGA

**Data:** 1º de dezembro de 2026  
**Base inspecionada:** main em 2fc54eb9788e6caae789c745290accae67ef6346 e correção do Tutor da PR #12 em 64fa4d8d026217a3b4436dcbca1ce1e6353f154c.  
**Branch desta revisão:** omega/stability-tutor-ux-2026-12-01.

## 1. Escopo e honestidade da auditoria

Esta auditoria examina a estrutura do repositório, o HTML de entrada, os controladores JavaScript, os módulos públicos, o Worker, os documentos de arquitetura/privacidade/segurança e os testes automatizados. A árvore pública continha 121 entradas na inspeção.

**Não foi possível realizar uma inspeção visual confiável do site publicado nesta sessão.** Portanto, não apresento medições de velocidade, screenshots, taxa de sucesso de uso, validação de tela em dispositivos reais ou aprovação WCAG como se tivessem sido executadas. Os testes de CI são evidência de verificações automatizadas de código; não substituem navegador real, leitor de tela, revisão pedagógica humana ou teste de implantação Cloudflare.

As conclusões estão separadas em: evidência de código, resultado de teste automatizado e verificação pendente.

## 2. Veredito executivo

O Mind Forge já é uma plataforma educacional de verdade, não apenas um conjunto de minijogos. A base pública possui quatro pilares (English Forge, Vestibular Forge, Olympiad Forge e Logic Forge), progresso local, backup, revisão, questões contextualizadas, PWA, configurações visuais, testes e um Tutor opcional por Cloudflare Worker.

O principal risco do projeto não é falta de funcionalidades. É a **fragmentação da arquitetura e a diferença entre o que existe no repositório, o que é integrado à página pública e o que está efetivamente implantado**.

A recomendação continua sendo preservar o trabalho já feito. Não recomendo reescrever a plataforma nem adicionar muitas novas trilhas antes de consolidar navegação, Tutor, dados, conteúdo e testes.

## 3. Arquitetura confirmada

### Aplicação pública

A entrada publicada é index.html. Ela carrega, em sequência, banco de questões, expansão de Português, resolução de contexto, English Forge, Logic Forge, preferências/plataforma e scripts/site.js.

O progresso é local ao navegador. Não existe sincronização automática entre aparelhos nem conta multiusuário na aplicação estática.

### Arquitetura modular paralela

O diretório scripts/ contém uma segunda estrutura de módulos, motor adaptativo, centro de estudos e outros laboratórios. A documentação já esclarece que nem todos esses módulos são carregados pela experiência pública. Manter duas arquiteturas sem um plano explícito de integração aumenta custo de manutenção e cria risco de correções serem aplicadas no lugar errado.

### Python Core

O backend FastAPI/SQLite é local e individual. Ele não possui autenticação multiusuário e não deve ser publicado diretamente na internet. Uma futura versão pública exigiria autenticação, autorização, isolamento por estudante, limitação de requisições, retenção e backups.

### Tutor IA

O Worker é a fronteira de servidor para a API de IA. A chave fica no segredo do Worker e não no navegador. O limite de uso configurado é aproximado por IP e localização Cloudflare; CORS não é autenticação e não impede chamadas automatizadas diretas. O limite também não é um teto global de gastos.

## 4. Principais problemas identificados

| Prioridade | Problema | Situação nesta revisão |
|---|---|---|
| Alta | Tutor não tinha modos pedagógicos estruturados | Implementados seis modos e validação no Worker |
| Alta | Pergunta era apagada antes de confirmar sucesso | Corrigido: limpa somente após resposta válida |
| Alta | Envio externo sem confirmação explícita na interface | Adicionada confirmação de leitura do aviso de privacidade |
| Alta | O modelo mais caro era o padrão para qualquer dúvida | Padrão alterado para Sol, esforço medium |
| Alta | PWA podia manter scripts antigos se o cache do Worker não mudasse | Cache do app shell elevado para v12 |
| Média | Tela Estudar iniciava no conjunto legado de inglês | Rota inicial passa a abrir Vestibular Forge |
| Média | Descrição do inglês na tela antiga estava desatualizada | Texto atualizado para refletir o English Forge completo |
| Média | Testes não cobriam modos, fallback de modelo e consentimento | Cobertura automatizada ampliada |
| Média | Conteúdo de exames precisa de atualização por edição | Permanece pendente de conferência de fonte oficial |
| Média | Duas arquiteturas coexistem | Documentado; consolidação estrutural ainda pendente |

## 5. Melhorias implementadas nesta branch

### 5.1 Tutor com seis modos

O estudante pode escolher:

- **Professor:** explicação progressiva, analogias e checagem de compreensão.
- **Socrático:** uma pergunta orientadora por vez e pistas graduais.
- **Examinador:** desafios e critérios explícitos de avaliação.
- **Resolução:** solução em etapas, justificativas e conferência.
- **Revisor:** avaliação de textos, pontos fortes e prioridades de melhoria, sem simular nota oficial.
- **Mentor:** plano realista de estudo, prioridades e revisão.

Os seis valores são validados no servidor. Um modo inválido volta para Professor. Os atalhos de interface selecionam o modo correspondente.

### 5.2 Separação entre instruções e mensagem do estudante

As regras permanentes do tutor passam em uma mensagem developer; pergunta e histórico entram em uma mensagem user como dados não confiáveis. Isso melhora a separação entre política pedagógica e conteúdo fornecido pelo estudante. Não elimina todos os riscos de prompt injection, mas é uma fronteira melhor do que juntar instruções e conteúdo em um único campo.

### 5.3 Custo e esforço de raciocínio

O padrão do Worker passa a ser gpt-6.2-sol com esforço de raciocínio medium, mais apropriado para dúvidas rotineiras. Na tabela de preços padrão consultada em 1º/12/2026, Sol custa US$ 2 por milhão de tokens de entrada e US$ 10 por milhão de saída; Astra custa US$ 8 e US$ 40, respectivamente. O administrador pode configurar outro modelo disponível por OPENAI_MODEL. Preços podem mudar; confira sempre a tabela vigente antes da implantação. A escolha do modelo não deve ser tratada como garantia de qualidade: as respostas ainda precisam de avaliação, fontes e supervisão. Referências oficiais: https://developers.openai.com/api/docs/models/gpt-6.2-sol e https://developers.openai.com/api/docs/pricing.

### 5.4 Privacidade e resiliência de envio

Antes de enviar ao Worker ou abrir a pergunta no ChatGPT, a interface exige confirmação de leitura do aviso. A confirmação é um controle de interface, não autenticação, autorização jurídica ou garantia de privacidade.

O campo da pergunta só é limpo depois de uma resposta em texto válida. Em erro, a pergunta permanece disponível para nova tentativa. O navegador aplica timeout e evita múltiplos envios simultâneos. O histórico é volátil: fica apenas enquanto a tela do Tutor permanece aberta e é descartado ao sair dela ou recarregar.

### 5.5 PWA

O app shell muda de mind-forge-shell-v11 para mind-forge-shell-v12. Isso força uma nova instalação do cache e permite que o fluxo de atualização já existente apresente a atualização ao estudante, aguardando sua escolha antes de assumir a sessão.

**Regra de manutenção:** sempre que os arquivos essenciais do app shell mudarem em um novo lançamento, revisar APP_SHELL e elevar CACHE_NAME em service-worker.js.

### 5.6 Navegação

A rota inicial de cursos deixa de apontar para o conjunto legado de inglês e passa a abrir Vestibular Forge. English Forge continua acessível em sua experiência dedicada. A descrição da trilha antiga foi atualizada para não sugerir que ela representa o curso CEFR completo.

### 5.7 Testes e documentação

Os testes do Worker passam a verificar os modos, o fallback seguro, estrutura developer/user, raciocínio medium e modelo padrão. Os testes de continuidade verificam a rota de entrada, confirmação de privacidade, timeout, preservação da pergunta e versão do cache. README, guia do Tutor, arquitetura e roadmap foram atualizados.

## 6. Qualidade pedagógica e conteúdo

### English Forge

A documentação descreve seis níveis CEFR, 18 unidades, 71 questões, cartões de vocabulário e tarefas de listening/speaking/writing. É uma trilha autoral estruturada, não uma certificação de proficiência nem um curso com carga horária equivalente à de uma escola de idiomas. A síntese de voz do navegador não equivale a gravações humanas licenciadas ou avaliação fonética.

### Vestibular Forge e PAS/UEM

O material PAS/UEM presente é especificamente da Etapa 2 de 2026. A data da prova dessa edição já passou em 1º de dezembro de 2026. O conteúdo deve ser tratado como material histórico de referência até que a próxima edição seja conferida diretamente no edital/programa oficial. Não se deve atualizar por suposição.

O mini-simulador PAS descrito na documentação é demonstrativo, não uma prova oficial completa. Os itens autorais precisam continuar identificados como autorais.

### Olympiad Forge

A documentação informa 20 questões objetivas e seis discursivas autorais. É material de treino inspirado na estrutura da OBMEP, não uma prova oficial nem correção oficial de demonstrações. Vale ampliar problemas que exijam prova, justificativa e comparação de estratégias, com rubrica clara.

### Questões e estímulos

O sistema de contexto aceita texto, fórmula, tabela, gráfico e imagem local e pode bloquear uma questão sem o estímulo necessário. Essa decisão reduz respostas sem contexto. A auditoria automatizada ainda deve ser complementada por revisão editorial de ambiguidade, gabaritos, distratores, nível de dificuldade e fontes.

### Revisão e métricas

A revisão local de alguns módulos é heurística. Não deve ser divulgada como FSRS, SM-2 validado ou medida científica de retenção. Precisão, dias ativos e unidades concluídas descrevem o uso do site; não medem QI, inteligência geral ou domínio certificado.

## 7. Segurança, privacidade e custos

1. Nunca colocar chave de API em HTML, JavaScript público, repositório ou backup.
2. Manter o Worker como único intermediário para credenciais.
3. Não interpretar store:false como promessa de retenção zero em todos os sistemas do provedor.
4. Não interpretar CORS como autenticação.
5. O limite atual é aproximado e pode ser compartilhado por pessoas atrás do mesmo IP. Não é um teto global de gastos.
6. Configurar orçamento/alertas no provedor. Para um teto global real, usar controle centralizado de consumo e identidade de cliente.
7. Não adicionar contas, analytics, publicidade ou sincronização sem uma revisão de privacidade, segurança, retenção e proteção de dados de menores.
8. Não expor o backend Python local sem uma camada completa de autenticação, autorização e isolamento por estudante.

A confirmação de privacidade adicionada na interface ajuda a evitar envio acidental, mas não substitui uma análise de proteção de dados nem a orientação adequada a estudantes menores de idade.

## 8. Acessibilidade e experiência

Já existem elementos positivos: idioma declarado, skip link, landmarks, navegação nomeada, foco, anúncio de mudança de tela, redução de movimento, temas e controles de teclado em partes da experiência.

Ainda não há evidência de conformidade WCAG 2.2 AA. A verificação seguinte deve incluir: Chrome/Firefox/Safari, largura de 320 px, zoom de 200%, navegação só por teclado, foco após mudança de rota, NVDA/VoiceOver, contraste por tema e formulários/feedback em leitor de tela.

## 9. Desempenho e manutenção

Os principais arquivos carregados pela experiência pública têm tamanho considerável em código-fonte: banco de questões, controlador principal, inglês, lógica e folhas de estilo. Isso não prova lentidão, pois faltam medições de rede e execução. Recomenda-se medir LCP, INP, CLS, transferência comprimida e tempo de execução antes de otimizar.

Depois de medir, avaliar carregamento sob demanda dos módulos, divisão de chunks, cache por versão, redução de CSS duplicado e eliminação de recursos realmente não utilizados. Não remover styles/main.css, styles/responsive.css ou módulos legados antes de confirmar todos os seus consumidores.

## 10. Plano de evolução priorizado

### P0 — concluir estabilidade
- Fazer a CI da branch passar integralmente.
- Testar a PR em navegador real e em mobile.
- Confirmar a configuração do Cloudflare Worker e uma chamada curta com credencial válida.
- Conferir atualização PWA do cache v11 para v12 sem perder progresso.

### P1 — consolidar arquitetura
- Definir formalmente qual arquitetura é a fonte oficial.
- Mapear quais módulos da arquitetura paralela serão integrados, arquivados ou removidos.
- Eliminar descrições antigas que apresentem módulos de laboratório como parte do site público.
- Versionar contratos de dados e backups; nunca remover migrações compatíveis sem teste.

### P1 — amadurecer o Tutor
- Adicionar contexto de unidade e pré-requisitos de forma estruturada para todas as trilhas.
- Criar biblioteca curada de aulas e referências antes de introduzir RAG.
- Avaliar respostas por rubrica (fidelidade, clareza, didática, segurança e citação).
- Implementar orçamento global e identidade de estudante antes de abrir uso irrestrito.
- Somente depois considerar memória persistente e recuperação por embeddings.

### P1 — conteúdo
- Conferir o próximo programa PAS/UEM na fonte oficial.
- Criar matrizes de cobertura por exame, série, disciplina e habilidade.
- Fazer revisão humana de gabaritos, soluções, distratores e nível.
- Aumentar questões discursivas com rubricas e critérios de correção transparentes.

### P2 — produto
- Sincronização opcional após autenticação e proteção de dados.
- Integração do motor de revisão entre pilares, com migração e testes de backup.
- Editor de código somente em sandbox isolado, com limites de CPU, memória, saída e rede.
- Áudio humano licenciado, atividades comunicativas e feedback externo de pronúncia no inglês.

## 11. Critérios de aceitação para esta revisão

- [ ] CI da PR completa com todos os jobs aprovados.
- [ ] /health diferencia Worker ativo de configuração básica ausente.
- [ ] Uma pergunta real confirma chave, modelo, CORS e resposta do provedor.
- [ ] Cada modo pedagógico produz o comportamento previsto sem permitir que dados do estudante sobrescrevam instruções permanentes.
- [ ] Pergunta não é perdida em timeout, erro HTTP ou resposta malformada.
- [ ] A confirmação de privacidade é exigida antes de encaminhar texto.
- [ ] Atualização PWA v12 instala sem substituir sessão antes do aceite.
- [ ] Backup e progresso sobrevivem à atualização.
- [ ] Testes manuais com teclado, leitor de tela e mobile registrados.

## 12. Limites desta entrega

Esta branch contém alterações de código e documentação, mas ainda não foi mesclada à main, publicada no GitHub Pages ou implantada no Cloudflare. Não há validação ao vivo do Worker, nem teste visual completo, nem revisão humana integral de todo o conteúdo. A aprovação da CI é necessária, mas não suficiente para declarar o produto pronto para uso público em escala.

**Decisão recomendada:** consolidar primeiro esta fase de estabilidade e o Tutor seguro/contextual. Só depois expandir conteúdo ou adicionar serviços multiusuário. O diferencial do Mind Forge deve ser a qualidade do ensino e o desenvolvimento do raciocínio, não a quantidade de módulos.
