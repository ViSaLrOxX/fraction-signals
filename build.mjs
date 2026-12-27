import fs from 'node:fs';
const read=(file)=>fs.readFileSync(new URL(file,import.meta.url),'utf8');
const html=read('./page.html').replace('<!--style-->',()=>`<style>${read('./style.css')}</style>`)
  .replace('<!--script-->',()=>`<script>\n'use strict';\n${read('./weights.js')}\n${read('./model.mjs').replace(/^export /gm,'')}\n${read('./app.js')}</script>`);
fs.writeFileSync(new URL('./index.html',import.meta.url),html);
