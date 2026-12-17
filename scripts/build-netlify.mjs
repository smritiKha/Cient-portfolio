import { cpSync, mkdirSync, copyFileSync, writeFileSync, readFileSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';

// Deploy the original Spring Boot static frontend, including its unchanged 3D design.
const source = 'src/main/resources/static';
const target = 'netlify-dist';
rmSync(target, { recursive: true, force: true });
cpSync(source, target, { recursive: true });

// Keep the existing Three.js URL intact: the original HTML references this WebJar path.
const threeSource = 'node_modules/three/build/three.min.js';
if (!existsSync(threeSource)) throw new Error('Three.js missing. Run npm install first.');
const threeTarget = join(target, 'webjars/three/0.127.0/build');
mkdirSync(threeTarget, { recursive: true });
copyFileSync(threeSource, join(threeTarget, 'three.min.js'));

// The Netlify static host has no Spring Boot /api/portfolio endpoint.
// Supply the public starter content for the frontend's existing JSON fallback.
const profile = {
  name: 'Roman Rai',
  role: 'Chef de Partie',
  headline: 'COOKING WITH PURPOSE',
  about: 'I bring precision, creativity and discipline to every service. As a Chef de Partie with experience since 2021, I specialise in Japanese and Nikkei cuisine, sushi and American breakfast, combining refined presentation with confident kitchen leadership.',
  email: 'theromanrai@gmail.com',
  phone: '0568493578',
  location: 'Burjuman, Dubai, UAE',
  availability: 'Open to meaningful opportunities for culinary growth and collaboration.',
  referenceNote: 'Professional references available upon request.',
  portrait: '/images/me.png',
  resumeUrl: '',
  skills: ["Japanese & Nikkei Cuisine", "Sushi Preparation", "American Breakfast", "Fine-Dining Presentation", "Mise en Place", "Food Preparation", "Section Management", "High-Volume Service", "Stock Rotation", "Inventory Coordination", "Portion Control", "Food Waste Management", "Food Safety & Hygiene", "Team Coordination", "Station Supervision", "Menu Development Support", "Service Planning", "Kitchen Communication"],
  education: ['Intermediate School | Buddha Smriti Education Foundation | 2018 | 3.65 CGPA', 'High School Diploma | Devi Secondary School | 2018–2020 | 3.21 CGPA'],
  languages: ['English', 'Hindi']
};
const dishes = [
  ['Sushi Boat','Japanese','sushi_boat.png'],
  ['Volcano Sushi','Japanese inspired','volcano-sushi.png'],
  ['Tempura Sushi Rolls','Japanese inspired','salmon-tempura.png'],
  ['Salmon Sashimi','Japanese','sashimi.png'],
  ['Tuna Tataki','Japanese inspired','tuna-tataki.png'],
  ['Tuna Poke Bowl Set','Japanese inspired','pork-bowl.png'],
  ['A La Carte Brownie','Dessert','ala-carte-brownie.png'],
  ['Muffins and Brownies','Bakery','muffins and brownies.png'],
  ['Egg and Cheese with Sourdough','Breakfast','egg and chesse with sour dough.png'],
  ['Buttermilk Pancakes','Breakfast','buttermilk pancake.png'],
  ['Chicken Katsu with Rice','Japanese inspired','chicken katsu curry.png'],
  ['New York French Toast','Breakfast','NYC-french-toast.png']
].map(([title,cuisine,image],i) => ({
  id: 'static-' + (i + 1), title, cuisine, image: '/images/' + image,
  description: title, imageFit: 'cover'
}));
const experience = [
  {id:'mamagato-2021',venue:'Mamagato',role:'Demi Chef de Partie',location:'Siliguri, India',dates:'2021–2022',details:'Kept essential ingredients ready for daily service, followed direction from the Executive and Sous Chefs, and monitored supply levels.'},
  {id:'labarra-2023',venue:'LaBarra Nikkei Modern Japanese Restaurant',role:'Sushi Chef / Team Leader',location:'UAE',dates:'2023–2025',details:'Prepared sushi and other menu items to restaurant standards. Managed the assigned station, maintained presentation and consistency, and coordinated with the team during service.'},
  {id:'taisuke-2025',venue:'Taisuke Restaurant',role:'Chef de Partie / Team Leader',location:'UAE',dates:'Jun 2025–Feb 2026',details:'Maintained food quality, hygiene, and consistency during service. Supported menu development, portion control, waste reduction, and service for staff and guests.'},
  {id:'hudson-2026',venue:'Hudson & Rye',role:'Chef de Partie',location:'UAE',dates:'Jun 2026–Present',details:'Lead and motivate the section team during high-volume service. Maintain consistency in preparation, presentation, and timing; oversee mise en place, stock rotation, ordering, and waste reduction.'}
];
mkdirSync(join(target,'data'), { recursive:true });
writeFileSync(join(target,'data/portfolio.json'), JSON.stringify({
  schemaVersion:1, profile, dishes, experience,
  signatureDishId:dishes[0].id, compositionDishId:dishes[1].id,
  dishesManaged:true, staticDishesSeeded:true, experienceManaged:true
}, null, 2));

// A static host cannot support the Java-backed admin interface.
rmSync(join(target,'admin'), { recursive: true, force: true });
console.log('Netlify static build ready at ' + target);


 // Render the actual CV HTML using Chromium, not a separate text layout.
const { chromium } = await import('playwright');
const { createServer } = await import('node:http');
const { resolve, extname } = await import('node:path');
const root = resolve(target);
const mime = {'.html':'text/html; charset=utf-8','.png':'image/png','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2'};
const server = createServer((req,res)=>{
  try {
    const file=resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));
    if(!file.startsWith(root+'/')) {res.writeHead(403);res.end();return;}
    res.setHeader('Content-Type',mime[extname(file)]||'application/octet-stream');
    res.end(readFileSync(file));
  } catch {res.writeHead(404);res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try {
 browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const page=await browser.newPage({viewport:{width:794,height:1123}});
 await page.goto('http://127.0.0.1:'+server.address().port+'/cv.html',{waitUntil:'networkidle'});
 await page.emulateMedia({media:'print'});
 await page.evaluate(async()=>{await document.fonts.ready;await Promise.all([...document.images].map(i=>i.decode()));});
 await page.addStyleTag({content:`
 @page {size:A4;margin:11mm 13mm}
 @media print {
 body {font-family:'DM Sans',Arial,sans-serif;font-size:10.5pt;line-height:1.4}
 .sheet {width:100%;padding:0;margin:0;box-shadow:none}
 header {padding-bottom:7px}
 h1 {font-size:27pt;line-height:1.1}
 .role {font-size:11pt}
 .special,.contact {font-size:8.5pt;line-height:1.35}
 .cv-portrait {width:28mm;height:36mm;object-fit:cover}
 section {margin-top:14px}
 h2 {font-size:9.5pt;margin:0 0 5px;padding-bottom:3px}
 h3 {font-size:11pt}
 .meta {font-size:8.5pt;margin:1px 0 3px}
 .job {padding-bottom:9px;margin-bottom:9px;break-inside:auto} 
 ul {margin:2px 0 0}
 li {line-height:1.45;margin-bottom:3px}
 .skill-group {padding:2px 0}
 .skill-group h3 {font-size:9pt}
 .skill-grid {display:block;margin:2px 0}
 .skill-grid li {display:inline}
 .summary,.skills,.education p {line-height:1.5}
 h2,h3,.meta {break-after:avoid} li {break-inside:avoid} .job {break-inside:auto} .sheet {border-top:3px solid #b49a70}
 }`});
 const height=await page.locator('.sheet').evaluate(el=>el.getBoundingClientRect().height);
 const available=(297-22)*96/25.4;
 const scale=1;
 
 const pdf=await page.pdf({format:'A4',preferCSSPageSize:true,printBackground:true,scale,displayHeaderFooter:false});
 const count=(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)||[]).length;
 if(count>2 || count<1) throw new Error('Expected two CV pages, got '+count);
 writeFileSync(join(target,'Roman_Rai_CV.pdf'),pdf);
 writeFileSync(join(target,'Roman_Rai_Chef_de_Partie_CV.pdf'),pdf);
} finally {if(browser) await browser.close();await new Promise(r=>server.close(r));}
