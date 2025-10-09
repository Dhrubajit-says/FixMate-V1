# 🎨 Email Logo Setup Guide

## Overview

Your email notifications now support custom company logos! This guide will help you add your logo to make the emails look even more professional and branded.

---

## 📋 Quick Summary

To add your logo to emails:
1. Host your logo image online (publicly accessible URL)
2. Add `EMAIL_LOGO_URL` to your `.env` file
3. Restart your backend server
4. Test by sending an email

**That's it!** Your logo will appear in all vendor notification emails.

---

## 🚀 Step-by-Step Setup

### Step 1: Prepare Your Logo

#### Logo Requirements:
- **Format**: PNG or JPEG (PNG with transparent background recommended)
- **Size**: 400-600px wide (will be automatically resized to 180px max)
- **Aspect Ratio**: Horizontal logos work best (2:1 or 3:1 ratio)
- **File Size**: Under 200KB (smaller is better for email loading speed)
- **Background**: Transparent background (PNG) works best on gradient header

#### Recommended Logo Specifications:
```
Ideal Size: 600px × 200px (3:1 ratio)
Format: PNG with transparent background
File Size: < 100KB
Color: White or light colors (shows well on purple gradient)
```

---

### Step 2: Host Your Logo Online

You have several options to host your logo:

#### Option 1: Use Your Own Website (Recommended)
Upload your logo to your website:
```
https://yourdomain.com/logo.png
https://yourdomain.com/assets/email-logo.png
https://yourdomain.com/images/logo-white.png
```

#### Option 2: Use Cloud Storage

**Supabase Storage (If you're already using it):**
1. Upload logo to your Supabase storage
2. Make it publicly accessible
3. Copy the public URL:
   ```
   https://yourproject.supabase.co/storage/v1/object/public/assets/logo.png
   ```

**CloudFront / AWS S3:**
```
https://yourcdn.cloudfront.net/logo.png
```

**Google Cloud Storage:**
```
https://storage.googleapis.com/your-bucket/logo.png
```

#### Option 3: Use Image Hosting Services

**ImgBB (Free):**
1. Visit: https://imgbb.com/
2. Upload your logo
3. Copy the direct link

**Imgur (Free):**
1. Visit: https://imgur.com/
2. Upload your logo
3. Right-click image → Copy image address

**CloudFlare Images:**
1. Upload to CloudFlare
2. Get public URL

**Important:** Make sure the URL is:
- Publicly accessible (no authentication required)
- Direct link to image file (ends with .png, .jpg, etc.)
- HTTPS (secure connection)
- Fast loading (use CDN if possible)

---

### Step 3: Add Logo URL to Environment Variables

Open your `backend/.env` file and add:

```env
# ============================================
# EMAIL LOGO CONFIGURATION
# ============================================

# Direct URL to your logo image (PNG or JPEG)
# Logo will be displayed at max-width: 180px in emails
# Recommended: White or light-colored logo on transparent background
EMAIL_LOGO_URL=https://yourdomain.com/logo.png

# Optional: Custom company name (fallback if logo fails to load)
COMPANY_NAME=Your Company Name
```

#### Complete Example:

```env
# Email Configuration
EMAIL_SERVICE=gmail
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
ADMIN_NAME=Your Company Team

# Logo Configuration
EMAIL_LOGO_URL=https://yourdomain.com/assets/logo-white.png
COMPANY_NAME=FixMate

# Frontend URL
FRONTEND_URL=http://localhost:3000
```

---

### Step 4: Restart Backend Server

After adding the logo URL, restart your backend:

```bash
cd backend

# Stop the server (Ctrl+C if running)

# Restart the server
npm run dev
```

---

### Step 5: Test Your Logo

#### Method 1: Update an Application Status
1. Log in to Admin Dashboard
2. Update any vendor application status
3. Check your email to see if logo appears

#### Method 2: Check Backend Logs
When server starts, you should see:
```
✅ Logo URL configured: https://yourdomain.com/logo.png
```

#### Method 3: Verify Logo URL
Open the logo URL in your browser:
```
https://yourdomain.com/logo.png
```

If the image loads, it will work in emails!

---

## 🎨 Logo Design Tips

### For Dark/Purple Gradient Background

Since the email header has a purple gradient background, your logo should:

1. **Use White or Light Colors**
   - White logo works best
   - Light gray or light colors also work
   - Avoid dark colors (they won't show up well)

2. **Transparent Background**
   - PNG with transparent background is ideal
   - Shows beautifully on gradient
   - Looks more professional

3. **Simple Design**
   - Clean, minimalist logos work best in emails
   - Avoid too much detail (may not show at small size)
   - High contrast elements

### Size Considerations

The logo will be displayed at:
- **Max width**: 180px
- **Height**: Auto-scaled to maintain aspect ratio
- **Display**: Centered in header

So if your logo is:
- 600px wide → displays at 180px wide
- 400px wide → displays at 180px wide  
- 150px wide → displays at 150px wide (not scaled up)

---

## 🔧 Troubleshooting

### Logo Doesn't Appear

**Problem**: Logo doesn't show in emails

**Solutions**:
1. **Check URL is accessible**
   - Open URL in browser
   - Should load without login/authentication
   - Should be direct link to image file

2. **Verify environment variable**
   ```bash
   cd backend
   node -e "require('dotenv').config(); console.log('Logo URL:', process.env.EMAIL_LOGO_URL)"
   ```

3. **Check file format**
   - Must be image file (.png, .jpg, .jpeg)
   - Not a webpage or HTML file
   - Not requiring authentication

4. **Restart server**
   - Environment variables only load on startup
   - Stop and restart backend server

### Logo is Too Small/Large

**Problem**: Logo appears at wrong size

**Solution**:
The logo automatically resizes to max 180px width. If you want it different:

Edit `backend/services/emailService.js`:
```javascript
// Find this line:
<img src="${logoUrl}" alt="${brandName} Logo" style="max-width: 180px; ...

// Change max-width to your preference:
<img src="${logoUrl}" alt="${brandName} Logo" style="max-width: 220px; ...
```

### Logo Doesn't Load in Some Email Clients

**Problem**: Logo works in Gmail but not Outlook

**Solutions**:
1. **Use HTTPS URL** (not HTTP)
   - Secure connections work better
   - Some clients block HTTP images

2. **Use well-known hosting**
   - Major CDNs (CloudFront, CloudFlare) work best
   - Email providers trust these domains

3. **Check image format**
   - PNG and JPEG work universally
   - SVG may not work in all clients

### Fallback When Logo Doesn't Load

If the logo fails to load for any reason, the email will automatically show:
- Company name in large text instead
- Still looks professional
- Uses COMPANY_NAME from environment variable

---

## 📝 Best Practices

### Do's:
✅ Use HTTPS URLs (secure)  
✅ Use PNG with transparent background  
✅ Use white or light-colored logos  
✅ Keep file size under 100KB  
✅ Use reputable hosting (CDN, your own domain)  
✅ Test logo in multiple email clients  
✅ Have a descriptive alt text (automatic)  

### Don'ts:
❌ Don't use HTTP URLs (insecure)  
❌ Don't use dark logos on dark background  
❌ Don't use huge file sizes (slow loading)  
❌ Don't use temporary hosting links  
❌ Don't use authentication-required URLs  
❌ Don't forget to restart server after changes  

---

## 🎨 Logo Templates

### If You Need a Logo

**Design your own:**
- **Canva**: https://www.canva.com/ (free templates)
- **Figma**: https://www.figma.com/ (professional tool)
- **Adobe Express**: https://www.adobe.com/express/ (quick designs)

**Hire a designer:**
- **Fiverr**: Professional logos from $5-$50
- **99designs**: Crowdsourced logo competitions
- **Upwork**: Hire freelance designers

**AI Logo Generators:**
- **Looka**: AI-powered logo generation
- **LogoMakr**: Simple online tool
- **Hatchful by Shopify**: Free logo maker

---

## 📊 Testing Checklist

Before going live, test your logo:

- [ ] Logo URL opens in browser
- [ ] Image loads without authentication
- [ ] URL starts with `https://`
- [ ] File format is PNG or JPEG
- [ ] File size is reasonable (< 200KB)
- [ ] Logo looks good on purple gradient
- [ ] Logo is visible (white/light colors)
- [ ] Added to `.env` file correctly
- [ ] Backend server restarted
- [ ] Test email sent and received
- [ ] Logo appears in email
- [ ] Logo looks good on desktop email
- [ ] Logo looks good on mobile email
- [ ] Fallback text works (if logo fails)

---

## 🔄 Changing Your Logo Later

To update your logo:

1. Upload new logo to same URL (overwrites old)
   - OR -
2. Upload to new URL and update `.env`:
   ```env
   EMAIL_LOGO_URL=https://yourdomain.com/new-logo.png
   ```
3. Restart backend server
4. Send test email to verify

---

## 🌟 Examples

### Example 1: Simple Setup with Supabase

```env
# Use Supabase storage for logo
EMAIL_LOGO_URL=https://nkgbolrmuifaabdvejdo.supabase.co/storage/v1/object/public/assets/logo-white.png
COMPANY_NAME=FixMate
```

### Example 2: Using Your Own Domain

```env
# Use your own website
EMAIL_LOGO_URL=https://www.yourcompany.com/assets/email-logo.png
COMPANY_NAME=Your Company Name
```

### Example 3: Using CDN

```env
# Use CloudFront CDN for fast loading
EMAIL_LOGO_URL=https://d12345abc.cloudfront.net/logo.png
COMPANY_NAME=YourBrand
```

---

## 📞 Need Help?

If you're having trouble with the logo setup:

1. **Check the URL** - Does it open in a browser?
2. **Check the console** - Any error messages when server starts?
3. **Try a different hosting option** - Maybe try Imgur or ImgBB temporarily
4. **Use fallback** - Even without logo, emails look professional with company name

---

## ✅ Summary

**To Add Logo:**
1. Prepare logo (PNG, white/light color, < 100KB)
2. Upload to public URL
3. Add `EMAIL_LOGO_URL=https://...` to `.env`
4. Restart backend
5. Test!

**That's all!** Your professional emails will now include your branding.

---

*Last Updated: October 2025*  
*Version: 2.0*

