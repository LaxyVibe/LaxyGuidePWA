# Deployment Guide for LaxyGuidePWA

## Manual Deployment to Netlify

### Prerequisites
- Netlify account
- GitHub repository with the LaxyGuidePWA code

### Step 1: Build the Project
```bash
cd LaxyGuidePWA
npm install
npm run build
```

### Step 2: Deploy to Netlify

#### Option A: Manual Upload
1. Log into your Netlify dashboard
2. Click "Add new site" → "Deploy manually"
3. Drag and drop the `dist` folder
4. Wait for deployment to complete

#### Option B: GitHub Integration (Recommended)
1. Push your code to GitHub:
   ```bash
   git push origin main
   ```

2. In Netlify dashboard:
   - Click "Add new site" → "Import an existing project"
   - Connect to GitHub and select your repository
   - Set build settings:
     - Build command: `npm run build`
     - Publish directory: `dist`
   - Deploy site

### Step 3: Configure Custom Domain (Optional)
1. In your Netlify site dashboard, go to "Domain management"
2. Add your custom domain
3. Configure DNS settings as instructed

### Step 4: Verify PWA Functionality
1. Open your deployed site
2. Check that it can be installed as a PWA
3. Test offline functionality
4. Verify that DisplayItems are loading from the CMS

## Environment Configuration

The PWA is configured to consume data from:
```
https://raw.githubusercontent.com/LaxyVibe/LaxyGuideCMS/main/content/displayItems/
```

Make sure your LaxyGuideCMS repository is public and contains DisplayItem files.

## Future CI/CD Setup

For automated deployments, consider setting up:

1. **GitHub Actions Workflow** (recommended):
   ```yaml
   # .github/workflows/deploy.yml
   name: Deploy to Netlify
   on:
     push:
       branches: [ main ]
   jobs:
     deploy:
       runs-on: ubuntu-latest
       steps:
         - uses: actions/checkout@v3
         - uses: actions/setup-node@v3
           with:
             node-version: '18'
         - run: npm install
         - run: npm run build
         - uses: netlify/actions/deploy@master
           with:
             publish-dir: './dist'
             production-branch: main
   ```

2. **Webhook Integration**:
   - Set up a webhook from LaxyGuideCMS to trigger rebuilds
   - This ensures the PWA updates when CMS content changes

## Performance Optimization

### For Production:
1. **Enable Brotli compression** in Netlify
2. **Configure caching headers** (already in netlify.toml)
3. **Monitor bundle size** with `npm run build` stats
4. **Add analytics** for usage tracking

### PWA Optimization:
1. **Test with Lighthouse** for PWA score
2. **Verify offline functionality** works correctly
3. **Test installation** on mobile and desktop
4. **Monitor service worker** updates

## Troubleshooting

### Common Issues:

1. **404 on Direct URL Access**:
   - Ensure `netlify.toml` redirects are configured
   - Check that `_redirects` file is generated

2. **CMS Data Not Loading**:
   - Verify LaxyGuideCMS repository is public
   - Check GitHub API rate limits
   - Test DisplayItemService endpoints manually

3. **PWA Not Installing**:
   - Verify manifest.json is accessible
   - Check that all required PWA criteria are met
   - Test with Chrome DevTools Lighthouse

4. **Build Failures**:
   - Check Node.js version compatibility
   - Verify all dependencies are installed
   - Review build logs for specific errors

## Monitoring

After deployment, monitor:
- **Site uptime** via Netlify dashboard
- **Performance metrics** via Lighthouse
- **Error tracking** via browser console
- **Usage analytics** if configured

## Support

For issues related to:
- **PWA functionality**: Check browser compatibility and PWA standards
- **CMS integration**: Verify LaxyGuideCMS repository structure
- **Deployment**: Consult Netlify documentation
- **Performance**: Use Chrome DevTools and Lighthouse
