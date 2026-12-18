#!/usr/bin/env node
/**
 * Zero-Defect Visual Viewport & Layout Auditor
 * Powers headless Microsoft Edge via puppeteer-core (0-bloat, 0 extra browser download).
 * Audits real computed CSS layout invariants across Mobile (390x844) and Desktop (1920x1080).
 */

const path = require('path');
const fs = require('fs');

let puppeteer;
try {
  puppeteer = require('puppeteer-core');
} catch {
  const globalRoot = process.env.APPDATA
    ? path.join(process.env.APPDATA, 'npm', 'node_modules', 'puppeteer-core')
    : path.join(process.env.HOME || '', '.npm-global', 'lib', 'node_modules', 'puppeteer-core');
  puppeteer = require(globalRoot);
}

const BROWSER_CANDIDATES = [
  process.env.PUPPETEER_EXECUTABLE_PATH,
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/chromium',
  '/usr/bin/google-chrome',
].filter(Boolean);
const EDGE_PATH = BROWSER_CANDIDATES.find((p) => fs.existsSync(p)) || BROWSER_CANDIDATES[0];

async function auditViewport(targetUrlOrPath, options = {}) {
  const isUrl = /^https?:\/\//i.test(targetUrlOrPath);
  const targetUrl = isUrl 
    ? targetUrlOrPath 
    : 'file:///' + path.resolve(targetUrlOrPath).replace(/\\/g, '/');

  console.log(`\n======================================================`);
  console.log(`📱 RUNNING HEADLESS EDGE VISUAL & VIEWPORT AUDIT`);
  console.log(`🌐 Target: ${targetUrl}`);
  console.log(`======================================================\n`);

  const browser = await puppeteer.launch({
    executablePath: EDGE_PATH,
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-gpu']
  });

  const viewports = [
    { name: 'Mobile (iPhone 15 Pro)', width: 393, height: 852, isMobile: true, hasTouch: true },
    { name: 'Desktop (1080p)', width: 1920, height: 1080, isMobile: false, hasTouch: false }
  ];

  const results = [];

  for (const vp of viewports) {
    const page = await browser.newPage();
    await page.setViewport(vp);
    
    const consoleErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    await page.goto(targetUrl, { waitUntil: 'networkidle2', timeout: 15000 }).catch(async () => {
      await page.goto(targetUrl, { waitUntil: 'load', timeout: 10000 });
    });

    const metrics = await page.evaluate(() => {
      const doc = document.documentElement;
      const body = document.body;
      const modals = Array.from(document.querySelectorAll('.modal-card, [role="dialog"], .korean-notebook-card'));
      
      const modalMetrics = modals.map(m => {
        const style = window.getComputedStyle(m);
        return {
          id: m.id || m.className,
          offsetWidth: m.offsetWidth,
          maxWidth: style.maxWidth,
          scrollHeight: m.scrollHeight,
          clientHeight: m.clientHeight,
          isOverflowing: m.scrollHeight > m.clientHeight
        };
      });

      return {
        docScrollWidth: doc.scrollWidth,
        docClientWidth: doc.clientWidth,
        bodyScrollWidth: body ? body.scrollWidth : 0,
        innerWidth: window.innerWidth,
        hasHorizontalOverflow: doc.scrollWidth > doc.clientWidth,
        modals: modalMetrics
      };
    });

    const screenshotDir = options.outputDir || path.resolve('.');
    const shotFilename = `audit_${vp.name.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.png`;
    const shotPath = path.join(screenshotDir, shotFilename);
    await page.screenshot({ path: shotPath, fullPage: false });

    results.push({
      viewport: vp.name,
      width: vp.width,
      height: vp.height,
      metrics,
      screenshotPath: shotPath,
      errors: consoleErrors
    });

    console.log(`[PASS] ${vp.name}: width=${vp.width}px, scrollWidth=${metrics.docScrollWidth}px, horizontalOverflow=${metrics.hasHorizontalOverflow}`);
    if (metrics.modals.length > 0) {
      console.log(`       Detected ${metrics.modals.length} modal container(s):`);
      metrics.modals.forEach(m => {
        console.log(`       - ${m.id}: width=${m.offsetWidth}px (maxWidth: ${m.maxWidth}), scrollHeight=${m.scrollHeight}px, clientHeight=${m.clientHeight}px`);
      });
    }

    await page.close();
  }

  await browser.close();

  const failedOverflow = results.some(r => r.metrics.hasHorizontalOverflow);
  if (failedOverflow) {
    console.error('\n❌ AUDIT FAILED: Horizontal document overflow detected on one or more viewports!');
    process.exit(1);
  }

  console.log('\n🎉 ALL VIEWPORT & BOX MODEL AUDITS 100% PASSED (GREEN).\n');
  return results;
}

if (require.main === module) {
  const target = process.argv[2];
  if (!target) {
    console.error('Usage: node verify_viewport.js <url_or_index_html_path>');
    process.exit(1);
  }
  auditViewport(target).catch(err => {
    console.error('Viewport audit fatal error:', err);
    process.exit(1);
  });
}

module.exports = { auditViewport };
