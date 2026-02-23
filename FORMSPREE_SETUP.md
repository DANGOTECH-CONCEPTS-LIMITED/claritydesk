# Formspree Setup Guide for ClarityDesk Contact Form

This guide will help you set up Formspree to send emails directly from the app without leaving.

**Note:** Formspree works perfectly with React Native and is much simpler than EmailJS!

## Step 1: Create Formspree Account

1. Go to [https://formspree.io/](https://formspree.io/)
2. Click **"Get Started"** and create a free account
3. Verify your email address

## Step 2: Create a New Form

1. Once logged in, click **"+ New Form"** button
2. Give your form a name (e.g., "ClarityDesk Contact Form")
3. Set the **email address** where you want to receive submissions:
   - Enter: **kgeorgewilliam60@gmail.com**
4. Click **"Create Form"**

## Step 3: Get Your Form ID

1. After creating the form, you'll see your form dashboard
2. Look for the **Form ID** (it looks like: `mwkzdvzb` or similar)
3. Copy this Form ID

## Step 4: Update the App

Open `src/views/ContactViewNew.tsx` and replace the placeholder (around line 27):

```typescript
const FORMSPREE_FORM_ID = 'YOUR_FORMSPREE_ID';
```

With your actual Form ID:

```typescript
const FORMSPREE_FORM_ID = 'mwkzdvzb'; // Replace with your actual Form ID
```

## Step 5: Test the Form

1. Restart your app if it's running
2. Navigate to the Contact page
3. Fill out the form and click "Send Message"
4. Check **kgeorgewilliam60@gmail.com** for the email!

That's it! Much simpler than EmailJS.

## Free Tier Limits

Formspree free tier includes:

- **50 submissions per month**
- No credit card required
- Perfect for testing and small projects
- Works with React Native (no browser restrictions!)

## Additional Features (Optional)

In your Formspree dashboard, you can:

- View all form submissions
- Set up email notifications
- Add custom thank you page
- Enable reCAPTCHA spam protection
- Export submissions as CSV

## Troubleshooting

**"Failed to send message" error:**

- Double-check your Form ID is correct
- Make sure there are no extra spaces
- Verify your Formspree account is active
- Check internet connection

**Not receiving emails:**

- Check spam/junk folder in kgeorgewilliam60@gmail.com
- Verify the email address in Formspree form settings
- Check form submissions in Formspree dashboard

**Need more submissions?**

- Free tier: 50/month
- Paid plans start at $10/month for 1,000 submissions

---

Need help? Contact: kgeorgewilliam60@gmail.com
