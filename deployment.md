# Production Deployment Guide

To make your Photo Gallery production-ready and accessible from anywhere, you have two main options:

## Option 1: Deploy to Vercel (Recommended for Web Access)
Vercel is the creators of Next.js and offers the easiest way to host your site for free.

### Steps:
1.  **Push your code to GitHub**:
    -   Create a repository on GitHub.
    -   Run these commands in your terminal:
        ```bash
        git add .
        git commit -m "Ready for deployment"
        git branch -M main
        git remote add origin <your-github-repo-url>
        git push -u origin main
        ```
2.  **Import to Vercel**:
    -   Go to [vercel.com](https://vercel.com) and sign up.
    -   Click "Add New..." -> "Project".
    -   Import your GitHub repository.
3.  **Configure Environment Variables**:
    -   In the Vercel project setup, look for "Environment Variables".
    -   Add all the variables from your `.env.local` file:
        -   `GOOGLE_SERVICE_ACCOUNT_EMAIL`
        -   `GOOGLE_PRIVATE_KEY` (Copy the whole value including `-----BEGIN...`)
        -   `GOOGLE_DRIVE_FOLDER_ID`
        -   `ACCESS_PASSWORD`
4.  **Deploy**:
    -   Click "Deploy".
    -   Vercel will build your site and give you a URL (e.g., `your-project.vercel.app`).

## Option 2: Run Locally in Production Mode
If you only want to run it on your computer but faster and more stable:

1.  **Build the application**:
    ```bash
    npm run build
    ```
2.  **Start the server**:
    ```bash
    npm start
    ```
    -   The site will run on `http://localhost:3000` but will be much faster than `npm run dev`.

## Important Notes
-   **Security**: Since this is a private site, ensure your `ACCESS_PASSWORD` is strong.
-   **Google Drive**: Your Service Account needs to access the folder. This works fine on Vercel as long as the environment variables are correct.
-   **Image Caching**: The current implementation proxies images. On Vercel, this might hit usage limits if you have thousands of photos and view them constantly. For a personal couple's site, the free tier is usually sufficient.
