# FakeCheck AI — Relatório Acadêmico

**Disciplina:** A3 — Projeto Integrador  
**Projeto:** FakeCheck AI — Sistema de Verificação de Fatos com Inteligência Artificial  
**Data:** Junho de 2026

---

## 1. Introdução

A desinformação tornou-se um dos fenômenos mais disruptivos do século XXI. No Brasil, o problema ganhou dimensões alarmantes: segundo o Reuters Institute Digital News Report 2023, o país ocupa posição de destaque entre as nações com maior preocupação da população com fake news, com 88% dos brasileiros relatando preocupação com informações falsas consumidas online. O impacto é transversal e afeta pilares fundamentais da vida democrática e social.

No campo eleitoral, desinformação coordenada foi documentada em todas as eleições presidenciais brasileiras desde 2018. O Tribunal Superior Eleitoral (TSE) registrou um volume sem precedente de solicitações de remoção de conteúdo falso nos pleitos de 2018 e 2022. Plataformas como WhatsApp tornaram-se vetores de propagação em massa, alcançando populações que dificilmente consomem jornalismo profissional.

Na saúde pública, as consequências foram letais. Durante a pandemia de COVID-19, a Organização Pan-Americana da Saúde (OPAS) cunhou o termo "infodemia" para descrever a sobrecarga de informações falsas circulando em paralelo ao vírus. No Brasil, desinformações sobre tratamentos sem eficácia comprovada, negacionismo vacinal e ataques a medidas de distanciamento social contribuíram para hesitação vacinal e comportamentos de risco, com impacto direto sobre a mortalidade.

O custo econômico também é expressivo. Pesquisa publicada pelo CHEQ Research Institute (2019) estimou que fake news custam à economia global aproximadamente 78 bilhões de dólares por ano, considerando perdas com decisões empresariais equivocadas, manipulação de mercados financeiros, fraudes e danos reputacionais.

Diante desse cenário, ferramentas de fact-checking surgem como resposta necessária. Organizações como Agência Lupa, AosFatos, Agência Pública e o projeto Truco (UFMG) realizam verificação jornalística profissional, mas operam com capacidade limitada diante do volume de desinformação produzida diariamente. O FakeCheck AI nasce para complementar esse ecossistema, oferecendo verificação automatizada e acessível a qualquer cidadão.

---

## 2. Problema

O fact-checking jornalístico tradicional enfrenta uma limitação estrutural: é intensivo em tempo e mão de obra qualificada. Um jornalista experiente pode verificar, em média, de três a cinco alegações por dia, considerando pesquisa, contato com fontes e redação. Enquanto isso, estimativas do Instituto Reuters apontam que mais de 500 horas de vídeo são enviadas ao YouTube a cada minuto, e bilhões de mensagens circulam diariamente em aplicativos de mensagens instantâneas.

Essa assimetria entre produção de desinformação e capacidade de verificação cria uma lacuna tecnológica crítica. Ferramentas automáticas existentes, como verificadores de spam ou classificadores baseados em aprendizado de máquina supervisionado, têm limitações importantes: dependem de bases de dados de alegações previamente verificadas, não conseguem lidar com conteúdo inédito e frequentemente não oferecem transparência sobre o raciocínio da classificação.

Além disso, ferramentas comerciais de fact-checking exigem cadastro, assinatura ou são destinadas exclusivamente a redações jornalísticas, colocando a verificação fora do alcance do cidadão comum. A ausência de uma solução pública, gratuita, com fundamentação em fontes reais e explicativa — que mostre não apenas a conclusão, mas as evidências — representa a lacuna que o FakeCheck AI se propõe a preencher.

---

## 3. Solução Proposta

O FakeCheck AI é um sistema web fullstack de acesso público que utiliza inteligência artificial generativa com busca real na internet para verificar a veracidade de textos e notícias. O sistema foi concebido com quatro princípios centrais:

**Busca real, não memória parametrizada.** A integração com o modelo Grok-3 da xAI utiliza a Responses API com a ferramenta `web_search` habilitada. Isso significa que, a cada análise, o modelo executa buscas reais e atuais na web, retornando URLs verificáveis. A abordagem contrasta com o uso da API de Chat Completions convencional, na qual o modelo gera respostas a partir do treinamento e pode "inventar" fontes inexistentes — problema conhecido como alucinação.

**Stateless por princípio.** Nenhum dado do usuário é persistido em banco de dados. O resultado da análise é armazenado exclusivamente no `sessionStorage` do navegador do próprio usuário, utilizando um identificador baseado em timestamp. Quando o usuário fecha o navegador ou a aba, os dados são descartados automaticamente. Essa escolha elimina riscos relacionados à LGPD e simplifica substancialmente a arquitetura.

**Acesso sem barreiras.** O sistema não exige cadastro, login ou qualquer forma de autenticação. Qualquer pessoa com acesso à internet pode realizar uma verificação imediatamente, sem fricção.

**Transparência explicativa.** O relatório de saída vai além de uma classificação binária. O usuário recebe o score numérico de veracidade (0-100), as alegações identificadas no texto, evidências favoráveis e contrárias encontradas na web, o parecer detalhado da IA e as fontes com suas respectivas URLs — permitindo que o próprio usuário avalie o raciocínio.

Do ponto de vista técnico, o sistema é composto por um frontend em Next.js 15 com React 19 e TypeScript, consumindo um backend em Express.js com TypeScript. A segurança é garantida por Helmet.js, CORS configurável, rate limiting em dois níveis (100 requisições/15min global e 20 análises/hora por IP), sanitização XSS e validação de input com `express-validator`.

---

## 4. Processo de Criação

O desenvolvimento seguiu uma metodologia iterativa, partindo da definição do problema e das restrições acadêmicas para as decisões de arquitetura.

**Decisão: sistema stateless sem banco de dados.** A primeira decisão arquitetural foi eliminar o banco de dados. A persistência de análises traria consigo obrigações legais (LGPD), necessidade de autenticação, complexidade operacional e custos de infraestrutura. Para um projeto acadêmico cujo objetivo é demonstrar a capacidade de fact-checking com IA — e não construir uma plataforma de histórico — o `sessionStorage` do browser é suficiente e elegante. Cada análise recebe um ID único por timestamp; o resultado fica disponível enquanto a sessão está ativa.

**Decisão: Responses API em vez de Chat Completions.** Durante o desenvolvimento, foi identificado que a API `chat.completions.create` produz resultados inadequados para fact-checking: o modelo cita fontes que não existem, com datas desatualizadas e sem URLs verificáveis. A migração para `responses.create` com `tools: [{ type: "web_search" }]` resolveu o problema — o modelo passa a executar buscas reais e retorna as URLs acessadas, tornando o relatório auditável.

**Desafio: extração de texto de URLs.** Um caso de uso importante é a verificação de notícias a partir de um link. O backend utiliza axios para fazer fetch do HTML e extrai o texto puro da página. O desafio foi lidar com páginas com paywall, JavaScript-only rendering e sites que bloqueiam bots. A solução adotada foi extrair o texto disponível no HTML estático com tratamento de erro gracioso — se a extração falhar, o usuário recebe uma mensagem explicativa.

**Desafio: estruturar a saída da IA.** O modelo retorna texto livre; o frontend espera JSON estruturado com campos específicos (score, classification, claims, evidencesFor, evidencesAgainst, sources). A solução foi um prompt de sistema cuidadosamente elaborado que instrui o modelo a retornar exclusivamente JSON válido no esquema esperado, com tratamento de erro no backend caso o parsing falhe.

**Stack tecnológica escolhida.** Next.js 15 com App Router e React 19 foi escolhido pelo suporte nativo a Server Components, tipagem sólida com TypeScript e facilidade de deploy. Tailwind CSS acelera a prototipação de interface. No backend, Express.js com TypeScript oferece simplicidade, controle granular sobre middlewares e excelente ecossistema de segurança.

---

## 5. Impactos Socioeconômicos

### 5.1 Democracia e participação cidadã

O acesso a informação verificada é condição necessária para o exercício consciente da cidadania. Quando eleitores tomam decisões baseadas em desinformação — sobre candidatos, propostas de governo ou resultados eleitorais — o próprio processo democrático é comprometido. Ferramentas de fact-checking acessíveis contribuem para eleitorados mais informados e resistentes à manipulação, especialmente em contextos de campanha política intensa.

O FakeCheck AI, por ser público e sem cadastro, alcança potencialmente qualquer eleitor com smartphone e conexão à internet — o que, segundo o IBGE (PNAD 2022), representa mais de 84% dos domicílios brasileiros.

### 5.2 Saúde pública

Desinformações médicas têm consequências mensuráveis em mortalidade e morbidade. A hesitação vacinal impulsionada por fake news contribuiu para o retorno de doenças erradicadas no Brasil, como o sarampo, e para subnotificação de casos que deveriam ser vacinados. Um sistema capaz de verificar alegações de saúde em tempo real — citando órgãos como Ministério da Saúde, ANVISA e OMS como fontes — pode atuar como barreira contra a propagação de desinformações médicas perigosas.

### 5.3 Impacto econômico

Decisões empresariais baseadas em informações falsas geram prejuízos reais. Boatos sobre solvência de empresas disparam corridas bancárias; notícias falsas sobre produtos deflagram recalls desnecessários; rumores sobre fusões movimentam mercados de forma artificial. A disponibilidade de verificação rápida e fundamentada reduz o tempo entre a circulação de uma informação suspeita e sua avaliação crítica, diminuindo a janela em que decisões equivocadas podem ser tomadas.

### 5.4 Educação midiática

Diferentemente de sistemas que retornam apenas "verdadeiro" ou "falso", o FakeCheck AI exibe as evidências, as fontes e o raciocínio da IA. Essa transparência tem valor educativo: ao entender por que uma alegação é falsa, o usuário desenvolve repertório para identificar padrões de desinformação em futuras leituras. O sistema funciona, portanto, não apenas como verificador, mas como ferramenta de letramento midiático.

### 5.5 Inclusão digital e acesso à informação

A ausência de cadastro e a gratuidade eliminam barreiras de entrada que excluem populações com menor familiaridade digital ou restrições de privacidade. O sistema é acessível no navegador de qualquer dispositivo, sem necessidade de instalação ou conta em plataforma. Isso amplia o alcance para além do público tecnicamente sofisticado, atingindo usuários comuns que são frequentemente os mais expostos à desinformação.

### 5.6 Riscos e limitações

A transparência acadêmica exige reconhecer as limitações do sistema:

- **Viés do modelo:** O Grok-3, como qualquer LLM, pode apresentar vieses presentes nos dados de treinamento. Tópicos politicamente sensíveis podem receber avaliações enviesadas, mesmo com busca web.
- **Falsos positivos e negativos:** O sistema pode classificar incorretamente alegações verdadeiras como falsas e vice-versa. O score numérico e a exibição das evidências permitem que o usuário questione a conclusão, mas usuários menos críticos podem aceitar o resultado sem avaliação.
- **Sátira e ironia:** Textos satíricos podem ser interpretados literalmente pelo modelo, gerando análises incorretas. O sistema não possui mecanismo de detecção de gênero textual.
- **Idiomas e contexto cultural:** A qualidade das buscas e da análise é superior em inglês; conteúdo em português brasileiro pode ter cobertura de fontes menor na web indexada.
- **Conteúdo em tempo real:** Eventos muito recentes podem não ter cobertura suficiente na web para fundamentar uma análise confiável.

Essas limitações reforçam que o sistema deve ser utilizado como auxílio à verificação, não como árbitro definitivo da verdade.

---

## 6. Considerações Éticas e LGPD

### Privacidade por design

A arquitetura stateless do FakeCheck AI implementa o princípio de privacidade por design (Privacy by Design) estabelecido pelo Regulamento Geral de Proteção de Dados europeu e incorporado à LGPD brasileira (Lei 13.709/2018). Ao não persistir nenhum dado em banco de dados, o sistema elimina os riscos associados a vazamentos de dados, uso secundário não autorizado e identificação de usuários por seus padrões de pesquisa.

O texto submetido à análise é transmitido ao servidor via HTTPS, processado em memória e descartado. Nenhum identificador de usuário, histórico de consultas ou conteúdo analisado é armazenado permanentemente pela aplicação.

### Transparência algorítmica

O sistema exibe as fontes consultadas e o raciocínio da IA, permitindo que o usuário avalie a qualidade da análise. Essa transparência é fundamental para um sistema que emite julgamentos sobre veracidade — área em que a opacidade algorítmica seria especialmente problemática.

A página `/etica` do frontend documenta as limitações do sistema, os riscos de falsos positivos e negativos, e orienta o usuário a tratar os resultados como subsídio para análise crítica, não como conclusão definitiva.

### Responsabilidade compartilhada

O FakeCheck AI não substitui o julgamento humano. A responsabilidade pela decisão de compartilhar ou não uma informação permanece com o usuário. O sistema oferece evidências e um parecer; a deliberação final é do ser humano. Essa divisão de responsabilidade é explicitada na interface e nos termos de uso do sistema.

### Rate limiting como proteção ética

O limite de 20 análises por hora por IP não é apenas uma medida técnica de proteção de infraestrutura — é também uma salvaguarda ética. Evita que o sistema seja utilizado para análise em massa automatizada, que poderia ser instrumentalizada para produzir relatórios enganosos em escala ou para mapear percepções sobre um corpus de notícias de forma sistemática.

---

## 7. Conclusão

O FakeCheck AI demonstra que é possível construir um sistema de fact-checking robusto, acessível e eticamente responsável com tecnologias modernas disponíveis. A escolha da Responses API da xAI com busca web real representa um avanço significativo em relação a abordagens baseadas em modelos estáticos: o sistema é capaz de verificar eventos recentes e citar fontes verificáveis, conferindo credibilidade ao relatório gerado.

A arquitetura stateless e sem autenticação, longe de ser uma limitação, é uma decisão consciente que prioriza privacidade, acessibilidade e simplicidade operacional — valores alinhados com o propósito público do sistema.

Do ponto de vista acadêmico, o projeto integra competências de múltiplas disciplinas: desenvolvimento web fullstack (Next.js, Express), integração com APIs de IA, segurança da informação (Helmet, rate limiting, sanitização XSS), análise de impactos socioeconômicos e reflexão ética sobre o uso de inteligência artificial.

Como perspectiva futura, o sistema poderia evoluir para incluir detecção de contexto textual (identificação de sátira, opinião, reportagem), suporte multilíngue com fontes regionais, integração com bases de dados de fact-checking profissional (como a IFCN — International Fact-Checking Network) e uma API pública para integração com navegadores e aplicativos de mensagens, ampliando o alcance da verificação no momento em que o usuário consome o conteúdo.

A desinformação é um problema de escala; combatê-la exige ferramentas de escala. O FakeCheck AI é uma contribuição nessa direção.

---

## 8. Referências

AGÊNCIA LUPA. **Metodologia de checagem**. Disponível em: https://lupa.uol.com.br/jornalismo/metodologia/. Acesso em: jun. 2026.

AOS FATOS. **Como checamos**. Disponível em: https://www.aosfatos.org/nossas-diretrizes-editoriais/. Acesso em: jun. 2026.

BRASIL. **Lei n. 13.709, de 14 de agosto de 2018** — Lei Geral de Proteção de Dados Pessoais (LGPD). Diário Oficial da União, Brasília, 2018.

CHEQ RESEARCH INSTITUTE. **Fakenomics: The Economic Cost of Fake News**. Nova York, 2019.

INSTITUTO BRASILEIRO DE GEOGRAFIA E ESTATÍSTICA (IBGE). **Pesquisa Nacional por Amostra de Domicílios Contínua — PNAD Contínua 2022: Acesso à Internet e à Televisão e Posse de Telefone Móvel**. Rio de Janeiro: IBGE, 2023.

NEWMAN, N. et al. **Reuters Institute Digital News Report 2023**. Oxford: Reuters Institute for the Study of Journalism, 2023.

ORGANIZAÇÃO PAN-AMERICANA DA SAÚDE (OPAS). **Entendendo a infodemia e a desinformação na luta contra a COVID-19**. Washington, D.C.: OPAS, 2020.

RECUERO, R.; SOARES, F. **O Discurso Desinformativo sobre a Cura do COVID-19 no Twitter: Estudo de Caso**. E-Compós, Brasília, v. 24, 2021.

UFMG — GRUPO DE PESQUISA EM ANÁLISE DE DISCURSO DIGITAL. **Relatório de Desinformação nas Eleições Brasileiras de 2022**. Belo Horizonte: UFMG, 2023.

XAI. **Grok API — Responses API Documentation**. Disponível em: https://docs.x.ai/docs. Acesso em: jun. 2026.
