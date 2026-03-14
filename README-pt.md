# 🏆 Oscar Poll 2026

*Read this in [English](./README.md) (Leia em Inglês).*

Bem-vindo ao **Oscar Poll 2026**, uma aplicação web interativa desenvolvida para gerenciar bolões do Oscar! Reúna seus amigos, faça suas previsões sobre os vencedores da maior premiação do cinema, e acompanhe quem é o grande mestre dos palpites através de um placar gamificado e atualizado em tempo real.

---

## 🚀 Tecnologias Utilizadas

Este projeto foi construído focando em performance, usabilidade móvel e uma interface de usuário moderna.

*   **[Next.js 15 (App Router)](https://nextjs.org/)**: Framework React para renderização ágil e roteamento otimizado.
*   **[React 19](https://react.dev/)**: Biblioteca base para a construção das interfaces.
*   **[Tailwind CSS](https://tailwindcss.com/)**: Framework CSS utilitário para estilização rápida, responsiva e suporte nativo a Dark Mode.
*   **[Shadcn UI](https://ui.shadcn.com/)**: Coleção de componentes acessíveis e elegantes (Radix UI) integrados diretamente ao código.
*   **[Firebase (Auth & Firestore)](https://firebase.google.com/)**: Backend as a Service (BaaS) utilizado para:
    *   **Autenticação**: Login simples e seguro baseado em usuário e senha.
    *   **Banco de Dados**: Firestore NoSQL para armazenamento em tempo real de categorias, filmes, indicados, votos e resultados.
*   **TypeScript**: Tipagem estática para garantir segurança e previsibilidade do código.
*   **Lucide React**: Ícones SVG leves e consistentes.

---

## ✨ Funcionalidades

*   **Design Mobile-First**: Interface projetada primeiramente para celulares, garantindo uma experiência perfeita em qualquer tamanho de tela com design imersivo tipo "Glassmorphism".
*   **Autenticação Simplificada**: Sistema de login por "Username", sem necessidade de e-mails complexos no frontend.
*   **Bolão em Duas Frentes**: Para cada categoria, você vota em duas opções:
    *   **"Quem vai ganhar" (VAI)**: Sua aposta objetiva no vencedor.
    *   **"Quero que ganhe" (QUERO)**: O seu favorito emocional.
*   **Placar Gamificado (Leaderboard)**: 
    *   Ganhe **+2 pontos** se acertar quem "Vai ganhar".
    *   Ganhe **+1 ponto** se o seu favorito "Quero que ganhe" levar a estatueta.
    *   Tabelas de classificação separadas por desempenho geral, quem mais acertou previsões e quem teve mais "sorte" com os favoritos.
*   **Transparência Social**: Veja no detalhe o que cada outro participante votou (após você ter registrado sua conta).
*   **Painel Administrativo**: Área restrita para cadastro de Filmes, Categorias, Indicados e para registrar os Vencedores Oficiais após a cerimônia.

---

## 🎮 Como Votar e Participar

Abaixo está o guia rápido de uso para organizar os palpites:

1.  **Crie sua Conta**:
    *   Acesse o aplicativo e clique na aba **"Criar Conta"**.
    *   Escolha um nome de usuário único (sem espaços) e uma senha de no mínimo 6 caracteres.
2.  **Explore o Dashboard**:
    *   Após o login, a tela inicial exibirá todas as Categorias do Oscar disponíveis.
    *   Ícones indicarão se o seu voto naquela categoria está **"Pendente"** (amarelo) ou se você já votou, mostrando **"Votado"** (verde) com os títulos que você escolheu.
3.  **Faça suas Escolhas**:
    *   Clique em uma categoria pendente.
    *   Navegue pelas luxuosas cartas dos indicados (com os pôsteres dos filmes cobrindo a tela).
    *   Para cada categoria, marque **obrigatoriamente**:
        *   Um botão **"Quem vai ganhar"** 🏆 (Aparecerá dourado).
        *   Um botão **"Quero que ganhe"** ❤️ (Aparecerá vermelho).
    *   **Atenção:** Pode ser o mesmo filme ou filmes diferentes!
    *   Toque em **"Salvar Votos"** travado na parte inferior da tela. Você sempre pode voltar e alterar antes do início da cerimônia!
4.  **Acompanhe o Bolão**:
    *   Na tela inicial, clique em **"Ver Outros Votos"** para acessar o **Placar (Leaderboard)**.
    *   Você verá como está a sua pontuação em tempo real à medida que os prêmios são anunciados e inseridos no sistema.

---

## 🛠️ Como Executar o Projeto Localmente

### Pré-requisitos
*   Node.js instalado (v18 ou superior recomendado).
*   Uma conta no Firebase com um projeto web configurado, Firestore e Email/Password Auth ativados.

### Passos de Instalação

1.  **Clone o repositório:**
    ```bash
    git clone https://github.com/seu-usuario/oscar-poll.git
    cd oscar-poll
    ```

2.  **Instale as dependências:**
    ```bash
    npm install
    ```

3.  **Configuração de Variáveis de Ambiente:**
    *   Crie um arquivo `.env.local` na raiz do projeto.
    *   Cole as credenciais do seu projeto Firebase. O padrão necessário é:
    ```env
    NEXT_PUBLIC_FIREBASE_API_KEY="sua_api_key_aqui"
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="seu_projeto.firebaseapp.com"
    NEXT_PUBLIC_FIREBASE_PROJECT_ID="seu_projeto_id"
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="seu_projeto.appspot.com"
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="seu_sender_id"
    NEXT_PUBLIC_FIREBASE_APP_ID="seu_app_id"
    ```

4.  **Inicie o Servidor de Desenvolvimento:**
    ```bash
    npm run dev
    ```
    O aplicativo estará rodando em `http://localhost:3000`.

### Painel Administrativo e Carga Inicial

Para popular o banco de dados inicial ou mexer na ferramenta de administração, você precisará da conta mestre:

1.  No aplicativo, registre um usuário exatamente com o nome: `admin` (a senha pode ser de sua escolha).
2.  **Auto-Load de Dados:** Acesse a rota invisível `http://localhost:3000/seed` e clique no botão para injetar os filmes e indicados mockados de 2025/2026.
3.  **Acesso ao Painel:** O usuário `admin` verá um botão de segurança no cabeçalho ("Admin"). Por lá, é possível cadastrar novos Filmes, Indicados, e, o mais importante, assinalar os **Vencedores Oficiais** para que o Placar funcione!

---

*Desenvolvido para criar uma experiência ágil, bonita e competitiva na noite mais aguardada do cinema.* 🍿🎬
