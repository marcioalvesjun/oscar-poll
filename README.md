# 🏆 Oscar Poll 2026

*Read this in [Portuguese](./README-pt.md) (Leia em Português).*

Welcome to **Oscar Poll 2026**, an interactive web application designed to manage Oscar betting pools! Gather your friends, make your predictions on the winners of cinema's biggest awards, and see who the ultimate master of predictions is through a gamified, real-time leaderboard.

---

## 🚀 Technologies Used

This project was built with a focus on performance, mobile usability, and a modern user interface.

*   **[Next.js 15 (App Router)](https://nextjs.org/)**: React framework for fast rendering and optimized routing.
*   **[React 19](https://react.dev/)**: The core library for building the interfaces.
*   **[Tailwind CSS](https://tailwindcss.com/)**: Utility-first CSS framework for rapid, responsive styling with native Dark Mode support.
*   **[Shadcn UI](https://ui.shadcn.com/)**: A collection of accessible and elegant components (Radix UI) integrated directly into the code.
*   **[Firebase (Auth & Firestore)](https://firebase.google.com/)**: Backend as a Service (BaaS) used for:
    *   **Authentication**: Simple and secure login based on username and password.
    *   **Database**: NoSQL Firestore for real-time storage of categories, movies, nominees, votes, and results.
*   **TypeScript**: Static typing to ensure code safety and predictability.
*   **Lucide React**: Lightweight and consistent SVG icons.

---

## ✨ Features

*   **Mobile-First Design**: Interface designed primarily for phones, ensuring a seamless experience on any screen size with an immersive "Glassmorphism" design.
*   **Simplified Authentication**: "Username" based login system, eliminating the need for complex emails on the frontend.
*   **Two-Pronged Betting**: For each category, you cast two votes:
    *   **"Who will win" (VAI)**: Your objective prediction on the winner.
    *   **"Who I want to win" (QUERO)**: Your emotional favorite.
*   **Gamified Leaderboard**: 
    *   Earn **+2 points** if your "Who will win" prediction is correct.
    *   Earn **+1 point** if your "Who I want to win" favorite takes home the statuette.
    *   Separate leaderboards for overall performance, best objective predictions, and best "lucky" favorites.
*   **Social Transparency**: See exactly what everyone else voted for in detail (after you have registered an account).
*   **Admin Panel**: Restricted area to register Movies, Categories, Nominees, and to log the Official Winners after the ceremony.

---

## 🎮 How to Vote and Participate

Here is a quick guide on how to organize and place your bets:

1.  **Create your Account**:
    *   Access the app and click the **"Criar Conta"** (Register) tab.
    *   Choose a unique username (no spaces) and a password with at least 6 characters.
2.  **Explore the Dashboard**:
    *   After logging in, the home screen will display all available Oscar Categories.
    *   Icons will indicate if your vote in that category is **"Pendente"** (Pending - yellow) or if you have already voted, showing **"Votado"** (Voted - green) along with your chosen movie titles.
3.  **Make your Choices**:
    *   Click on a pending category.
    *   Browse the luxurious nominee cards (with movie posters covering the screen).
    *   For each category, you **must** select:
        *   A **"Quem vai ganhar"** (Who will win) button 🏆 (It will turn gold).
        *   A **"Quero que ganhe"** (Who I want to win) button ❤️ (It will turn red).
    *   **Note:** It can be the same movie or different movies!
    *   Tap **"Salvar Votos"** (Save Votes) locked at the bottom of the screen. You can always come back and change them before the ceremony starts!
4.  **Track the Pool**:
    *   On the home screen, click **"Ver Outros Votos"** (View Other Votes) to access the **Leaderboard (Placar)**.
    *   You will see your score update in real-time as the awards are announced and entered into the system.

---

## 🛠️ How to Run the Project Locally

### Prerequisites
*   Node.js installed (v18 or higher recommended).
*   A Firebase account with a web project configured, and Firestore and Email/Password Auth enabled.

### Installation Steps

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/seu-usuario/oscar-poll.git
    cd oscar-poll
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Environment Variables Setup:**
    *   Create a `.env.local` file in the root of the project.
    *   Paste your Firebase project credentials. The required format is:
    ```env
    NEXT_PUBLIC_FIREBASE_API_KEY="your_api_key_here"
    NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="your_project.firebaseapp.com"
    NEXT_PUBLIC_FIREBASE_PROJECT_ID="your_project_id"
    NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="your_project.appspot.com"
    NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="your_sender_id"
    NEXT_PUBLIC_FIREBASE_APP_ID="your_app_id"
    ```

4.  **Start the Development Server:**
    ```bash
    npm run dev
    ```
    The app will be running at `http://localhost:3000`.

### Admin Panel and Data Seeding

To populate the initial database or use the administration tool, you need the master account:

1.  In the app, register a user with exactly this username: `admin` (the password can be anything).
2.  **Data Auto-Load:** Access the hidden route `http://localhost:3000/seed` and click the button to inject the mocked 2025/2026 movies and nominees.
3.  **Panel Access:** The `admin` user will see a secure button in the header ("Admin"). There, you can register new Movies, Nominees, and most importantly, tag the **Official Winners** so the Leaderboard works!

---

*Developed to create a fast, beautiful, and competitive experience for cinema's most anticipated night.* 🍿🎬
