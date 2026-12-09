'use strict';

const layoutNames=['cinematic','editorial-split','type-led','layering','collage','swiss','diagonal','minimal-space','showcase'];
const typeNames=['display-serif','display-sans','magazine','technical'];
const visualNames=['studio','device','paper','flat'];
const moduleNames=['hero','problem','mockup','gallery','comparison','process','metrics','curriculum','expert','trust','bundle','offer'];

function mergeArt(...sources) {
  const result={};
  for (const source of sources) {
    if (source===undefined) continue;
    if (!source || typeof source!=='object' || Array.isArray(source)) throw Error('art에는 설정 객체를 넣으세요.');
    for (const key of Object.keys(source)) {
      if (!['layout','typography','visual','layouts'].includes(key)) throw Error('지원하지 않는 art 항목: '+key);
    }
    for (const [key, choices] of [['layout',layoutNames],['typography',typeNames],['visual',visualNames]]) {
      if (!Object.hasOwn(source,key)) continue;
      if (!choices.includes(source[key])) throw Error('알 수 없는 '+key+' 옵션: '+source[key]);
      result[key]=source[key];
    }
    if (Object.hasOwn(source,'layouts')) {
      if (!source.layouts || typeof source.layouts!=='object' || Array.isArray(source.layouts)) throw Error('layouts 설정을 확인하세요.');
      for (const [name,layout] of Object.entries(source.layouts)) {
        if (!moduleNames.includes(name) || !layoutNames.includes(layout)) throw Error('지원하지 않는 모듈 배치: '+name);
      }
      result.layouts={...result.layouts,...source.layouts};
    }
  }
  return result;
}

function sectionClasses(theme,section) {
  const art=theme || {};
  const local=mergeArt(section.art);
  const layout=local.layout || art.layouts?.[section.type] || art.layout;
  const typography=local.typography || art.typography;
  const visual=local.visual || art.visual;
  return [layout && 'campaign-layout-'+layout,typography && 'campaign-type-'+typography,
    visual && 'campaign-visual-'+visual].filter(Boolean).join(' ');
}

function processArt(section,escape) {
  const items=section.items;
  const label=escape(section.title);
  if (section.variant==='funnel') {
    const ribbon=items.map((_,i)=>{
      const y=i*62+10, inset=Math.min(i*19,95);
      return '<path d="M'+(11+inset)+' '+y+'H'+(274-inset)+'L'+(263-inset)+' '+(y+53)+'H'+(22+inset)+'Z" fill="var(--mark)" fill-opacity="'+(.90-i*.09).toFixed(2)+'"/>';
    }).join('');
    return '<div class="flow-funnel"><svg aria-hidden="true" viewBox="0 0 285 '+(items.length*62+8)+'">'+ribbon+'</svg><ol aria-label="'+label+'">'+
      items.map(item=>'<li>'+escape(item.title)+'</li>').join('')+'</ol></div>';
  }
  if (section.variant==='cycle') {
    return '<div class="flow-cycle"><svg aria-hidden="true" viewBox="0 0 240 240"><circle cx="120" cy="120" r="92" fill="none" stroke="var(--rule)" stroke-width="2"/><path d="M28 120a92 92 0 0 1 160-62m24 62a92 92 0 0 1-162 61M188 37v25h-25m-114 99v25h25" fill="none" stroke="var(--mark)" stroke-width="7"/></svg><ol aria-label="'+label+'">'+
      items.map(item=>'<li>'+escape(item.title)+'</li>').join('')+'</ol></div>';
  }
  return '<ol class="flow-track flow-'+section.variant+'" aria-label="'+label+'">'+items.map((item,i)=>
    '<li data-break><span aria-hidden="true">'+String(i+1).padStart(2,'0')+'</span><div><h3>'+escape(item.title)+'</h3>'+
    (item.body?'<p>'+escape(item.body)+'</p>':'')+'</div></li>').join('')+'</ol>';
}

module.exports={mergeArt,sectionClasses,processArt};

