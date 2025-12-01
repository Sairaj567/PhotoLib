# Deploying to Oracle Linux Server

Since you have a Linux server and a domain, here is the professional way to host your site using **PM2** (to keep it running) and **Nginx** (to connect your domain).

## Prerequisites
-   Access to your server via SSH.
-   Your domain's DNS (A record) pointing to your server's IP address.

## Step 1: Prepare the Server
Connect to your server and run these commands to install Node.js and Nginx:

```bash
# Update system
sudo dnf update -y

# Install Node.js (v20)
curl -fsSL https://rpm.nodesource.com/setup_20.x | sudo bash -
sudo dnf install -y nodejs

# Install Nginx
sudo dnf install -y nginx

# Install Git
sudo dnf install -y git

# Install PM2 (Process Manager)
sudo npm install -g pm2
```

## Step 2: Deploy the Code
1.  **Clone your repository** (or upload your files):
    ```bash
    git clone <your-github-repo-url> photo-lib
    cd photo-lib
    ```
    *If you haven't pushed to GitHub, you can upload the files using SFTP (FileZilla).*

2.  **Install Dependencies & Build**:
    ```bash
    npm install
    npm run build
    ```

3.  **Setup Environment Variables**:
    Create the `.env.local` file on the server:
    ```bash
    nano .env.local
    ```
    Paste your environment variables (Service Account, Folder ID, Password). Press `Ctrl+O` to save and `Ctrl+X` to exit.

## Step 3: Start the App with PM2
PM2 keeps your app running in the background and restarts it if it crashes.

```bash
pm2 start npm --name "photo-lib" -- start
pm2 save
pm2 startup
```
*(Run the command displayed by `pm2 startup` to save the startup script).*

## Step 4: Configure Nginx (Reverse Proxy)
This connects your domain to the Next.js app running on port 3000.

1.  **Edit Nginx Config**:
    ```bash
    sudo nano /etc/nginx/conf.d/photo-lib.conf
    ```

2.  **Paste this configuration** (replace `your-domain.com` with your actual domain):
    ```nginx
    server {
        listen 80;
        server_name your-domain.com www.your-domain.com;

        location / {
            proxy_pass http://localhost:3000;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection 'upgrade';
            proxy_set_header Host $host;
            proxy_cache_bypass $http_upgrade;
        }
    }
    ```

3.  **Start Nginx**:
    ```bash
    sudo systemctl enable nginx
    sudo systemctl start nginx
    ```

## Step 5: Enable SSL (HTTPS)
Secure your site with a free certificate from Let's Encrypt.

1.  **Install Certbot**:
    ```bash
    sudo dnf install -y certbot python3-certbot-nginx
    ```

2.  **Get Certificate**:
    ```bash
    sudo certbot --nginx -d your-domain.com -d www.your-domain.com
    ```
    Follow the prompts. Certbot will automatically update your Nginx config to use HTTPS.

## Done!
Your site should now be live at `https://your-domain.com`.
