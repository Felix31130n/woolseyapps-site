// Share pictures (1200x630), one per page: node make_share.js [only-missing]. Reads docs/, so run build.py first, then again after.
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
(async()=>{const d=path.join(__dirname,'docs'),out=path.join(__dirname,'src/share');fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch(),p=await b.newPage({viewport:{width:1200,height:630}});
const b64=(f,t)=>`data:${t};base64,`+fs.readFileSync(f).toString('base64');
const fonts=fs.readFileSync(path.join(__dirname,'src/fonts/fonts.css'),'utf8').replace(/url\((["']?)([^"')]+)\1\)/g,(m,q,u)=>{const f=path.join(__dirname,'src',u.replace(/^(\.\/)?/,''));const g=fs.existsSync(f)?f:path.join(__dirname,'src/fonts',path.basename(u));return `url(${b64(g,'font/woff2')})`});
for(const f of fs.readdirSync(d).filter(x=>x.endsWith('.html')&&!/^(404|google)/.test(x))){const s=f==='index.html'?'home':f.slice(0,-5),o=path.join(out,s+'.jpg');
if(process.argv[2]&&fs.existsSync(o))continue;const h=fs.readFileSync(path.join(d,f),'utf8'),h1=(h.match(/<h1[^>]*>(.*?)<\/h1>/s)||[])[1].replace(/: (play )?free in your browser/,''),ic=(h.match(/<link rel="icon" href="([^"]+)"/)||[])[1];
const sub=/class="game"/.test(h)?'Play free in your browser':/class="tool"/.test(h)?'Free tool':'woolseyapps.com';
await p.setContent(`<style>${fonts}body{margin:0;width:1200px;height:630px;background:#121218;color:#fff;display:flex;align-items:center;gap:56px;padding:0 70px;box-sizing:border-box;font-family:"Space Grotesk"}img{width:290px;height:290px;border-radius:64px;flex:none}h1{font-size:${h1.length>55?54:66}px;line-height:1.08;margin:0 0 26px}p{margin:0;font-size:31px;color:#6ddc8b;font-weight:700}</style><img src="${b64(path.join(d,ic),'image/webp')}"><div><h1>${h1}</h1><p>${sub}</p></div>`);
await p.evaluate(()=>document.fonts.ready);await p.screenshot({path:o,type:'jpeg',quality:82})}
await b.close()})()
