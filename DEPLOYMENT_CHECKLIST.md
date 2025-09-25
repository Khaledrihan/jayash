# 🚀 JAYASH Deployment Checklist

## 📋 Pre-Deployment Setup

### ✅ Environment Variables Required

Add these to your production environment (Vercel/Netlify/etc.):

```bash
# Database
MONGODB_URI=mongodb+srv://your-cluster-url

# Authentication
NEXTAUTH_SECRET=your-nextauth-secret-key
NEXTAUTH_URL=https://yourdomain.com

# Mailjet Email Service
MAILJET_API_KEY=your-mailjet-api-key
MAILJET_SECRET_KEY=your-mailjet-secret-key

# Cloudinary (for image uploads)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Admin Authentication
ADMIN_EMAIL=your-admin-email@domain.com
ADMIN_PASSWORD=your-secure-admin-password
```

### 🔧 Mailjet Setup Steps

1. **Login to Mailjet Dashboard**
   - Go to https://app.mailjet.com/
   - Navigate to Account Settings → API Key Management
   - Copy your API Key and Secret Key

2. **Add Environment Variables**
   ```bash
   MAILJET_API_KEY=your-api-key-here
   MAILJET_SECRET_KEY=your-secret-key-here
   ```

3. **Domain Configuration (After Deployment)**
   - Add your domain to Mailjet sender domains
   - Verify domain ownership with DNS records
   - Update email addresses in `/lib/email.ts`

## 🌐 Post-Deployment Steps

### 1. Domain Email Configuration

After deployment, update these in `/lib/email.ts`:

```typescript
// Change from:
address: 'orders@yourdomain.com'

// To your actual domain:
address: 'orders@jayash.com' // or whatever your domain is
```

### 2. Mailjet Domain Verification

1. **Add Sender Domain in Mailjet:**
   - Go to Mailjet Dashboard → Account Settings → Sender domains
   - Add your domain (e.g., `jayash.com`)

2. **Add DNS Records:**
   - Add the TXT record Mailjet provides to your domain's DNS
   - Wait for verification (can take up to 24 hours)

3. **Update Email Addresses:**
   - Replace all `@yourdomain.com` with your actual domain
   - Test email sending from admin panel

### 3. Test Email Functionality

1. **Place a test order** to verify:
   - Customer confirmation emails work
   - Admin notification emails work
   - Email templates display correctly

2. **Check spam folder** if emails don't arrive
3. **Monitor Mailjet dashboard** for delivery statistics

## 🛠️ Deployment Platforms

### Vercel (Recommended)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod

# Add environment variables in Vercel dashboard
```

### Netlify
```bash
# Install Netlify CLI
npm i -g netlify-cli

# Build and deploy
npm run build
netlify deploy --prod --dir=.next
```

## ✅ Post-Deployment Checklist

- [ ] All environment variables set
- [ ] Database connection working
- [ ] Admin login functional
- [ ] Product management working
- [ ] Checkout process complete
- [ ] Email notifications sending
- [ ] Domain verified in Mailjet
- [ ] SSL certificate active
- [ ] Custom domain configured

## 🆘 Troubleshooting

### Email Issues
- Check Mailjet dashboard for bounce/spam reports
- Verify domain authentication
- Test with different email providers

### Database Issues
- Verify MongoDB URI is correct
- Check network access in MongoDB Atlas

### Environment Variables
- Ensure all required variables are set
- Check for typos in variable names
- Restart deployment after changes

## 📞 Support

If you encounter issues:
1. Check deployment logs
2. Verify environment variables
3. Test individual components
4. Contact hosting provider support if needed

---
**Ready to deploy? Follow this checklist step by step! 🚀**
