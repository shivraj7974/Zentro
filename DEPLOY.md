# How to Deploy LetsConnect

Here is a step-by-step guide to deploying your application for free.

## 1. Deploy Backend (Render)
1.  Push your code to **GitHub** (You already did this!).
2.  Go to [Render.com](https://render.com/) and create a 'New Web Service'.
3.  Connect your GitHub repository `meraomegle`.
4.  **Root Directory**: `server`
5.  **Build Command**: `npm install`
6.  **Start Command**: `npm start`
7.  Click **Deploy**.
8.  **COPY** the URL Render gives you (e.g., `https://letsconnect-backend.onrender.com`).

## 2. Deploy Frontend (Vercel)
1.  Go to [Vercel.com](https://vercel.com) and 'Add New Project'.
2.  Import the same GitHub repository.
3.  **Framework Preset**: Vite (should detect automatically).
4.  **Root Directory**: `client`
5.  **Environment Variables** (Important!):
    - Name: `VITE_API_URL`
    - Value: `https://...` (The URL you copied from Render).
6.  Click **Deploy**.

## 3. Verify
- Open your Vercel URL.
- It should connect to the Render backend and allow you to chat!
