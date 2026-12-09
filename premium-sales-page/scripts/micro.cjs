'use strict';

const modes=['auto','off'];
const structured={checklist:['problem','curriculum','bundle','expert','offer'],
  numbering:['problem','curriculum','bundle','expert','process'],'static-action':['offer'],
  benefits:['problem','curriculum','bundle','expert'],'wide-benefits':['problem','curriculum','bundle','expert'],
  'point-badges':['problem','curriculum','bundle','expert','process'],'message-box':['problem'],
  'copy-underline':['problem','curriculum','bundle','expert','process','hero'],
  'feature-quote':['problem','trust'],
  'comparison-cards':['comparison'],'large-figures':['metrics']};
const decorations=['pills','ribbon','divider'];
const types=[...Object.keys(structured),...decorations];
const iconPaths={
  check:'M4 12l5 5 11-11',guide:'M4 3h7v17H4zM13 3h7v17h-7z',
  flow:'M3 12h7m0 0 5-6m-5 6 5 6m0-12h6m-6 12h6',
  bolt:'M13 2 4 14h7l-1 8 10-12h-7z',
  layers:'m12 3 9 5-9 5-9-5zm-9 9 9 5 9-5m-18 4 9 5 9-5',
  mail:'M3 5h18v14H3zM3 6l9 7 9-7',
  target:'M20 12a8 8 0 1 1-8-8m0 8 8-8m-5 0h5v5',
};
const rowVariants={problem:['statement','ledger'],curriculum:['numbered','syllabus'],
  bundle:['inventory','checklist','value-stack'],expert:['profile','bio','maker-story'],
  offer:['offer-left','offer-centered','offer-bundle','earlybird'],process:['timeline','email-journey','roadmap','architecture']};

function fits(section,kind) {
  if (decorations.includes(kind)) return true;
  if (!structured[kind]?.includes(section.type)) return false;
  if (kind==='message-box') return Boolean(section.statement);
  if (kind==='feature-quote') return Boolean(section.statement || section.variant==='quotes');
  if (kind==='static-action') return Boolean(section.action);
  return !['checklist','numbering','benefits','wide-benefits','point-badges'].includes(kind) ||
    (rowVariants[section.type]?.includes(section.variant) && section.items?.length>0);
}

function checkText(value, field) {
  if (typeof value!=='string' || !value.trim() || value.length>70 || /[\r\n]/.test(value)) {
    throw Error(field+'에는 70자 이하의 문구를 넣으세요.');
  }
}

function validateMicro(section) {
  const {micro,microLabels,microLabel}=section;
  if (micro!==undefined && ![...modes,...types].includes(micro)) throw Error('알 수 없는 마이크로 컴포넌트: '+micro);
  if (types.includes(micro) && !fits(section,micro)) throw Error('섹션 유형과 컴포넌트가 맞지 않습니다: '+micro);
  if (microLabels!==undefined) {
    if (!Array.isArray(microLabels) || !microLabels.length || microLabels.length>5) throw Error('키워드 라벨은 1~5개로 구성하세요.');
    microLabels.forEach(label=>checkText(label,'키워드 라벨'));
  }
  if (microLabel!==undefined) checkText(microLabel,'강조 라벨');
  if (micro==='pills' && !microLabels) throw Error('캡슐형 컴포넌트에 microLabels가 필요합니다.');
  if (micro==='ribbon' && !microLabel) throw Error('리본 문구 microLabel이 필요합니다.');
  if (Array.isArray(section.items)) for (const item of section.items) {
    if (item.icon!==undefined && !Object.hasOwn(iconPaths,item.icon)) throw Error('지원하지 않는 아이콘: '+item.icon);
  }
}

function choose(section) {
  if (section.microLabel) return 'ribbon';
  if (section.microLabels) return 'pills';
  if (section.type==='offer') return 'static-action';
  if (section.type==='problem' && fits(section,'message-box')) return 'message-box';
  if (section.type==='curriculum' && fits(section,'numbering')) return 'numbering';
  if (section.type==='bundle' && fits(section,'checklist')) {
    if (section.items.some(item=>item.icon)) return 'benefits';
    return 'checklist';
  }
  if (section.type==='metrics') return 'large-figures';
  if (section.type==='comparison') return 'comparison-cards';
  return '';
}

function selectMicro(product) {
  const budget=Math.max(1,Math.ceil(product.sections.length/2));
  let added=0, previous=-2;
  return product.sections.map((section,i)=>{
    if (section.micro==='off') return '';
    if (types.includes(section.micro)) {
      previous=i;
      return section.micro;
    }
    if ((product.microMode!=='auto' && section.micro!=='auto') || added>=budget) return '';
    const kind=choose(section);
    if (!kind || (i-previous===1 && kind!=='static-action')) return '';
    added++;
    previous=i;
    return kind;
  });
}

function icon(name='check') {
  const path=iconPaths[name] || iconPaths.check;
  return '<svg class="micro-icon" aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></svg>';
}

function decoration(section,kind,escape) {
  if(kind==='ribbon') return '<div class="micro-ribbon-label">'+escape(section.microLabel)+'</div>';
  if(kind==='divider') return '<div class="micro-divider-line" aria-hidden="true"></div>';
  if(kind==='pills') return '<ul class="micro-pills-list">'+section.microLabels.map(label=>'<li>'+escape(label)+'</li>').join('')+'</ul>';
  return '';
}

module.exports={modes,validateMicro,selectMicro,icon,decoration};

