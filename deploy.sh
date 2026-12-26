# Runs inside Vercel's build (parent dir); the cloned repo is in ./site. Pure static, no functions.
set -e
O=.vercel/output
rm -rf "$O"; mkdir -p "$O/static"
( cd site && node build.mjs )
cp -r site/dist/web/. "$O/static/"
rm -f "$O/static/vercel.json"
node -e '
const fs=require("fs"),d=".vercel/output/static",o={};
for(const f of fs.readdirSync(d))if(f.endsWith(".html")&&f!=="index.html")o[f]={path:f.slice(0,-5)};
const r=(a,b)=>({src:"^"+a+"/?$",status:308,headers:{Location:b}});
fs.writeFileSync(".vercel/output/config.json",JSON.stringify({version:3,overrides:o,routes:[
  r("/dukaan","/local-business"),
  r("/boss-jawab","/reply-assistant"),
  {src:"^/tools/?$",status:307,headers:{Location:"https://abdul-rehman-tools.vercel.app/"}},
  {src:"^/(.+)\\.html$",status:308,headers:{Location:"/$1"}},
  {src:"^/(.+)/$",status:308,headers:{Location:"/$1"}},
  {src:"/.*",headers:{"x-content-type-options":"nosniff","referrer-policy":"strict-origin-when-cross-origin"},continue:true},
  {handle:"filesystem"}
]}));
console.log(Object.keys(o).length+" pages")'
ls "$O/static" | wc -l
