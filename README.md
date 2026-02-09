# Sazzón Website

A modern clothing brand website with email-based access control and password-protected product catalog.

## Features

- Email collection when store is blocked
- Password-protected product catalog
- Admin panel for managing products and store state
- Firebase Firestore for data storage
- SendGrid for email notifications
- Clean, minimal design with Sazzón brand colors (Orange, Black, Olive Green, Gold, White)

## Setup

### 1. Install Dependencies

```bash
npm install
```

### 2. Firebase Setup

1. Create a Firebase project at [https://console.firebase.google.com](https://console.firebase.google.com)
2. Enable **Firestore Database** (start in production mode)
3. Enable **Firebase Authentication** (Email/Password provider)
4. (Optional) Enable **Firebase Storage** for product images
5. Go to Project Settings → General → Your apps → Web app
6. Copy the Firebase configuration values

### 3. Firebase Admin SDK Setup

1. Go to Project Settings → Service Accounts
2. Click "Generate new private key"
3. Download the JSON file and extract the `private_key` and `client_email` values

### 4. SendGrid Setup

1. Create a SendGrid account at [https://sendgrid.com](https://sendgrid.com)
2. Create an API key in Settings → API Keys
3. Verify your sender email address

### 5. Environment Variables

Create a `.env.local` file in the root directory:

```env
# Firebase (client) – from Firebase Console → Project settings → Your apps
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project_id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project_id.firebasestorage.app
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=G-xxxxxxxxxx

# Firebase Admin (server) – choose one method:
# Method 1: Path to service account JSON file (recommended for local dev)
FIREBASE_SERVICE_ACCOUNT_PATH=./your-project-firebase-adminsdk-xxxxx.json

# Method 2: Or set these (e.g. for Vercel). Use \n for newlines in the key.
# FIREBASE_ADMIN_PROJECT_ID=your_project_id
# FIREBASE_ADMIN_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your_project_id.iam.gserviceaccount.com
# FIREBASE_ADMIN_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"

# SendGrid – from SendGrid → API Keys; FROM = verified sender email
SENDGRID_API_KEY=your_sendgrid_api_key
SENDGRID_FROM_EMAIL=noreply@sazzon.com
```

**Note**: For Firebase Admin, use either `FIREBASE_SERVICE_ACCOUNT_PATH` (path to the JSON key file) or the three env vars. For `FIREBASE_ADMIN_PRIVATE_KEY`, keep `\n` as literal or use real newlines—the code accepts both.

### 6. Firestore Security Rules

Set up Firestore security rules in Firebase Console → Firestore Database → Rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Store config - read for public, write for admin only
    match /storeConfig/{document} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    
    // Products - read when store is open, write for admin only
    match /products/{productId} {
      allow read: if true; // Will be filtered by store state in app
      allow write: if request.auth != null;
    }
    
    // Emails - write for public, read for admin only
    match /emails/{emailId} {
      allow create: if true;
      allow read: if request.auth != null;
    }
  }
}
```

### 7. Initial Admin User Setup

1. Go to Firebase Console → Authentication → Users
2. Click "Add user" and create an admin account with email/password
3. Use this account to log in to the admin panel at `/admin/login`

### 8. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Initial Configuration

1. **Set Store Password**: 
   - Log in to admin panel at `/admin/login`
   - Go to Dashboard
   - Set the shared password that users will receive via email

2. **Add Products**:
   - Go to Products in admin panel
   - Add your products with images, sizes, prices, etc.

3. **Toggle Store State**:
   - Use the "Open Store" / "Block Store" button in the Dashboard
   - When blocked, users can only submit emails
   - When open, users need the password to access products

## Project Structure

- `app/` - Next.js App Router pages and API routes
- `components/` - React components
- `lib/` - Utility functions (Firebase, Firestore, Email, Auth)
- `public/` - Static assets

## Brand Colors

- **Orange** (#FF6B35) - Primary color for CTAs and highlights
- **Black** - Text, backgrounds, borders
- **Olive Green** (#6B7F3A) - Secondary accents
- **Gold** (#D4AF37) - Premium accents
- **White** - Backgrounds

## Deployment

This project can be deployed to Vercel, Netlify, or any platform that supports Next.js.

Make sure to:
1. Set all environment variables in your deployment platform
2. Configure Firebase Security Rules
3. Set up your domain in Firebase if using custom domain
