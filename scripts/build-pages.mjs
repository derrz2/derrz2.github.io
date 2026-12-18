import {mkdir,cp,rm,readFile,writeFile} from 'node:fs/promises';
const html=await readFile('index.html','utf8');
const data=JSON.parse(await readFile('citations.json','utf8'));
const slugs=[...html.matchAll(/class="citation-link" data-paper="([^"]+)"/g)].map(m=>m[1]);
if(slugs.length!==Object.keys(data.papers||{}).length||!slugs.every(s=>Number.isSafeInteger(data.papers?.[s]?.count)))throw Error('Invalid publication citation snapshot');
await rm('_site',{recursive:true,force:true});await mkdir('_site');
for(const path of ['index.html','styles.css','controls.js','site.js','CREDITS.txt','ambient-network.js','citations.js','citations.json','assets','logo-review'])await cp(path,'_site/'+path,{recursive:true});
const rendered=html.replace(/(<a class="citation-link" data-paper="([^"]+)"[^>]*>[\s\S]*?<span class="citation-count">)\d+(<\/span>)/g,(_,before,slug,after)=>before+data.papers[slug].count+after);
// Preserve the existing production-only integrations without modifying the preview.
const productionHead=await readFile('scripts/production-head.html','utf8');
await writeFile('_site/index.html',rendered.replace('</head>',()=>productionHead+'</head>'));
await writeFile('_site/.nojekyll','');
console.log(`Built static homepage and logo gallery with ${slugs.length} citation counts.`);
