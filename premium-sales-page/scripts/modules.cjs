'use strict';
const {sectionClasses,processArt}=require('./campaign.cjs');
const {icon,decoration}=require('./micro.cjs');
const {effectClasses}=require('./effects.cjs');
const {signatureTitle,signatureLayout}=require('./signature-layout.cjs');
const {picture:visualPicture}=require('./visuals.cjs');
const {systemMap,spread,bundleGallery,journey,stairs,offerBundle}=require('./showcase.cjs');

const variants = {
  hero: ['split', 'poster', 'campaign', 'kinetic', 'campaign-large'],
  problem: ['statement', 'ledger', 'message-poster'],
  mockup: ['perspective', 'flatlay', 'bundle-stage', 'open-spread'],
  gallery: ['feature', 'stack', 'device', 'inside-pages'],
  comparison: ['duo', 'sequence', 'matrix'],
  process: ['diagram', 'timeline', 'funnel', 'cycle', 'roadmap', 'architecture', 'network-map', 'email-journey', 'value-stairs'],
  metrics: ['grid', 'single', 'billboard'],
  curriculum: ['numbered', 'syllabus'],
  expert: ['profile', 'bio', 'maker-story'],
  trust: ['quotes', 'sources'],
  bundle: ['inventory', 'checklist', 'value-stack', 'reward-table', 'asset-gallery'],
  offer: ['offer-left', 'offer-centered', 'earlybird', 'offer-bundle'],
};

const tones = ['paper', 'ivory', 'ink', 'brown'];
const escape = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));
const format = (tag, text, css = '') => text ? '<' + tag + (css ? ' class="' + css + '"' : '') + '>' + escape(text) + '</' + tag + '>' : '';
const lede = (s) => format('p', s.body, 'lede');
const position = (i) => String(i + 1).padStart(2, '0');

function image(asset, className='') {
  return '<figure class="' + className + '">' + picture(asset) +
    format('figcaption', asset.caption, 'caption') + '</figure>';
}

function book(s, getAsset) {
  const cover = s.cover ? getAsset(s.cover) : null;
  const art = cover ? picture(cover) :
    '<div class="cover-type">' + format('span', '표지 구성안') + format('strong', s.coverText || s.title) + '</div>';
  return '<figure class="book-stage"><div class="book">' + art + '</div>' +
    format('figcaption', s.caption, 'caption') + '</figure>';
}

function rows(items, numbered=false, component) {
  const marked=['checklist','benefits','wide-benefits'].includes(component);
  const points=component==='point-badges';
  numbered=(numbered && !marked)||component==='numbering'||points;
  return '<div class="rows' + (numbered ? ' numbered' : '') + '">' + (items || []).map((item, i) =>
    '<div class="row" data-break>' + (numbered ? '<span aria-hidden="true" class="idx">' + (points?'POINT ':'') + position(i) + '</span>' : marked ? icon(component==='checklist'?'check':item.icon) : '') +
    '<div>' + format('h3', item.title) + format('p', item.body) + '</div></div>').join('') + '</div>';
}

function diagram(items) {
  const height = items.length * 88 + 10;
  const boxes = items.map((item, i) => {
    const y = 5 + i * 88;
    const line = i + 1 < items.length ? '<path d="M38 ' + (y + 57) + 'v31" stroke="var(--rule)" stroke-width="2"/>' : '';
    return line + '<circle cx="38" cy="' + (y + 28) + '" r="26" fill="none" stroke="var(--mark)"/>' +
      '<text x="38" y="' + (y + 38) + '" text-anchor="middle" fill="var(--mark)" font-size="26">' + position(i) + '</text>' +
      '<foreignObject x="88" y="' + y + '" width="500" height="70"><div xmlns="http://www.w3.org/1999/xhtml" style="font-size:29px;line-height:1.12;display:flex;align-items:center;height:65px;font-weight:700" data-diagram-label><span>' +
      escape(item.title) + '</span></div></foreignObject>';
  }).join('');
  return '<svg class="figure-svg" role="img" aria-label="진행 단계" viewBox="0 0 608 ' + height + '" xmlns="http://www.w3.org/2000/svg">' + boxes + '</svg>';
}

function picture(asset, css='') {
  return visualPicture(asset,css,escape);
}

function productTable(s) {
  const features=s.features;
  return '<div class="reward-table"><table><thead><tr><th scope="col">포함 자료</th>'+
    s.items.map(tier=>'<th scope="col">'+escape(tier.title)+(tier.body?'<br><small>'+escape(tier.body)+'</small>':'')+'</th>').join('')+
    '</tr></thead><tbody>'+features.map((feature,i)=>'<tr><th scope="row">'+escape(feature)+'</th>'+
      s.items.map(tier=>'<td>'+(tier.includes[i]?'포함':'—')+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}

function trendArtwork(effects) {
  return effects.length?'<div class="trend-art" aria-hidden="true"><i class="trend-shape"></i><i class="trend-material"></i><i class="trend-light"></i>'+
    (effects.includes('trend-typography-outline')?'<i class="trend-outline-letter">↗</i>':'')+'</div>':'';
}
function campaignStage(s, a, hero=false) {
  const paper=(s.sheets || []).map(key=>picture(a(key),'stage-sheet')).join('');
  const backdrop=s.stage || (hero && s.image);
  const adornment=trendArtwork(s.effectList);
  return '<div class="campaign-stage'+(adornment?' trend-stage':'')+'">'+(backdrop?picture(a(backdrop),'stage-photo'):'')+adornment+
    '<div class="campaign-depth">'+paper+book({...s,caption:''},a)+'</div>'+
    (!hero?format('p',s.caption,'stage-caption caption'):'')+'</div>';
}
const renderers = {
  hero(s, a, heading) {
    const logo=s.logo ? image(a(s.logo),'hero-logo') : '';
    const copy = '<div class="hero-head">' + logo + heading + lede(s) + '</div>';
    if (['campaign','kinetic','campaign-large'].includes(s.variant)) return copy+campaignStage(s,a,true);
    const visual = '<div class="hero-visual">' + (s.image ? image(a(s.image), 'hero-photo') : book(s, a)) + '</div>';
    return s.variant === 'poster' && s.image ? copy + '<div class="poster-art">' + image(a(s.image)) + '</div>' : copy + visual;
  },
  problem(s) { return format('blockquote', s.statement, 'statement') + rows(s.items,false,s.microKind); },
  mockup(s, a) {
    if (s.variant==='open-spread') return spread(s,a,picture,format);
    return s.variant==='bundle-stage' ? campaignStage(s,a) : book(s,a);
  },
  gallery(s, a) {
    if (['device','inside-pages'].includes(s.variant)) {
      return '<div class="campaign-gallery">'+s.images.map(key=>'<figure class="campaign-proof'+(a(key).presentation==='page'?' proof-page':'')+'" data-break>' +
        '<div class="campaign-screen">'+picture(a(key))+'</div>'+format('figcaption',a(key).caption,'caption')+'</figure>').join('')+'</div>';
    }
    return s.images.map((key) => '<div data-break>' + image(a(key), 'gallery-img') + '</div>').join('');
  },
  comparison(s, a) {
    return '<div class="compare">' + s.items.map((item) => '<div>' + (item.image ? image(a(item.image), 'compare-img') : '') + format('h3', item.title) +
      format('p', item.body) + '</div>').join('') + '</div>';
  },
  process(s, a) {
    if (s.variant==='network-map') return systemMap(s,format);
    if (s.variant==='email-journey') return journey(s,a,picture,format);
    if (s.variant==='value-stairs') return stairs(s,escape,format);
    if (s.variant === 'timeline') return rows(s.items, true, s.microKind);
    if (s.variant !== 'diagram') return processArt(s,escape);
    const notes = s.items.filter(item => item.body);
    return diagram(s.items) + (notes.length ? rows(notes) : '');
  },
  metrics(s, a, h, evidence) {
    return '<div class="metrics">' + s.items.map((item) => '<div class="metric" data-break>' +
      format('strong', item.value) + format('p', item.title) + format('small', item.body) +
      format('small', evidence(item.evidence)?.label, 'source-ref') + '</div>').join('') + '</div>';
  },
  curriculum(s) { return rows(s.items, s.variant === 'numbered', s.microKind); },
  expert(s, a, h, evidence) {
    return (s.image ? image(a(s.image), 'profile-img') : '') + rows(s.items,false,s.microKind) +
      format('p', evidence(s.evidence)?.label, 'source-ref');
  },
  trust(s, a, h, evidence) {
    return '<div class="rows">' + s.items.map((item) =>
      '<div class="row" data-break>' + format(s.variant === 'quotes' ? 'blockquote' : 'h3', item.body,
      s.variant === 'quotes' ? 'quotation' : '') + format('p', item.title, 'caption') +
      format('p', evidence(item.evidence)?.label, 'source-ref') + '</div>').join('') + '</div>';
  },
  bundle(s, a) {
    if (s.variant==='asset-gallery') return bundleGallery(s,a,picture,format);
    return s.variant==='reward-table' ? productTable(s) : rows(s.items,s.variant==='value-stack',s.microKind);
  },
  offer(s, a, h, evidence) {
    const timing=s.variant==='earlybird' ?
      '<div class="earlybird-info">'+format('p','펀딩 '+s.funding.start+' ~ '+s.funding.end)+
      format('p','제공 시작 '+s.funding.delivery)+
      format('p',s.funding.quantity===undefined?'':'리워드 수량 '+s.funding.quantity+'개')+'</div>' : '';
    const bundle=s.variant==='offer-bundle' ? offerBundle(s,a,picture,book,format) : '';
    return bundle+timing+format('p', s.price, 'price') + format('p', s.terms) +
      format('p', evidence(s.evidence)?.label, 'source-ref') + rows(s.items,false,s.microKind) + format('p', s.action, 'action');
  }
};

function renderSection(section, i, findAsset, evidence, art, microKind='', effects) {
  const effectList=effectClasses({...effects,...section.effects});
  const s={...section,microKind,effectList};
  const visualCaptions=new Set();
  const getAsset=key=>{
    const asset=findAsset(key);
    if (['generated','composite'].includes(asset.kind)) visualCaptions.add(asset.caption);
    return asset;
  };
  const heading = format('div', s.kicker, 'kicker') + signatureTitle(s,i,escape,format);
  const render = renderers[s.type];
  const accent=decoration(s,microKind,escape);
  const visual=s.visual?image(getAsset(s.visual.asset),'visual-'+s.visual.placement):'';
  const editorial=signatureLayout(s,{heading,lede:lede(s),visual,format,
    defaultBody:()=>render(s,getAsset,heading,evidence),assetImage:(id,css)=>image(getAsset(id),css)});
  const content = editorial || (s.variant==='message-poster' ?
    '<div class="message-poster trend-stage">'+trendArtwork(effectList)+'<div>'+heading+lede(s)+accent+
    render(s,getAsset,heading,evidence)+'</div></div>'+visual :
    s.type === 'hero' ? render(s, getAsset, heading) + accent + visual :
    heading + lede(s) + accent + visual + '<div class="content">' + render(s, getAsset, heading, evidence) + '</div>');
  const captions=[...visualCaptions].filter(caption=>!content.includes('>'+escape(caption)+'<'))
    .map(caption=>format('p',caption,'caption visual-origin')).join('');
  return '<section class="module-' + s.type + ' variant-' + s.variant + ' tone-' + s.tone + ' ' + sectionClasses(art,s) + (microKind?' micro-'+microKind:'') +
    (s.signatureSurface?' signature-surface-'+s.signatureSurface:'')+
    (s.signatureSurface&&s.signatureLayout?' signature-layout-'+s.signatureLayout:'')+
    (effectList.length?' '+effectList.join(' '):'')+
    '" data-section="' + position(i) + '-' + s.type + '"' +
    (s.signatureSurface && s.type==='curriculum' ? ' data-signature-count="'+String(s.items.length).padStart(2,'0')+'"' : '') +
    '>' + content + captions + '</section>';
}

module.exports = { variants, tones, renderSection, escape };











