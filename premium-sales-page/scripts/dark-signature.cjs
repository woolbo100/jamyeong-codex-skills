'use strict';

const surfaces={
  dark:'ink',
  color:'brown',
  light:'ivory',
};
const characters=['angular','orbital'];

function signatureOptions(value) {
  if (value===undefined || value===false) return null;
  if (!value || typeof value!=='object' || Array.isArray(value) ||
      Object.keys(value).some(key=>!['character','spacing'].includes(key))) {
    throw Error('darkSignature 디자인 설정을 확인하세요.');
  }
  const {character='angular',spacing=1.4}=value;
  if (!characters.includes(character)||!Number.isFinite(spacing)||spacing<1.3||spacing>1.5) {
    throw Error('darkSignature의 그래픽 유형과 여백 배율을 확인하세요.');
  }
  return {character,spacing};
}

function validateSurface(value) {
  if(value!==undefined&&!Object.hasOwn(surfaces,value)) throw Error('darkSurface는 dark, color, light 중 하나로 설정하세요.');
}

function signatureSections(sections,signature) {
  if(!signature) return sections;
  return sections.map(section=>{
    const type=section.type;
    const surface=section.darkSurface||
      (section.variant==='inside-pages'||section.variant==='open-spread'||section.variant==='checklist'?'light':
        type==='comparison'||type==='process'?'color':'dark');
    return {...section,tone:surfaces[surface],signatureSurface:surface};
  });
}
module.exports={signatureOptions,signatureSections,validateSurface};
