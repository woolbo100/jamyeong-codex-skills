'use strict';

const layouts={
  'check-overlap':'problem', 'check-rail':'problem',
  'compare-interlude':'comparison', 'compare-pair':'comparison',
  'points-feature':'curriculum', 'points-orbit':'curriculum',
  'offer-closing':'offer', 'offer-ticket':'offer',
  'hero-poster':'hero', 'folio-spread':'gallery'
};

function validateSignatureLayout(s){
  if(s.signatureLayout!==undefined&&(!Object.hasOwn(layouts,s.signatureLayout)||layouts[s.signatureLayout]!==s.type)){
    throw Error('섹션과 맞는 signatureLayout을 지정하세요.');
  }
  if(s.signatureEmphasis!==undefined&&(!Array.isArray(s.signatureEmphasis)||s.signatureEmphasis.length>2||
    s.signatureEmphasis.some(word=>typeof word!=='string'||!word||word.length>50||!s.title.includes(word)))){
    throw Error('제목에 있는 강조 문구를 두 개 이내로 지정하세요.');
  }
}

function signatureTitle(s,i,escape,format){
  if(!s.signatureSurface||!s.signatureEmphasis?.length) return format(i?'h2':'h1',s.title);
  let cursor=0,output='';
  const positions=s.signatureEmphasis.map(word=>({word,index:s.title.indexOf(word)})).sort((a,b)=>a.index-b.index);
  for(const {word,index} of positions){
    if(index<cursor) continue;
    output+=escape(s.title.slice(cursor,index))+'<span class="signature-emphasis">'+escape(word)+'</span>';
    cursor=index+word.length;
  }
  const tag=i?'h2':'h1';
  return '<'+tag+'>'+output+escape(s.title.slice(cursor))+'</'+tag+'>';
}

function signatureLayout(s,view){
  if(!s.signatureSurface||!s.signatureLayout) return '';
  const {heading,lede,visual,defaultBody,format,assetImage}=view;
  const label=(text)=>'<span class="signature-eyebrow" aria-hidden="true">'+text+'</span>';
  const head=(text)=>'<header class="signature-head">'+label(text)+heading+lede+'</header>';
  const chapter=(item,i)=>'<div class="signature-point" data-break><span class="signature-number" aria-hidden="true">'+
    String(i+1).padStart(2,'0')+'</span><div>'+format('h3',item.title)+format('p',item.body)+'</div></div>';
  const pair=(item,i)=>'<div class="signature-option" data-break><span class="signature-letter" aria-hidden="true">'+
    (i?'B':'A')+'</span><div>'+format('h3',item.title)+format('p',item.body)+
    (item.image?assetImage(item.image,'signature-option-image'):'')+'</div></div>';
  switch(s.signatureLayout){
    case 'hero-poster':
      if(!s.image) return '';
      return '<div class="signature-hero-copy">'+head('DIGITAL BOOK')+'</div>'+
        assetImage(s.image,'signature-hero-scene')+visual;
    case 'check-overlap':
    case 'check-rail':
      return head('THE STARTING POINT')+visual+'<div class="signature-check-tray">'+defaultBody()+'</div>';
    case 'compare-interlude':
    case 'compare-pair': {
      const options=s.items.map(pair);
      return head('TWO PERSPECTIVES')+(s.signatureLayout==='compare-interlude'?
        options[0]+visual+options[1] : visual+'<div class="signature-option-pair">'+options.join('')+'</div>');
    }
    case 'points-feature': {
      const [first,...others]=s.items;
      return head('KEY POINTS')+visual+'<div class="signature-lead-point">'+chapter(first,0)+'</div>'+
        '<div class="signature-point-grid">'+others.map((item,i)=>chapter(item,i+1)).join('')+'</div>';
    }
    case 'points-orbit':
      return head('THE LEARNING MAP')+visual+'<div class="signature-point-path">'+s.items.map(chapter).join('')+'</div>';
    case 'folio-spread':
      return head('FROM THE BOOK')+visual+'<div class="signature-folio">'+defaultBody()+'</div>';
    case 'offer-closing':
    case 'offer-ticket':
      return head('THE EDITION')+'<div class="signature-closing">'+visual+'<div class="signature-price-panel">'+defaultBody()+'</div></div>';
    default: return '';
  }
}
module.exports={validateSignatureLayout,signatureTitle,signatureLayout};
