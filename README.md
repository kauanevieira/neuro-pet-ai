# NeuroPet AI

Assistente inteligente evolutivo para pets, construído com React e Web AI experimental do Chrome. O projeto demonstra conceitos avançados de inteligência artificial rodando inteiramente no navegador, sem backend e sem chamadas a APIs externas.

---

## O que é

NeuroPet AI é uma aplicação web que combina seis tecnologias de IA em uma interface única voltada ao cuidado de animais de estimação:

- **Chat com LLM local** — perguntas sobre comportamento de pets respondidas pelo Gemini Nano direto no browser
- **Análise de imagem** — IA multimodal descreve fotos do seu pet (espécie, emoção, postura, ambiente)
- **Simulação evolutiva** — 20 agentes-pets evoluem em tempo real num canvas 2D usando algoritmo genético
- **Similaridade semântica** — calculadora de embeddings que mede proximidade entre palavras e frases
- **Recomendações evolutivas** — sugestões de enriquecimento ambiental que evoluem conforme o feedback do usuário
- **Métricas em tempo real** — tokens gerados, tempo de inferência, FPS da simulação e histórico de prompts

---

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Frontend | React 19 + Vite + JavaScript |
| IA no navegador | `window.ai.languageModel` (Chrome) |
| Modelo de linguagem | Gemini Nano (execução local) |
| IA Multimodal | `window.ai` multimodal API |
| Algoritmo Genético | Implementação própria em JavaScript |
| Embeddings | Vetorização com bigramas de caracteres + cosine similarity |
| Visualização | Canvas 2D API nativa |

---

## Conceitos de IA demonstrados

- **Transformers e Attention** — arquitetura base do modelo de linguagem local
- **Temperature e Top-K** — parâmetros de sampling configuráveis em tempo real
- **Streaming token a token** — respostas aparecem gradualmente, como numa geração autorregressiva real
- **Embeddings** — textos convertidos em vetores numéricos para cálculo de similaridade semântica
- **IA Multimodal** — fusão de texto e imagem via Vision Transformers
- **Algoritmos Genéticos** — seleção natural, crossover, mutação e fitness aplicados a recomendações e agentes visuais
- **RLHF simplificado** — feedback humano (👍/👎) influencia diretamente o fitness das recomendações

---

## Pré-requisitos

O projeto usa a API experimental `window.ai`, disponível apenas no **Google Chrome** com flags ativadas:

1. Acesse `chrome://flags`
2. Ative `Prompt API for Gemini Nano`
3. Reinicie o Chrome

Sem suporte à API, o projeto funciona em **modo demo** com respostas pré-definidas e streaming simulado.

---

## Como rodar

```bash
# Instalar dependências
npm install

# Iniciar em desenvolvimento
npm run dev

# Build para produção
npm run build
```

---

## Estrutura do projeto

```
src/
├── ai/               # Wrappers para as APIs Web AI do Chrome
│   ├── languageModel.js   # Criação e configuração de sessões LLM
│   ├── streaming.js       # Geração de respostas token a token
│   ├── multimodal.js      # Análise de imagens (real + fallbacks)
│   └── embeddings.js      # Vetorização de texto e cosine similarity
│
├── genetic/          # Algoritmo genético do zero
│   ├── population.js      # População inicial de recomendações
│   ├── fitness.js         # Função de fitness com feedback do usuário
│   ├── selection.js       # Seleção por torneio e elitismo
│   ├── crossover.js       # Crossover de genes e texto
│   ├── mutation.js        # Mutação gaussiana e de categorias
│   └── simulation.js      # Agentes evolutivos no canvas
│
├── components/       # Interface dividida por funcionalidade
│   ├── Chat/              # Chat com IA e streaming
│   ├── Upload/            # Upload e análise de imagem
│   ├── GeneticCanvas/     # Simulação visual de agentes
│   ├── Embeddings/        # Calculadora de similaridade semântica
│   ├── Recommendations/   # Recomendações evolutivas com feedback
│   └── Layout/            # Header, Sidebar e painel de métricas
│
├── hooks/            # Estado global dos módulos de IA e simulação
└── utils/            # Contador de tokens e verificação de browser
```

---

## Objetivo acadêmico

Projeto desenvolvido para a pós-graduação em Engenharia de Software com IA Aplicada. O objetivo é demonstrar na prática como LLMs, embeddings, IA multimodal e algoritmos genéticos funcionam — tudo executando localmente no navegador, sem dependência de servidores externos, preservando a privacidade do usuário.
