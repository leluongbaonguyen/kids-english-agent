import esbuild from 'esbuild';
import fs from 'fs';

async function testSSR() {
  const code = `
    import React from 'react';
    import ReactDOMServer from 'react-dom/server';
    import EnglishTheoryMasterPage from './client/src/components/EnglishTheoryMasterPage.jsx';

    global.window = { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => {}, location: { hash: '' } };
    global.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };

    const html = ReactDOMServer.renderToString(
      React.createElement(EnglishTheoryMasterPage, { addToast: () => {}, onNavigateTab: () => {} })
    );
    console.log('SSR Render EnglishTheoryMasterPage SUCCESS, HTML length:', html.length);
  `;
  const result = await esbuild.build({
    stdin: { contents: code, resolveDir: process.cwd(), loader: 'jsx' },
    bundle: true,
    write: false,
    format: 'esm',
    platform: 'node',
    target: 'node20',
    packages: 'external'
  });
  fs.writeFileSync('temp_theory_ssr.mjs', result.outputFiles[0].text);
  await import('./temp_theory_ssr.mjs');
  try { fs.unlinkSync('temp_theory_ssr.mjs'); } catch {}
}
testSSR();
