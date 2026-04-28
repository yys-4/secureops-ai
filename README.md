# SecureOps AI

**An AI-powered cybersecurity monitoring platform for industrial OT/IoT environments.**

This repository contains the full-stack source code for SecureOps AI, structured as a monorepo containing a real-time event processing backend and a responsive analytics frontend.

## Tech Stack

### Core Frameworks
- **Backend:** Node.js, Express
- **Frontend:** React 18, Vite
- **Styling:** Tailwind CSS, PostCSS

### Real-Time & Databases
- **WebSocket:** Socket.IO (bi-directional real-time telemetry)
- **Database:** MySQL2 (relational persistence layer)

### Cloud & Integrations (Azure)
- `@azure/identity`
- `@azure/keyvault-secrets`
- `@azure/monitor-ingestion`
- `@azure/openai`

## Key Features

- **Real-Time Telemetry Processing:** Ingests and processes high-throughput OT/ICS security events via Socket.IO.
- **Centralized Cloud Logging:** Asynchronous ingestion of security events into Azure Log Analytics.
- **Automated AI Analysis:** Integrates Azure OpenAI for automated threat analysis and anomalous behavior detection.
- **Dynamic Executive Dashboard:** Real-time data visualization leveraging Recharts and Lucide React within a custom Kinetic Monolith design system.
- **Secure Secret Management:** Native integration with Azure Key Vault to ensure zero hardcoded secrets in production.
- **Resilient Infrastructure:** Centralized error handling, automated DB schema migrations, and scheduled monitoring using cron jobs.

## Prerequisites

- **Node.js**: `>=18.0.0`
- **NPM**: `v9+` or `v10+`
- **MySQL**: `v8.0+` (Running locally or accessible via Azure Flexible Server)
- **Azure CLI**: Required for local testing with `@azure/identity` (DefaultAzureCredential).

## Setup & Local Development

1. **Clone the Repository**
   ```bash
   git clone https://github.com/yys-4/secureops-ai.git
   cd secureops-ai
   ```

2. **Install Dependencies**
   The monorepo uses root-level scripts to bootstrap both environments.
   ```bash
   npm run install:all
   ```

3. **Environment Configuration**
   - Copy `.env.example` to `.env` in both the `backend/` and `frontend/` directories.
   - Fill in your local MySQL credentials and Azure tenant details.

4. **Run the Application**
   Run the backend and frontend concurrently in separate terminal sessions:
   
   *Terminal 1 (Backend API & Socket server)*:
   ```bash
   npm run dev:backend
   ```

   *Terminal 2 (Frontend Client)*:
   ```bash
   npm run dev:frontend
   ```

## Architecture

The project follows a standard decoupled monorepo approach:

- `/backend`: Contains the Express server, Socket.IO event handlers, MySQL connection pool logic, Azure service wrappers, and background cron jobs.
- `/frontend`: Contains the Vite-powered React client, custom design system components, state management, and real-time visualization dashboards.
