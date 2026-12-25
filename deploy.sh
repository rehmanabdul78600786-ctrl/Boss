# Runs inside Vercel's build: turns the cloned folder "site" into static files plus one small function.
set -e
O=.vercel/output
rm -rf $O; mkdir -p $O/static $O/functions/api/tools.func
fn() { mkdir -p "$O/functions/api/$1.func"; cp site/api/tools.js "$O/functions/api/$1.func/tools.js"; cp "site/api/$2" "$O/functions/api/$1.func/index.js"; printf '{"runtime":"nodejs22.x","handler":"index.js","launcherType":"Nodejs","shouldAddHelpers":true,"maxDuration":60}' > "$O/functions/api/$1.func/.vc-config.json"; }
printf "module.exports=require('./tools.js');" > site/api/entry.js
fn tools entry.js
[ "$VERCEL_ENV" = preview ] && [ -f site/api/all.js ] && fn all all.js || true
rm -rf site/.git site/README.md site/vercel.json site/api site/deploy.sh
cp -r site/. $O/static/
node -e '
const fs=require("fs"),o={};for(const f of fs.readdirSync(".vercel/output/static"))if(f.endsWith(".html")&&f!=="index.html")o[f]={path:f.slice(0,-5)};
const r=(a,b)=>({src:"^"+a+"/?$",status:308,headers:{Location:b}});
fs.writeFileSync(".vercel/output/config.json",JSON.stringify({version:3,overrides:o,routes:[r("/dukaan","/local-business"),r("/boss-jawab","/reply-assistant"),{src:"^/tools/?$",status:307,headers:{Location:"https://abdul-rehman-tools.vercel.app/"}},{src:"^/(.+)\\.html$",status:308,headers:{Location:"/$1"}},{src:"^/(.+)/$",status:308,headers:{Location:"/$1"}},{src:"/.*",headers:{"x-content-type-options":"nosniff","referrer-policy":"strict-origin-when-cross-origin"},continue:true},{handle:"filesystem"}]}));
console.log(Object.keys(o).length+" pages")'
ls $O/static | wc -l
