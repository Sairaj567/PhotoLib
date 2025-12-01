# Adding Google Photos

You asked how to add photos from Google Photos. This is a bit more complex than Google Drive because **Google Photos does not support Service Accounts**. It requires a real user to log in and grant permission.

Here are your two options:

## Option 1: Move Photos to Drive (Easiest)
The simplest way is to move your photos into the Google Drive folder we are already using.
1.  Go to [Google Photos](https://photos.google.com).
2.  Select the photos you want.
3.  Download them.
4.  Upload them to your **Shared Drive Folder**.
*   **Pros**: No code changes needed. Works instantly.
*   **Cons**: Manual process.

## Option 2: Integrate Google Photos API (Advanced)
We can build a feature to fetch photos directly from your Google Photos account.
**Requirements**:
1.  You need to create an **OAuth 2.0 Client ID** in Google Cloud Console.
2.  We need to add a "Connect Google Photos" button to the website.
3.  You will need to log in with your Google account on the website once to authorize access.
4.  We will save a "Refresh Token" to keep the connection alive.

**Changes Required**:
*   New API route for OAuth flow (`/api/auth/google`).
*   New library methods to fetch from Google Photos API.
*   Database or file storage to save the tokens (since we can't hardcode them like the Service Account key).

### Which one do you prefer?
If you want **Option 2**, I can guide you through setting up the OAuth credentials and writing the code.
