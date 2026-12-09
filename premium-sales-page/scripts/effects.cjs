'use strict';
const library=require('../assets/trend-effects.json');
function effectClasses(selection){
  if(selection===undefined) return [];
  if(!selection||typeof selection!=='object'||Array.isArray(selection)) throw Error('effects에 효과 설정 객체를 넣으세요.');
  return Object.entries(selection).flatMap(([group,option])=>{
    if(!Object.hasOwn(library,group)||(!library[group].includes(option)&&option!=='off')) {
      throw Error('등록되지 않은 그래픽 효과: '+group+' / '+option);
    }
    return option==='off'?[]:['trend-'+group+'-'+option];
  });
}
module.exports={effectClasses};
