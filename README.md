# Automated Research Agent

This project is a web-based application that utilizes a sophisticated AI agent to automate the research process. The agent, powered by Google's Gemini API, can take a user's query, perform a web search, and generate a concise summary with citations.

## Features

- **Simple and Intuitive UI:** A clean and user-friendly interface for entering research queries.
- **ReAct Agent:** The backend employs a ReAct (Reasoning and Acting) agent, which provides a transparent "thinking process" for the user to follow.
- **Google Search Integration:** The agent uses Google Search to gather up-to-date information from the web.
- **Summarization with Citations:** The final output is a concise summary of the research findings, complete with clickable citations that link to the original sources.
- **Frontend and Backend Separation:** The application is built with a separate frontend (React) and backend (Node.js/Express), allowing for scalability and maintainability.

## Tech Stack

- **Frontend:**
  - React
  - Vite
  - Tailwind CSS
- **Backend:**
  - Node.js
  - Express
  - Google Generative AI (Gemini)

## How it Works

1.  The user enters a research query into the frontend application.
2.  The frontend sends a request to the backend `/research` endpoint.
3.  The backend's ReAct agent receives the query and begins its reasoning process.
4.  The agent uses the `googleSearch` tool to find relevant information.
5.  The agent processes the search results, generates a summary, and adds citations.
6.  The backend sends the final answer and the agent's thinking process back to the frontend.
7.  The frontend displays the thinking process and the final answer with clickable citations.

## Getting Started

### Prerequisites

- Node.js and npm installed
- A Gemini API key

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/your-username/automated-research-agent.git
    cd automated-research-agent
    ```

2.  **Install frontend dependencies:**
    ```bash
    npm install
    ```

3.  **Install backend dependencies:**
    ```bash
    cd backend
    npm install
    ```

4.  **Set up environment variables:**
    - Create a `.env` file in the `backend` directory.
    - Add your Gemini API key to the `.env` file:
      ```
      GEMINI_API_KEY=your-api-key
      ```

### Running the Application

1.  **Start the backend server:**
    ```bash
    cd backend
    npm start
    ```

2.  **Start the frontend development server:**
    ```bash
    npm run dev
    ```

The application will be available at `http://localhost:5173`.