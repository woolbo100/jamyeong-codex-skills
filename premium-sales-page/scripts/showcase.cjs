'use strict';

const sequence = i => String(i+1).padStart(2,'0');

function systemMap(section, format) {
  let offset=0;
  return '<div class="system-map">'+section.groups.map(group=>{
    const start=offset;
    offset+=group.count;
    const nodes=section.items.slice(start,offset).map((item,i)=>
      '<li class="system-node">'+format('span',sequence(start+i),'system-index')+
      format('h3',item.title)+format('p',item.body)+'</li>').join('');
    return '<div class="system-zone" data-break>'+format('h3',group.title,'system-zone-title')+
      '<ol start="'+(start+1)+'">'+nodes+'</ol></div>';
  }).join('')+'</div>';
}

function spread(section, asset, picture, format) {
  return '<figure class="folio">'+
    '<div class="folio-pages">'+section.sheets.map(key=>picture(asset(key),'folio-page')).join('')+'</div>'+
    format('figcaption',section.spreadLabel,'caption')+format('p',section.caption,'caption folio-original')+'</figure>';
}

function bundleGallery(section, asset, picture, format) {
  return '<div class="asset-gallery">'+section.items.map((item,i)=>
    '<article class="asset-item"'+(i%2===0?' data-break':'')+'>'+
    '<figure class="asset-cover">'+picture(asset(item.image))+'</figure>'+
    format('h3',item.title)+format('p',item.body)+'</article>').join('')+'</div>';
}

function journey(section, asset, picture, format) {
  return '<div class="email-journey">'+
    (section.image?'<figure class="email-device">'+picture(asset(section.image))+
      format('figcaption',asset(section.image).caption,'caption')+'</figure>':'')+
    '<ol class="email-track">'+section.items.map((item,i)=>
      '<li data-break>'+format('span',sequence(i),'email-day')+'<div>'+format('h3',item.title)+
      format('p',item.body)+'</div></li>').join('')+'</ol></div>';
}

function stairs(section, escape, format) {
  const count=section.items.length;
  const rise=105;
  const height=(count-1)*rise+165;
  const art=section.items.map((step,i)=>{
    const x=83+i*57;
    const y=(count-i-1)*rise+80;
    const shape='M'+x+' '+y+'l120 -38 168 43 -118 42Z';
    return '<path d="'+shape+'" fill="var(--mark)" opacity="'+(.44+i*.13).toFixed(2)+'"/>'+
      '<path d="M'+x+' '+y+'l170 47v36l-170 -47Z" fill="var(--well)" stroke="var(--rule)"/>'+
      '<path d="M'+(x+170)+' '+(y+47)+'l118 -42v36l-118 42Z" fill="var(--rule)"/>';
  }).reverse().join('');
  const labels=section.items.map((step,i)=>{
    const y=(count-i-1)*rise+38;
    return '<text x="24" y="'+y+'" fill="var(--art-ink)" font-size="34" font-weight="750">'+escape(step.title)+'</text>';
  }).join('');
  const diagram='<svg viewBox="0 0 640 '+height+'" role="img" aria-label="'+escape(section.items.map(x=>x.title).join(' → '))+
    '" style="font-family:var(--font-body)">'+art+labels+'</svg>';
  const notes=section.items.filter(step=>step.body).map(step=>format('p',step.body)).join('');
  return '<div class="value-stairs">'+diagram+notes+'</div>';
}

function offerBundle(section, asset, picture, book, format) {
  return '<div class="offer-assembly">'+
    (section.stage?picture(asset(section.stage),'offer-backdrop'):'')+
    '<div class="offer-assembly-kit">'+section.bundleImages.map(id=>picture(asset(id),'offer-extra')).join('')+
    book({...section,caption:''},asset)+'</div>'+format('p',section.bundleLabel,'caption')+'</div>';
}

module.exports={systemMap,spread,bundleGallery,journey,stairs,offerBundle};



