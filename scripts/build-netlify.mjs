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

 // Generate a searchable PDF from the same CV HTML at every deployment.
const html = readFileSync(join(source,'cv.html'),'utf8');
const plain = s => s.replace(/<[^>]*>/g,'').replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').replace(/[–—]/g,'-').replace(/[‘’]/g,"'").replace(/[^\x20-\x7e]/g,' ').trim();
const pdfEscape = s => s.replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)');
const pages = [];
let ops=[], y=800;
function line(s,size=10,bold=false,gold=false,x=38){
  ops.push('BT /'+(bold?'F2':'F1')+' '+size+' Tf '+(gold?'0.53 0.37 0.19':'0.12 0.16 0.19')+' rg 1 0 0 1 '+x+' '+y+' Tm ('+pdfEscape(s)+') Tj ET');
  y-=size+1.5;
}
function wrap(s,size=10,bold=false,x=38){
  const max=Math.floor((557-x)/(size*0.54));let row='';
  for(const w of s.split(/\s+/)){if(row && (row+' '+w).length>max){line(row,size,bold,false,x);row=w;}else row+=(row?' ':'')+w;}
  if(row)line(row,size,bold,false,x);
}
function heading(s){y-=4;line(s.toUpperCase(),11,true,true);ops.push('0.82 0.78 0.70 RG 38 '+(y+2)+' m 557 '+(y+2)+' l S');y-=3;}
function page(){pages.push(ops.join('\n'));ops=[];y=800;}
// Embed the original high-resolution PNG in the generated CV PDF without resizing the source.
const portraitPng = readFileSync(join(source, 'images/Professional Chef Portrait.png'));
const pngSignature = '89504e470d0a1a0a';
if (portraitPng.subarray(0, 8).toString('hex') !== pngSignature) throw new Error('Invalid professional chef PNG portrait');
const portraitWidth = portraitPng.readUInt32BE(16);
const portraitHeight = portraitPng.readUInt32BE(20);
const bitDepth = portraitPng[24], colorType = portraitPng[25], compression = portraitPng[26], filter = portraitPng[27], interlace = portraitPng[28];
if (bitDepth !== 8 || colorType !== 2 || compression !== 0 || filter !== 0 || interlace !== 0) throw new Error('Portrait PNG must be non-interlaced 8-bit RGB');
const idatChunks = [];
for (let pos = 8; pos + 12 <= portraitPng.length;) {
  const len = portraitPng.readUInt32BE(pos);
  const type = portraitPng.toString('ascii', pos + 4, pos + 8);
  if (type === 'IDAT') idatChunks.push(portraitPng.subarray(pos + 8, pos + 8 + len));
  pos += len + 12;
  if (type === 'IEND') break;
}
if (!idatChunks.length) throw new Error('Portrait PNG has no IDAT data');
const portraitHex = Buffer.concat(idatChunks).toString('hex');
const portrait = true;
if(portrait){const scale=Math.min(76/portraitWidth,94/portraitHeight);const w=portraitWidth*scale,h=portraitHeight*scale;ops.push('q '+w+' 0 0 '+h+' '+(557-w)+' '+(810-h)+' cm /Portrait Do Q');}
line('ROMAN RAI',30,true);line('CHEF DE PARTIE',14,true,true);
line('JAPANESE & NIKKEI CUISINE | Culinary Operations | Section Leadership',8,true);line('Dubai, UAE | +971 56 849 3578 | theromanrai@gmail.com',9);
if(portrait)y=Math.min(y,710);
heading('Professional Profile');wrap(plain(html.match(/<p class="summary">([\s\S]*?)<\/p>/)[1]));
heading('Professional Experience');
for(const m of html.matchAll(/<article class="job">([\s\S]*?)<\/article>/g)){
 const body=m[1];
 wrap(plain(body.match(/<h3>(.*?)<\/h3>/)[1]),10,true);
 wrap(plain(body.match(/<p class="meta">(.*?)<\/p>/)[1]),9);
 for(const li of body.matchAll(/<li>(.*?)<\/li>/g))wrap('- '+plain(li[1]),9.5,false,44);
 y-=3;
}

heading('Core Culinary & Operational Skills');
for(const m of html.matchAll(/<div class="skill-group"><h3>(.*?)<\/h3><ul class="skill-grid">([\s\S]*?)<\/ul><\/div>/g)){
 line(plain(m[1]),9,true);const items=[...m[2].matchAll(/<li>(.*?)<\/li>/g)].map(a=>plain(a[1]));
 wrap(items.join(' | '),9.5,false,44);
 y-=2;
}
heading('Certifications');
wrap('Basic Food Safety Training | Occupational Health Certificate (OHC) | Allergen Awareness | First Aid',9);
heading('Education & Languages');
const edu=html.match(/<section class="education">[\s\S]*?<p>([\s\S]*?)<\/p>/);
if(edu)for(const s of edu[1].split(/<br\s*\/?\s*>/))wrap(plain(s),9);
if(y<32) throw new Error('CV exceeds single A4 page');
page();
const objects=['<< /Type /Catalog /Pages 2 0 R >>','', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>'];
const portraitId=objects.push('<< /Type /XObject /Subtype /Image /Width '+portraitWidth+' /Height '+portraitHeight+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter [/ASCIIHexDecode /FlateDecode] /DecodeParms [null << /Predictor 15 /Colors 3 /BitsPerComponent 8 /Columns '+portraitWidth+' >>] /Length '+(portraitHex.length+1)+' >>\nstream\n'+portraitHex+'>\nendstream');
const kids=[];
for(const stream of pages){const n=objects.length+1;kids.push(n+' 0 R');objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> '+(portraitId?'/XObject << /Portrait '+portraitId+' 0 R >>':'')+' >> /Contents '+(n+1)+' 0 R >>');objects.push('<< /Length '+Buffer.byteLength(stream)+' >>\nstream\n'+stream+'\nendstream');}
objects[1]='<< /Type /Pages /Count '+kids.length+' /Kids ['+kids.join(' ')+'] >>';
let pdf='%PDF-1.4\n', offsets=[0];objects.forEach((o,i)=>{offsets.push(Buffer.byteLength(pdf));pdf+=(i+1)+' 0 obj\n'+o+'\nendobj\n';});const start=Buffer.byteLength(pdf);pdf+='xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n';
writeFileSync(join(target,'Roman_Rai_CV.pdf'),pdf);
writeFileSync(join(target,'Roman_Rai_Chef_de_Partie_CV.pdf'),pdf);
