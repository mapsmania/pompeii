// Side panel with information about the tapped building.
// Name, uses and photo links come from the GeoJSON properties; the description comes live from Wikidata/Wikipedia.
// A building is looked up by WIKIDATA_ID (preferred) or WIKIPEDIA_TITLE; results are cached for the session.
const WD='https://www.wikidata.org/w/api.php',cache=new Map();
let el,token=0;
const h=(tag,attrs={},...kids)=>{const e=document.createElement(tag);for(const [k,v] of Object.entries(attrs))k==='text'?e.textContent=v:e.setAttribute(k,v);for(const c of kids.flat())if(c)e.append(c);return e};
const link=(href,text)=>/^https?:\/\//.test(href)?h('a',{href,target:'_blank',rel:'noopener',text}):null;
const j=async u=>{const r=await fetch(u);if(!r.ok)throw Error(r.status);return r.json()};
async function summary(lang,full){const [title,section]=full.split('#'),s=await j(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g,'_'))}`);
 return{lang,title:s.title,extract:s.extract,desc:s.description,thumb:s.thumbnail&&s.thumbnail.source,page:s.content_urls&&s.content_urls.desktop.page+(section?'#'+section:'')}}
export async function lookup(p){const key=p.WIKIDATA_ID||p.WIKIPEDIA_TITLE;if(!key)return null;if(cache.has(key))return cache.get(key);
 const out={};
 if(p.WIKIDATA_ID){const r=await j(`${WD}?action=wbgetentities&ids=${p.WIKIDATA_ID}&props=labels|descriptions|sitelinks|claims&languages=en|it&sitefilter=enwiki|itwiki&format=json&origin=*`),e=r.entities&&r.entities[p.WIKIDATA_ID];
  if(e){out.label=(e.labels.en||e.labels.it||{}).value;out.desc=(e.descriptions.en||{}).value;
   const img=e.claims&&e.claims.P18&&e.claims.P18[0].mainsnak.datavalue;if(img)out.file=img.value;
   const sl=e.sitelinks||{};if(sl.enwiki)out.wp=['en',sl.enwiki.title];else if(sl.itwiki)out.wp=['it',sl.itwiki.title]}}
 if(p.WIKIPEDIA_TITLE)out.wp=['en',p.WIKIPEDIA_TITLE]; // an explicit article wins over the Wikidata sitelink
 if(out.wp)try{out.article=await summary(...out.wp)}catch{}
 cache.set(key,out);return out}
export function initCard(){el=h('aside',{id:'card',role:'complementary','aria-label':'Building information'});document.body.append(el);
 addEventListener('keydown',e=>{if(e.key==='Escape')closeCard()})}
export function closeCard(){token++;el.classList.remove('open')}
function render({props:p,area,doors},info,state){
 const close=h('button',{class:'x','aria-label':'Close panel',text:'×'});close.onclick=closeCard;
 const title=(info&&((info.article&&info.article.title)||info.label))||p.ENRICHED_NAME||p.GIS_ID||'Building';
 const img=(info&&info.article&&info.article.thumb)||(info&&info.file&&`https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(info.file)}?width=480`)||p.THUMBNAIL_URL;
 const a=info&&info.article,body=[];
 if(a&&a.extract)body.push(h('p',{text:a.extract}));
 else if(info&&info.desc)body.push(h('p',{text:info.desc[0].toUpperCase()+info.desc.slice(1)+'.'}));
 if(state==='loading')body.push(h('p',{class:'muted',text:'Loading from Wikipedia…'}));
 else if(state==='error')body.push(h('p',{class:'muted',text:'Couldn’t reach Wikipedia from here, so only the map data is shown.'}));
 else if(!a)body.push(h('p',{class:'muted',text:p.WIKIDATA_ID||p.WIKIPEDIA_TITLE?'No Wikipedia article for this building yet.':'No Wikipedia or Wikidata entry is linked to this building.'}));
 const facts=[p.FUNCTION_ESCHEBACH&&`Use: ${p.FUNCTION_ESCHEBACH}`,doors.length&&`Doors: ${doors.join(', ')}`,area&&`Footprint: about ${Math.round(area)} m²`].filter(Boolean);
 const links=[a&&link(a.page,`Wikipedia (${a.lang})`),p.WIKIDATA_ID&&link(`https://www.wikidata.org/wiki/${p.WIKIDATA_ID}`,'Wikidata'),
  ...['IMG_Link1','IMG_Link2','IMG_Link3'].map((k,i)=>p[k]&&link(p[k],`Photos ${i+1}`))].filter(Boolean);
 el.replaceChildren(...[close,h('h2',{text:title}),h('p',{class:'sub',text:[p.GIS_ID,p.ENRICHED_NAME&&p.ENRICHED_NAME!==title?p.ENRICHED_NAME:''].filter(Boolean).join(' · ')}),
  img&&/^https:/.test(img)?h('img',{src:img,alt:title,referrerpolicy:'no-referrer'}):null,...body,
  h('ul',{},facts.map(f=>h('li',{text:f}))),links.length?h('p',{class:'links'},links.flatMap((l,i)=>i?[' · ',l]:[l])):null,
  h('p',{class:'attr',text:a?'Text from Wikipedia (CC BY-SA 4.0). Data from Wikidata (CC0). Images from Wikimedia Commons; see each file page for its licence.':'Map data: Pompeii building footprints. Descriptions from Wikipedia and Wikidata where available.'})].filter(Boolean));
 el.classList.add('open')}
export async function showCard(b){const my=++token;render(b,null,b.props.WIKIDATA_ID||b.props.WIKIPEDIA_TITLE?'loading':'none');
 try{const info=await lookup(b.props);if(my===token)render(b,info,'done')}catch(e){console.warn('[pompeii] Wikipedia lookup failed for',b.props.WIKIDATA_ID||b.props.WIKIPEDIA_TITLE,e);if(my===token)render(b,null,'error')}}
