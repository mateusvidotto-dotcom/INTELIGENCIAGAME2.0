# Roteiro de evolução — Mind Forge Omega

## Entregue nesta versão (base v2.2)

- Logic Forge publicado como quarto pilar: 6 níveis, 20 unidades e 40 exercícios autorais.
- Pistas graduais, resolução guiada, análise de alternativas, projetos e progresso local.
- Revisão simples e explicitamente identificada como heurística.
- Navegação e títulos de tela harmonizados, link para pular ao conteúdo, foco visível e respeito a movimento reduzido.
- Manifesto PWA, ícone SVG e cache do app shell para disponibilidade offline após a primeira visita online.
- CI com verificações estruturais, testes do Logic Forge, testes existentes e pytest do backend.
- Worker do Tutor com limite de corpo, timeout, validação e integração opcional com Rate Limiting.

## Melhorias implementadas na revisão de 1º/12/2026 (em validação)

- Corrigida a rota inicial de Estudar para abrir uma trilha vestibular real, em vez de depender do conjunto legado de inglês.
- Tutor com seis modos pedagógicos validados no Worker e instruções permanentes isoladas do texto do estudante.
- Modelo padrão de API ajustado para `gpt-6.2-sol` com esforço `medium`; modelo pode ser alterado na configuração do Worker.
- Confirmação explícita de leitura do aviso de privacidade antes de enviar texto a serviços externos.
- A pergunta não é descartada antes de uma resposta válida; timeout e falhas são apresentados ao estudante.
- Cache PWA elevado para v12 para invalidar o app shell da versão anterior.
- Documentação e testes ampliados para os novos modos, validação de configuração e ciclo de atualização.

**Estas mudanças ainda precisam passar pela CI da PR e por validação manual em navegador. Não estão publicadas na versão principal enquanto a PR permanecer aberta.**

## Próximas melhorias

1. Testes reais em Chrome, Firefox, Safari e dispositivos móveis, incluindo 320 px, 200% de zoom e leitores de tela.
2. Revisão manual de todos os conteúdos educacionais por especialistas e associação de fontes específicas a cada unidade.
3. Integrar Logic Forge ao motor central de revisão sem fundir ou perder os dados locais existentes.
4. Implementar editor de código só após criar isolamento real em Worker/iframe sandbox, limites de CPU, memória, saída e rede, com testes de segurança.
5. Adicionar visualizador passo a passo de variáveis e memória, Portugol e modo de blocos.
6. Ampliar a prática de inglês com áudio humano licenciado, transcrição sincronizada, interação e feedback externo de pronúncia.
7. Ampliar simulados por edital e etapa, com provas oficiais autorizadas e fontes verificadas.
8. Adicionar domínios de armazenamento isolados entre projetos, perfis locais e exportação/restauração com prévia e mesclagem.
9. Desenvolver temas claro, alto contraste, calmo e explorador; validar contraste e regressão visual em cada tema.
10. Avaliar sincronização opcional somente após autenticação, proteção de dados e revisão jurídica.

## Política de conteúdo

- Problemas autorais devem ser identificados como autorais, sem aparência de questão oficial.
- Programas de exames precisam citar instituição, edição e etapa, e manter link para a fonte primária.
- Conteúdo curricular futuro não deve ser inferido a partir de uma edição anterior.
- Conclusão local de atividades não equivale a certificação de proficiência nem a validação externa de aprendizagem.
