import fs from 'fs';
// ───────────────────────── BOSS / Abdul Rehman — premium site generator ─────────────────────────
const MAIL='bossmd9b@gmail.com', WHOP='https://whop.com/boss-lab/', TOOLS='https://abdul-rehman-tools.vercel.app',
      WA='https://wa.me/923076411099', PAIR='https://boss-md-pairing.onrender.com',
      GH='https://github.com/rehmanabdul78600786-ctrl', IG='https://www.instagram.com/crab.9310150', TT='https://www.tiktok.com/@contentcreatori2';
const SZ=JSON.parse(fs.readFileSync('stills.json','utf8'));
const PX=fs.readFileSync('pixel.html','utf8');

// page meta: slug, nav label, url, accent, <title>, description
const P=[
['home','Home','/','#2f6bff','Abdul Rehman — websites, WhatsApp bots & SEO','Abdul Rehman builds websites, WhatsApp bots, SEO and digital products from Gujrat, Pakistan, for clients worldwide.'],
['services','Services','/services','#5b8cff','Services — Abdul Rehman','Eight services in one place: websites, SEO, WhatsApp bots, AI assistants, templates, digital products, reels and product setup.'],
['websites','Websites','/websites','#2f6bff','Website design & development — Abdul Rehman','Business websites, landing pages, stores and portfolios built with React, Next.js, GSAP and Three.js.'],
['seo','SEO','/seo','#ff5a1f','SEO & outreach — Abdul Rehman','SEO audits, keyword research, local SEO and link outreach, with a free snippet checker to try.'],
['whatsapp-bot','WhatsApp bot','/whatsapp-bot','#12b76a','BOSS MD WhatsApp bot — Abdul Rehman','BOSS MD is a JavaScript WhatsApp bot with up to 142 plugins and 329 commands. Mini and Full.'],
['reply-assistant','Reply assistant','/reply-assistant','#ffb020','WhatsApp reply assistant — Abdul Rehman','An assistant that answers prices, takes orders and bookings on WhatsApp for local businesses.'],
['templates','Templates','/templates','#ff7a9c','Website templates — Abdul Rehman','Six website templates for salons, restaurants, clothing, clinics, gyms and property.'],
['products','Products','/products','#e0203a','Digital products — Abdul Rehman','BOSS MD WhatsApp bot from $19 and the SEO Outreach Templates Pack for $24, sold on Whop.'],
['local-business','Local business','/local-business','#ff9d1e','Local business setup — Abdul Rehman','Google, WhatsApp and reels for local shops at fixed prices.'],
['reels','Reels','/reels','#7c5cff','Short video editing — Abdul Rehman','Short reels for Instagram, TikTok and YouTube with a hook, cuts and captions. Five reels for Rs. 4,999.'],
['work','Work','/work','#16b1b1','Work & projects — Abdul Rehman','Websites, a WhatsApp bot and digital products built by Abdul Rehman, with links you can open.'],
['about','About','/about','#39b36a','About — Abdul Rehman','Abdul Rehman is a developer and SEO specialist at Barak Software in Gujrat, Pakistan.'],
['pricing','Pricing','/pricing','#e0459a','Pricing — Abdul Rehman','Fixed prices for bots, templates, setup and reels. Websites and SEO are quoted per project.'],
['contact','Contact','/contact','#2f6bff','Start a project — Abdul Rehman','Tell Abdul Rehman what you sell and get a plan and a price.'],
].map(([s,n,u,ac,t,d])=>({s,n,u,ac,t,d}));
const by=Object.fromEntries(P.map(p=>[p.s,p]));

// ───────────────────────── helpers (new premium markup) ─────────────────────────
const A=(s,label,cls='')=>`<a ${cls?`class="${cls}" `:''}data-s="${s}" href="{{${s}}}">${label}</a>`;
const ext=(href,label,cls='')=>`<a ${cls?`class="${cls}" `:''}href="${href}"${/^https?:/.test(href)?' target="_blank" rel="noopener"':''}>${label}</a>`;
const img=(n,cls='art')=>`<img class="${cls}" src="{{@}}s_${n}.webp" alt="" width="${SZ[n][0]}" height="${SZ[n][1]}" loading="lazy" decoding="async">`;
let _n=0; // section counter per page
const sec=(inner,cls='')=>`<section class="sec ${cls}"><div class="wrap">${inner}</div></section>`;
const kicker=(k)=>`<p class="kick rv">${k}</p>`;
const hd=(h,p='',k='')=>`${k?kicker(k):''}<h2 class="rv">${h}</h2>${p?`<p class="lead rv">${p}</p>`:''}`;
const grid=(items,cls='grid')=>`<div class="${cls}">${items.map((r,i)=>`<article class="card rv" style="--d:${i*60}ms"><h3>${r[0]}</h3><p>${r[1]}</p>${r[2]||''}</article>`).join('')}</div>`;
const steps=(L)=>`<ol class="steps">${L.map((r,i)=>`<li class="rv" style="--d:${i*70}ms"><span class="no">${String(i+1).padStart(2,'0')}</span><div><h3>${r[0]}</h3><p>${r[1]}</p></div></li>`).join('')}</ol>`;
const nums=(L)=>`<div class="nums">${L.map((r,i)=>`<div class="rv" style="--d:${i*70}ms"><div class="big">${r[0]}</div><p>${r[1]}</p></div>`).join('')}</div>`;
const faq=(L)=>`<div class="faq">${L.map(r=>`<details class="rv"><summary>${r[0]}</summary><p>${r[1]}</p></details>`).join('')}</div>`;
const table=(rows,head)=>`<div class="tbl rv"><table>${head?`<thead><tr>${head.map(h=>`<th>${h}</th>`).join('')}</tr></thead>`:''}<tbody>${rows.map(r=>`<tr>${r.map((c,i)=>i===0?`<th>${c}</th>`:`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const cta=(h,t,acts)=>sec(`<div class="cta rv"><div><h2>${h}</h2><p>${t}</p></div><div class="acts">${acts}</div></div>`,'ctaSec');
const shop=()=>`<div class="shop">${[
  [`${WHOP}boss-md-whatsapp-bot-mini/`,'boxm','BOSS MD Mini','27 plugins · 36 commands','$19','#e0203a'],
  [`${WHOP}boss-md-whatsapp-bot-full/`,'boxf','BOSS MD Full','142 plugins · 329 commands','$35','#12b76a'],
  [`${WHOP}seo-outreach-templates-pack/`,'boxs','SEO Outreach Pack','Templates, subject lines & a tracker','$24','#ff5a1f'],
].map((p,i)=>`<a class="prod rv" style="--d:${i*70}ms;--pc:${p[5]}" href="${p[0]}" target="_blank" rel="noopener">${img(p[1],'pbx')}<h3>${p[2]}</h3><span>${p[3]}</span><b class="price">${p[4]}</b></a>`).join('')}</div>`;
const hero=(p,{h1,sub,acts='',visual=''})=>`<section class="hero rv-hero"><div class="wrap hero-in">
<div class="hero-tx"><p class="kick">${p.n==='Home'?'Abdul Rehman · Gujrat, Pakistan':p.n}</p><h1>${h1}</h1><p class="sub">${sub}</p>${acts?`<div class="acts">${acts}</div>`:''}</div>
<div class="hero-vis">${visual}</div></div><div class="scrolldot" aria-hidden="true"><span></span></div></section>`;

// ───────────────────────── page content ─────────────────────────
const SV=[['Websites','Fast business sites, landing pages, stores and portfolios.','websites','laptop'],['SEO','Audits, keyword research, local SEO and real link outreach.','seo','lens'],['WhatsApp bots','BOSS MD and custom bots for groups, support and automation.','whatsapp-bot','robot'],['AI assistants','An assistant that answers customers on WhatsApp and hands you the lead.','reply-assistant','bell'],['Templates','Ready designs for salons, shops, clinics, gyms and property.','templates','sofa'],['Digital products','Bots and an SEO pack you can buy today on Whop.','products','boxes'],['Reels','Short videos with a hook, clean cuts and captions.','reels','camera'],['Product setup','Your own Whop store: cover, description, FAQs and affiliates.','contact','web']];
const DK=[['Google & WhatsApp setup','Business Profile, map location, hours, photos and WhatsApp Business.','Rs. 2,999'],['Five short reels','Cut from your own clips, with a hook and captions.','Rs. 4,999'],['A shop website','Your name, products or rate list, and a WhatsApp order button.','Quote'],['Local SEO','Steady work so your page shows when people nearby search.','Quote'],['Reply assistant','Answers customers by itself. Still being built.','Soon']];

const estimate=(items,note)=>`<div class="est rv" data-est>${items.map((it,i)=>`<label class="opt"><input type="checkbox" data-label="${it[0]}" data-price="${it[2]}"><span><b>${it[0]}</b><small>${it[1]}</small></span><em>${it[2]}</em></label>`).join('')}<div class="est-foot"><div class="est-list" aria-live="polite">Pick what you need.</div>${ext(WA,'Send this list on WhatsApp','btn w est-send')}</div>${note?`<p class="fine">${note}</p>`:''}</div>`;

const PAGES={
home:p=>hero(p,{h1:'Websites, bots and SEO that work for your business',sub:"I'm Abdul Rehman. I build and sell the tools a business needs online — from Gujrat, Pakistan, to anywhere.",acts:A('contact','Start a project','btn w')+A('products','Buy a product','btn o'),visual:`<canvas id="hero3d" aria-hidden="true"></canvas>`})
+sec(hd('Pick what you need','Eight services, one person to talk to. Each has its own page with details, prices and something to try.','What I do')+grid(SV.map(s=>[s[0],s[1],A(s[2],'Open '+s[0],'more')])))
+sec(hd('Buy it today','Digital products, delivered through BOSS Lab on Whop.','Shop')+shop(),'alt')
+sec(hd('Built and running','Figures taken from finished projects.','Proof')+nums([['45','routes in the agency website'],['329','commands in BOSS MD Full'],['17','pages in the FOOTSHOP store'],['40','subject lines in the outreach pack']]))
+sec(hd('How a project runs','','Process')+steps([['Discovery','You tell me what you sell, to whom, and what is not working.'],['Strategy','You get a page list, a plan and a price before work begins.'],['Design & build','You watch it come together on a private link and ask for changes.'],['Launch','It goes live, gets checked, and you learn how to run it.']]))
+cta('Tell me what you sell','A short message is enough to begin.',A('contact','Fill in a project pass','btn w')+ext(WA,'WhatsApp +92 307 6411099','btn o')),

services:p=>hero(p,{h1:'Eight services under one roof',sub:'Use one, or connect a few — a website, a bot that answers and outreach that brings work all pull together.',acts:A('contact','Get a quote','btn w')+A('pricing','See prices','btn o'),visual:img('robot','hero-art')})
+sec(hd('What each service covers','','Services')+grid([['Websites','Landing pages, business sites, portfolios, agency sites and stores. React, Next.js, GSAP and Three.js, on Vercel or Render.',A('websites','Website details','more')],['SEO','Audits, keyword & content research, on-page fixes, local SEO and outreach.',A('seo','SEO details','more')],['WhatsApp bots','BOSS MD packages, pairing sites, group tools and custom commands, in JavaScript with Baileys.',A('whatsapp-bot','Bot details','more')],['AI assistants','A reply assistant for shops, salons, cafes, clinics and restaurants.',A('reply-assistant','Reply assistant','more')],['Templates','Six designs you can recolour now and launch with your own words and photos.',A('templates','Browse templates','more')],['Digital products','Ready bots and an SEO outreach pack.',A('products','Open the shop','more')],['Reels','Hook editing, cuts, captions and promotion.',A('reels','Reel details','more')],['Product setup','Whop store and listing, cover, description, FAQs and affiliates.',A('contact','Ask for setup','more')]]))
+sec(hd('Which one first?','Three common situations and where I would start.','Start here')+grid([['Nobody finds you','Start with an SEO audit and your Google Business Profile, then outreach.'],['People visit but don’t message','Start with a new landing page and a clear WhatsApp button.'],['You can’t keep up with messages','Start with a WhatsApp bot, or join the list for the reply assistant.']]),'alt')
+sec(hd('Questions','','FAQ')+faq([['Can I order more than one service?','Yes. They are priced separately, so you can add them one at a time.'],['Do you work with clients outside Pakistan?','Yes. The work is in English and all calls and updates happen online.'],['How do I get a price?','Bots, templates, setup and reels have fixed prices. Websites and SEO are quoted after a short chat.']]))
+cta('Not sure where to start?','Tell me the problem — I’ll tell you the first step.',A('contact','Get a quote','btn w')),

websites:p=>hero(p,{h1:'A website people remember, and can actually use',sub:'Structure first, then design, motion, and your own words and photos on top. Phone-first, fast, and yours to keep.',acts:A('contact','Get a website quote','btn w')+A('templates','See templates','btn o'),visual:img('laptop','hero-art')})
+sec(hd('What I build','','Build')+grid([['Business websites','Services, prices, location and a WhatsApp button always in reach.'],['Landing pages','One offer, one action — for ads, launches and bookings.'],['Online stores','Product pages, cart and checkout flows, like the FOOTSHOP demo.'],['Portfolios & agencies','Case studies, project pages, blog and quote forms.'],['Cinematic 3D sites','Scroll stories and real-time 3D, like the one you are on now.']]))
+sec(hd('Every site includes','','Standard')+grid([['Phone first','Designed for a small screen, then expanded to a large one.'],['Search basics','Titles, descriptions, headings and fast loading from day one.'],['A way to reach you','WhatsApp, forms or booking, placed where people look.'],['Launch','Deployed on Vercel or Render, with the code on GitHub.']]),'alt')
+sec(hd('The tools behind it','','Stack')+nums([['3D','Three.js & GSAP motion'],['JS','React, Next.js, Node'],['API','REST APIs & integrations'],['GIT','GitHub, Vercel, Render']]))
+sec(hd('Questions','','FAQ')+faq([['How much does a website cost?','It depends on pages and motion, so it’s quoted per project. Send the pass on the contact page and you get a price before any work begins.'],['Can I start from a template?','Yes. The templates page has six designs you can recolour.'],['Can you improve my current site?','Yes. Send the link and say what is not working.'],['Who owns the site?','You do. The code can live in your own GitHub and Vercel.']]))
+cta('Send me your current site, or your idea','I’ll tell you what I would build first.',A('contact','Get a website quote','btn w')),

seo:p=>hero(p,{h1:'Get found by people already looking for you',sub:'Search work on your own pages, and outreach to the sites that should link to you. No fake promises — just steady, honest work.',acts:A('contact','Ask for an audit','btn w')+ext(`${WHOP}seo-outreach-templates-pack/`,'Outreach pack, $24','btn o'),visual:img('lens','hero-art')})
+sec(hd('Check how your page looks on Google','Type your title and description. This is a guide to length — Google can rewrite either one.','Try it')+`<div class="serp-tool rv"><div class="serp-in"><label class="fld">Page title <span data-count="st"></span><input id="st" value="Bridal makeup in Gujrat, Noor Salon" autocomplete="off" maxlength="80"></label><label class="fld">Description <span data-count="sd"></span><textarea id="sd" rows="3" maxlength="200">Bridal, party and everyday makeup in Gujrat. See prices, recent work and book your date on WhatsApp in a minute.</textarea></label></div><div class="serp" id="serp"></div></div>`)
+sec(hd('What the work covers','','Scope')+grid([['Site audit','Speed, indexing, titles, headings, broken pages and the fixes that matter first.'],['Keywords & content','What customers type, which page answers it, and what to write.'],['Local SEO','Google Business Profile, categories, photos and location pages.'],['Outreach','Guest posts, broken-link and digital PR emails with polite follow-ups.'],['Rank-up work','Ongoing improvements for pages that are close.']]),'alt')
+sec(hd('Do it yourself with the pack','For freelancers, small agencies and founders who want a repeatable process.','Product')+nums([['4','guest post pitches'],['3','broken-link templates'],['3','digital PR templates'],['40','subject lines']])+`<div class="acts rv" style="margin-top:36px">${ext(`${WHOP}seo-outreach-templates-pack/`,'Get the pack for $24','btn w')}</div>`)
+sec(hd('Questions','SEO projects so far: Jahizo, GigTaxGuide, GrazePet and LeadLyze, plus local businesses in Gujrat.','FAQ')+faq([['Do you guarantee first place?','No — and be careful with anyone who does. You get a clear plan, the work itself and an honest report.'],['Do you sell backlinks?','No. Outreach means asking real sites with something useful for their readers.'],['Can you set up my Google profile?','Yes. Google and WhatsApp setup for a local business in Pakistan is Rs. 2,999.']]))
+cta('Want to know where you stand?','Ask for an audit and I’ll show you the first fixes.',A('contact','Ask for an audit','btn w')),

'whatsapp-bot':p=>hero(p,{h1:'A WhatsApp bot that manages your group',sub:'BOSS MD — built in JavaScript on Baileys, with a pairing site and an English setup guide. Up to 142 plugins and 329 commands.',acts:ext(`${WHOP}boss-md-whatsapp-bot-full/`,'Get Full, $35','btn w')+ext(`${WHOP}boss-md-whatsapp-bot-mini/`,'Get Mini, $19','btn o'),visual:img('robot','hero-art')})
+sec(hd('What it does','','Features')+grid([['Group control','Welcome messages, tag everyone, mute, lock, and remove links from non-admins.'],['Keeps deleted messages','Anti-delete saves what someone tried to take back.'],['Stickers & media','Turn photos and clips into stickers, clean up images, change audio.'],['AI replies','Answers in chat, using your own API key.'],['Downloads & tools','Fetch media, check the weather, convert files and more.'],['Pairing site','Your own session, linked from a clean pairing page.']]))
+sec(hd('Mini or Full','Same bot, two sizes. Setup & API service is a $29 add-on.','Compare')+table([['Price','$19','$35'],['Plugins','27 core','142'],['Commands','36','329'],['Setup guide','English','English'],['Setup & API service','$29 extra','$29 extra']],['','Mini','Full'])+`<div class="acts rv" style="margin-top:30px">${ext(`${WHOP}boss-md-whatsapp-bot-mini/`,'Get Mini','btn o')}${ext(`${WHOP}boss-md-whatsapp-bot-full/`,'Get Full','btn w')}${ext(PAIR,'Open pairing site','btn o')}</div>`,'alt')
+sec(hd('Try the commands free','The same engine powers 24 free tools you can use right now — no install.','Live')+`<div class="acts rv">${ext(TOOLS,'Open all 24 free tools','btn w')}</div>`)
+sec(hd('Questions','','FAQ')+faq([['Do I need my own number?','Yes. You connect your own WhatsApp number and add your own API keys.'],['How do I receive it?','After you buy, the download is in the product area on Whop.'],['Can you set it up for me?','Yes. Setup and API service is a $29 add-on.'],['Is it an official WhatsApp product?','No. It’s built on Baileys, an unofficial library. Use a separate number and follow WhatsApp’s rules.']]))
+cta('Get your bot today','Pick Mini or Full and link it in minutes.',ext(`${WHOP}boss-md-whatsapp-bot-full/`,'Get BOSS MD','btn w')),

'reply-assistant':p=>hero(p,{h1:'A customer asks. The assistant answers.',sub:'It replies on WhatsApp for your business, day or night, and hands you the lead. Still being built — early users hear first.',acts:A('contact','Join the first users','btn w'),visual:img('bell','hero-art')})
+sec(hd('What it handles','','Features')+grid([['Prices & menu','Answers from your own catalog.'],['Orders','Takes the items, the total and the address.'],['Bookings','Offers free times and confirms a name.'],['Follow-ups','Checks back with people who went quiet.'],['Leads to you','Passes ready customers to the owner.'],['Your language','English, Urdu or Roman Urdu, matching the customer.']]))
+sec(hd('Where it stands','It’s still in progress, so here’s the honest status.','Status')+steps([['Direction','Done. What it does and who it’s for are set.'],['First phase','Ready. The core conversation works.'],['Price','Still to come. Early users hear first.'],['Who it’s for','Salons, cafes, restaurants, clinics and shops.']]),'alt')
+cta('Be one of the first shops to use it','Send your business name and what customers ask most.',A('contact','Join the first users','btn w')),

templates:p=>hero(p,{h1:'Six designs, ready for your name',sub:'Salon, restaurant, clothing, clinic, gym and property — in your own colour, with your words and photos.',acts:A('contact','Use a template','btn w')+A('websites','See custom sites','btn o'),visual:img('sofa','hero-art')})
+sec(hd('Which one fits you','','Designs')+grid([['Salon','Large type, a portrait and one booking button.'],['Restaurant','The dish first, then the menu and a WhatsApp order.'],['Clothing','One piece at a time, with the price in plain sight.'],['Clinic','Free times on the first screen.'],['Gym','Loud, short and easy to join.'],['Property','Calm pages with a visit button.']]))
+sec(hd('From template to live site','','Process')+steps([['Choose','Pick a design and a colour.'],['Send','Your logo, words, photos and prices.'],['Adjust','I fit the design to your content.'],['Launch','It goes live on your own link.']]),'alt')
+cta('Need something nobody else has?','A custom site starts from your business instead of a layout.',A('websites','See custom websites','btn w')),

products:p=>hero(p,{h1:'Buy a product today',sub:'Ready-made tools delivered through BOSS Lab on Whop — a one-time purchase, no subscription.',acts:ext(WHOP,'Open the Whop store','btn w'),visual:img('boxes','hero-art')})
+sec(hd('Three products on the shelf','Sold and delivered through BOSS Lab on Whop.','Shop')+shop())
+sec(hd('Compare them','','Compare')+table([['Price','$24','$19','$35'],['For','SEO freelancers & agencies','A first bot','Busy groups'],['Inside','10 templates, 40 subject lines, tracker','27 plugins, 36 commands','142 plugins, 329 commands'],['You need','An email account','A WhatsApp number','A number + API keys']],['','Outreach pack','Mini','Full']),'alt')
+sec(hd('Sell with me','The SEO Outreach Templates Pack has an affiliate program.','Affiliate')+nums([['30%','affiliate commission'],['$24','price of the pack'],['$29','bot setup & API service'],['1','payment, no subscription']]))
+sec(hd('Questions','','FAQ')+faq([['Is it a subscription?','No. Each product is a one-time purchase.'],['Where is my download?','In the product area on Whop, right after you buy.'],['Is setup included with the bot?','No. It’s a separate $29 service.'],['Does the outreach pack guarantee links?','No. It gives you a process that respects the reader. Results depend on your site and pitch.']]))
+cta('Want your own product on Whop?','Store, cover, English description, FAQs and affiliate setup.',A('contact','Ask about product setup','btn w')),

'local-business':p=>hero(p,{h1:'Bring your shop online',sub:'Be on the map, take orders on WhatsApp, and let reels introduce you. Take only what you need — fixed prices.',acts:ext(WA,'Talk on WhatsApp','btn w'),visual:img('shop','hero-art')})
+sec(hd('Build your plan','Tap what you need and send me the list.','Plan')+estimate(DK.map(d=>[d[0],d[1],d[2]]),'Fixed-price items are added to your WhatsApp message. Quotes are discussed after a short chat.'))
+sec(hd('How it works','','Process')+steps([['Message','Send the shop name, area and what you sell.'],['Photos','Send pictures of the shop and the products.'],['Setup','I prepare everything and show it to you.'],['Open','It all runs in your own accounts.']]),'alt')
+sec(hd('Questions shop owners ask','','FAQ')+faq([['I’m not good with computers. Is that a problem?','No. If you can use WhatsApp, that’s enough. I do the setup and show you how to run it.'],['Is first place on Google certain?','No, and nobody can promise that. A complete profile, good photos and real reviews are what help.'],['Whose name are the accounts in?','Yours. Google and WhatsApp use your own number and email.'],['Can I take only one thing?','Yes. Order only the Google setup, or only the reels.']]))
+cta('Send your shop name and we begin','English or Urdu — both are fine.',ext(WA,'Send it on WhatsApp','btn w')),

reels:p=>hero(p,{h1:'Short reels that make people stop',sub:'You send the footage. You get back vertical videos ready to post — hook, cuts and captions. Five reels for Rs. 4,999.',acts:A('contact','Order reels','btn w')+ext(IG,'See Instagram','btn o'),visual:img('camera','hero-art')})
+sec(hd('What goes into each reel','','Craft')+grid([['A hook','The first two seconds give people a reason to stay.'],['Cuts','Dead air goes. The pace follows the voice or the beat.'],['Captions','Clear words on screen for people watching on mute.'],['The right shape','Vertical, with space left for app buttons.']]))
+sec(hd('Good for','','For')+grid([['Restaurants','Food being made, plated and served.'],['Salons','Before and after, with the client’s permission.'],['Shops','New arrivals and packing orders.'],['Creators','Long videos turned into short clips.']]),'alt')
+sec(hd('How it works','','Process')+steps([['Send','Your clips and the main message.'],['Edit','Hook, cuts, captions and music you have the right to use.'],['Check','You ask for changes.'],['Post','Files ready for Instagram, TikTok and YouTube.']]))
+cta('Send one clip and I’ll tell you what I’d cut','It’s the easiest way to see if we fit.',ext(WA,'Send it on WhatsApp','btn w')+ext(IG,'See Instagram','btn o')),

work:p=>hero(p,{h1:'The work, with links you can open',sub:'Websites, a WhatsApp bot and digital products — the real thing where it’s public.',acts:A('contact','Start yours','btn w'),visual:img('web','hero-art')})
+sec(hd('Projects','Links open the real thing where it’s public.','Projects')+`<ul class="jobs">{{JOBS}}</ul>`)
+sec(hd('SEO projects','Search and outreach work with Barak Software.','SEO')+grid([['Jahizo','Rank-up work.'],['GigTaxGuide','SEO project.'],['GrazePet','SEO project.'],['LeadLyze','SEO project.'],['Businesses in Gujrat','Websites, SEO, Google and WhatsApp setup.']]),'alt')
+sec(`<div class="note rv"><h2>Client reviews</h2><p>Reviews are added after a project is finished, with the client’s permission. Until then, the projects and demos on this site are open for you to try.</p></div>`)
+cta('Want to be the next project?','Tell me what you’re building.',A('contact','Start a project','btn w')),

about:p=>hero(p,{h1:'Abdul Rehman — developer and SEO specialist',sub:'Built in Gujrat, used anywhere. I work with Barak Software on websites, bots and search — and sell a few products of my own, so I use what I build.',acts:A('work','See the work','btn w')+A('contact','Work with me','btn o'),visual:img('laptop','hero-art')})
+sec(hd('What I do','','Skills')+grid([['Code','JavaScript, Python, Node, Express, React, Next.js, HTML and CSS.'],['Motion & 3D','GSAP, Three.js and responsive, phone-first design.'],['Bots & APIs','Baileys, pairing sites, REST APIs and AI assistants.'],['Search','Audits, keyword research, local SEO and outreach.'],['Products & video','Whop listings, covers, descriptions and short reels.']]))
+sec(hd('The names behind the work','','Names')+grid([['Abdul Rehman','That’s me. I own this site and do the work.'],['Barak Software','The company I work with in Gujrat, Pakistan.'],['BOSS Lab','My Whop store, where the digital products live.'],['BOSS MD','My WhatsApp bot, in Mini and Full.']]),'alt')
+sec(hd('How I like to work','','Principles')+steps([['Plain words','You’ll always know what I’m doing and why.'],['Real numbers','No invented reviews, clients or results.'],['Price first','You agree a price before I begin.'],['Yours to keep','Code and accounts can be in your name.']]))
+cta('Say hello','English or Urdu, whichever is easier.',ext(WA,'WhatsApp me','btn w')+ext(GH,'GitHub','btn o')),

pricing:p=>hero(p,{h1:'Clear prices, quotes where it matters',sub:'Bots, packs, setup and reels have one fixed price. Websites and SEO depend on the job.',acts:A('contact','Send your list','btn w'),visual:img('printer','hero-art')})
+sec(hd('All prices','','Prices')+table([['BOSS MD Mini','One-time','$19'],['BOSS MD Full','One-time','$35'],['Bot setup & API service','Add-on','$29'],['SEO Outreach Templates Pack','One-time','$24'],['Google & WhatsApp setup','Local, Pakistan','Rs. 2,999'],['Five short reels','Your footage','Rs. 4,999'],['Website','Per project','Quote'],['SEO work','Per project','Quote'],['Reply assistant','In progress','Soon']]))
+sec(hd('Build your list','Tap what you need and send it to me.','Estimate')+estimate([['BOSS MD Mini','One-time','$19'],['BOSS MD Full','One-time','$35'],['Bot setup & API service','Add-on','$29'],['SEO Outreach Pack','One-time','$24'],['Google & WhatsApp setup','Local','Rs. 2,999'],['Five short reels','Your footage','Rs. 4,999']],'Your picks are added to a WhatsApp message. I confirm the total back to you.'),'alt')
+sec(hd('What changes a quote','','Quotes')+grid([['Pages','A one-page site and a fourteen-page site are different jobs.'],['Motion & 3D','Custom scenes take longer than simple transitions.'],['Content','Ready words and photos save time. I can help if you have none.'],['Connections','Payments, bookings and other systems add work.']]))
+cta('Ready when you are','Send your list or your idea and get a price.',A('contact','Send your list','btn w')),

contact:p=>hero(p,{h1:'Start a project',sub:'Tell me what you sell. I’ll reply with a plan and a price — in English or Urdu.',acts:ext(WA,'WhatsApp +92 307 6411099','btn w')+ext('mailto:'+MAIL,MAIL,'btn o'),visual:img('web','hero-art')})
+sec(hd('Build your message','Fill this in and it opens WhatsApp with your message ready.','Project pass')+`<div class="pass rv" data-pass><div class="pass-in"><label class="fld">Your name<input id="c-name" autocomplete="name" maxlength="40"></label><label class="fld">What do you need?<select id="c-need"><option>A website</option><option>SEO & outreach</option><option>A WhatsApp bot</option><option>Reply assistant</option><option>A template site</option><option>Local business setup</option><option>Short reels</option><option>A digital product on Whop</option><option>Something else</option></select></label><label class="fld">When?<select id="c-when"><option>As soon as possible</option><option>This month</option><option>Just planning for now</option></select></label><label class="fld">Anything else<textarea id="c-note" rows="3" maxlength="300"></textarea></label></div><div class="pass-out"><div class="msg" id="c-msg" aria-live="polite"></div><div class="acts">${ext(WA,'Send on WhatsApp','btn w pass-send')}</div><p class="fine">Or message +92 307 6411099 · <a href="mailto:${MAIL}">${MAIL}</a></p></div></div>`)
+sec(hd('What happens next','','Process')+steps([['You send it','WhatsApp opens with your message ready. Edit it first if you like.'],['I ask a few things','What you sell, who buys it, and what you already have.'],['You get a price','With a page list or a plan.'],['We begin','Once you say yes.']]),'alt')
+sec(hd('Other places to find me','','Links')+grid([['Whop','Digital products and downloads.',ext(WHOP,'Open BOSS Lab','more')],['GitHub','Code and public projects.',ext(GH,'Open GitHub','more')],['Instagram','Short videos and clips.',ext(IG,'Open Instagram','more')],['TikTok','More short videos.',ext(TT,'Open TikTok','more')]])),
};

// WORK list from data.js
const w={};new Function('window',fs.readFileSync('data.js','utf8'))(w);
const jobs=(w.WORK||[]).map(j=>`<li class="rv"><div class="big">${j.big}</div><div class="j-mid"><h3>${j.name}</h3><p class="j-kind">${j.kind}</p><p>${j.t}</p></div><div class="j-end">${j.u?ext(j.u,j.a||'Open','more'):'<span class="soon">'+(j.l||'')+'</span>'}</div></li>`).join('');

// ───────────────────────── shell ─────────────────────────
const link=(html,mode)=>html.replace(/\{\{@\}\}/g,mode==='web'?'/':'').replace(/\{\{([a-z-]+)\}\}/g,(m,s)=>mode==='spa'?'#'+s:mode==='file'?(s==='home'?'index':s)+'.html':by[s].u);
const navLinks=['services','work','products','pricing'];
const head=(p,mode,x)=>`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>${p.t}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="${p.d}">
<meta property="og:title" content="${p.t}"><meta property="og:description" content="${p.d}"><meta property="og:type" content="website">${mode==='web'?`<link rel="canonical" href="https://boss-abdul-rehman.vercel.app${p.u}"><meta property="og:url" content="https://boss-abdul-rehman.vercel.app${p.u}"><meta property="og:image" content="https://boss-abdul-rehman.vercel.app/share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@type':'ProfessionalService',name:'Abdul Rehman',url:'https://boss-abdul-rehman.vercel.app/',image:'https://boss-abdul-rehman.vercel.app/share.jpg',description:P[0].d,telephone:'+92 307 6411099',email:MAIL,address:{'@type':'PostalAddress',addressLocality:'Gujrat',addressCountry:'PK'},areaServed:'Worldwide',sameAs:[WHOP,GH,IG]})}</script>`:''}
<meta name="theme-color" content="#0a0c10">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%232f6bff'/%3E%3Ctext x='16' y='22' font-size='16' font-family='Arial' font-weight='bold' text-anchor='middle' fill='white'%3EA%3C/text%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700;800;900&family=Onest:wght@300;400;500;600&display=swap">
<link rel="stylesheet" href="${x}site.css">${mode==='web'?PX:''}</head>
<body data-mode="${mode==='spa'?'spa':'mpa'}">`;
const nav=`<div id="bar" aria-hidden="true"></div><header id="top"><a class="logo" data-s="home" href="{{home}}">Abdul&nbsp;Rehman</a><nav class="navlinks">${navLinks.map(s=>A(s,by[s].n,'nl')).join('')}${ext(TOOLS,'Free tools','nl')}</nav>${A('contact','Contact','btn w sm')}<button id="mb" type="button" aria-label="Menu"><i></i><i></i><i></i></button></header>
<dialog id="menu" aria-label="All pages"><button type="button" class="mx" aria-label="Close">×</button><ol>${P.map(p=>`<li><a data-s="${p.s}" href="{{${p.s}}}" style="--ac:${p.ac}">${p.n}</a></li>`).join('')}<li><a href="${TOOLS}" style="--ac:#ff4b12">Free tools</a></li></ol></dialog>`;
const foot=(x)=>`<footer><div class="wrap"><div class="f-top"><b class="f-brand">Abdul Rehman</b><nav>${['services','websites','seo','whatsapp-bot','templates','products','pricing','contact'].map(s=>A(s,by[s].n)).join('')}${ext(TOOLS,'Free tools')}${ext(WHOP,'Whop')}${ext(GH,'GitHub')}${ext('mailto:'+MAIL,MAIL)}</nav></div><p class="f-copy">© 2026 Abdul Rehman · Barak Software · Gujrat, Pakistan · <a href="${x}licenses.txt">Credits</a></p></div></footer>`;
const scripts=(x)=>`<script src="https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js" defer></script><script src="${x}app.js" defer></script>`;
const main=(p,hid)=>{_n=0;return `<main data-page="${p.s}" style="--ac:${p.ac}"${hid?' hidden':''}>${PAGES[p.s](p).replace('{{JOBS}}',jobs)}</main>`};
const out=(d,f,s)=>{fs.mkdirSync(d,{recursive:true});fs.writeFileSync(d+'/'+f,s)};

for(const [d,mode,x] of [['dist/web','web','/'],['dist/file','file','']]){
  for(const p of P) out(d,(p.s==='home'?'index':p.s)+'.html',link(head(p,mode,x)+nav+main(p)+foot(x)+scripts(x),mode));
}
out('dist/spa','index.html',link(head({...P[0],t:'Abdul Rehman — 14 pages'},'spa','')+nav+P.map((p,i)=>main(p,i>0)).join('\n')+foot('')+scripts(''),'spa'));
for(const d of['web','file','spa']){
  for(const f of['site.css','app.js']) fs.copyFileSync(f,`dist/${d}/${f}`);
  fs.copyFileSync('licenses.txt',`dist/${d}/licenses.txt`);
  for(const f of fs.readdirSync('.').filter(f=>/^s_\w+\.webp$/.test(f))) fs.copyFileSync(f,`dist/${d}/${f}`);
  if(d==='web') fs.copyFileSync('share.jpg','dist/web/share.jpg');
}
fs.writeFileSync('dist/web/vercel.json',JSON.stringify({cleanUrls:true,trailingSlash:false},null,1));
console.log(P.length,'pages built');
