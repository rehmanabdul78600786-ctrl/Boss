# Runs inside Vercel's build: turns the cloned folder "site" into static files plus one small function.
set -e
O=.vercel/output
rm -rf $O; mkdir -p $O/static $O/functions/api/tools.func
cp site/api/tools.js $O/functions/api/tools.func/tools.js; printf "module.exports=require('./tools.js');" > $O/functions/api/tools.func/index.js
printf '{"runtime":"nodejs22.x","handler":"index.js","launcherType":"Nodejs","shouldAddHelpers":true,"maxDuration":60}' > $O/functions/api/tools.func/.vc-config.json
if [ "$VERCEL_ENV" = preview ] && [ -f site/api/all.js ]; then cp -r $O/functions/api/tools.func $O/functions/api/all.func; cp site/api/all.js $O/functions/api/all.func/index.js; fi
rm -rf site/.git site/README.md site/api site/deploy.sh; cp -r site/. $O/static/
node -e '
const fs=require("fs"),o={};for(const f of fs.readdirSync(".vercel/output/static"))if(f.endsWith(".html")&&f!=="index.html")o[f]={path:f.slice(0,-5)};
fs.writeFileSync(".vercel/output/config.json",JSON.stringify({version:3,overrides:o,routes:[{src:"^/youtube-player$",status:308,headers:{Location:"/video-player"}},{src:"^/(.+)\\.html$",status:308,headers:{Location:"/$1"}},{src:"^/(.+)/$",status:308,headers:{Location:"/$1"}},{src:"/.*",headers:{"x-content-type-options":"nosniff","referrer-policy":"strict-origin-when-cross-origin"},continue:true},{handle:"filesystem"}]}));console.log(Object.keys(o).length+" pages")'
