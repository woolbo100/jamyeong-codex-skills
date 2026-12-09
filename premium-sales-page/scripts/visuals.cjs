'use strict';

const fs=require('node:fs');
const path=require('node:path');
const types={'.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml'};
const masks=['none','rounded','circle','soft-angle'];
const focuses=['center','left','right','top','bottom'];
const alignment={center:'xMidYMid',left:'xMinYMid',right:'xMaxYMid',top:'xMidYMin',bottom:'xMidYMax'};

const within=(n,low,high)=>Number.isFinite(n)&&n>=low&&n<=high;
function object(value,name) {
  if (!value||typeof value!=='object'||Array.isArray(value)) throw Error(name+'에는 JSON 객체가 필요합니다.');
}
function dimensions(value,max) {
  return Array.isArray(value)&&value.length===2&&value.every(n=>Number.isInteger(n)&&within(n,1,max));
}

function checkTreatment(value) {
  if(value===undefined) return;
  object(value,'이미지 배치');
  if (!dimensions(value.ratio,4096) || !['cover','contain'].includes(value.fit ?? 'cover') ||
      !masks.includes(value.mask ?? 'none') ||
      (value.focus!==undefined && (!Array.isArray(value.focus) || value.focus.length!==2 ||
       value.focus.some(n=>!within(n,0,100))))) throw Error('이미지 크롭·중심·마스크 설정을 확인하세요.');
}

function verifyComposition(composition,root,localFile) {
  object(composition,'이미지 합성');
  if (!dimensions(composition.size,4096) || !Array.isArray(composition.layers) ||
      !composition.layers.length || composition.layers.length>8) throw Error('합성 이미지 크기와 레이어를 확인하세요.');
  const [w,h]=composition.size;
  let bytes=0;
  return composition.layers.map(layer=>{
    object(layer,'합성 레이어');
    const {file,x,y,width,height,fit='cover',focus='center',mask='none',opacity=1,rotate=0,shadow=false}=layer;
    if (!within(x,-w,w*2)||!within(y,-h,h*2)||!within(width,1,w*2)||!within(height,1,h*2)||
        !['cover','contain','stretch'].includes(fit)||!focuses.includes(focus)||!masks.includes(mask)||
        !within(opacity,0,1)||!within(rotate,-45,45)||typeof shadow!=='boolean') throw Error('합성 레이어 위치 또는 배치값을 확인하세요.');
    const src=localFile(root,file);
    const ext=path.extname(src).toLowerCase();
    if (!Object.hasOwn(types,ext)) throw Error('지원하지 않는 합성 이미지: '+ext);
    bytes+=fs.statSync(src).size;
    if (bytes>48_000_000) throw Error('합성에 사용하는 파일은 전체 48MB 이하로 준비하세요.');
    return {src,ext,x,y,width,height,fit,focus,mask,opacity,rotate,shadow};
  });
}

function clipMarkup(layer) {
  const {x,y,width:w,height:h,mask}=layer;
  if(mask==='circle') return '<ellipse cx="'+(x+w/2)+'" cy="'+(y+h/2)+'" rx="'+w/2+'" ry="'+h/2+'"/>';
  if(mask==='soft-angle') return '<polygon points="'+[x+.08*w,y,x+w,y,x+.92*w,y+h,x,y+h].join(' ')+'"/>';
  return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(mask==='rounded'?Math.min(w,h)*.09:0)+'"/>';
}

function writeComposition(source,asset) {
  const [w,h]=asset.composition.size;
  const stem=path.basename(asset.url,'.svg');
  const layerFolder='media/'+stem+'-layers';
  fs.mkdirSync(path.join(source,layerFolder),{recursive:true});
  const defs=['<filter id="shadow" x="-55%" y="-55%" width="210%" height="210%"><feDropShadow dx="7" dy="13" stdDeviation="12" flood-opacity=".42"/></filter>'];
  const drawings=[];
  const packaged=asset.layers.map((layer,i)=>{
    const target=layerFolder+'/'+String(i+1).padStart(2,'0')+layer.ext;
    fs.copyFileSync(layer.src,path.join(source,target));
    defs.push('<clipPath id="mask-'+i+'">'+clipMarkup(layer)+'</clipPath>');
    const body=fs.readFileSync(layer.src).toString('base64');
    const aspect=layer.fit==='stretch'?'none':alignment[layer.focus]+' '+(layer.fit==='contain'?'meet':'slice');
    const cx=layer.x+layer.width/2, cy=layer.y+layer.height/2;
    drawings.push('<g opacity="'+layer.opacity+'" transform="rotate('+layer.rotate+' '+cx+' '+cy+')"'+
      (layer.shadow?' filter="url(#shadow)"':'')+'><image x="'+layer.x+'" y="'+layer.y+
      '" width="'+layer.width+'" height="'+layer.height+'" clip-path="url(#mask-'+i+')" preserveAspectRatio="'+aspect+
      '" href="data:'+types[layer.ext]+';base64,'+body+'"/></g>');
    return {...asset.composition.layers[i],file:target};
  });
  fs.writeFileSync(path.join(source,asset.url),'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+
    '" width="'+w+'" height="'+h+'"><defs>'+defs.join('')+'</defs>'+drawings.join('')+'</svg>');
  return {...asset.composition,layers:packaged};
}

function picture(asset,css,escape) {
  const classname=css?' class="'+css+'"':'';
  const src=' src="'+asset.url+'" alt="'+escape(asset.alt)+'"';
  if(!asset.treatment) return '<img'+classname+src+'>';
  const {ratio,fit='cover',focus=[50,50],mask='none'}=asset.treatment;
  return '<span class="visual-window visual-mask-'+mask+(css?' '+css:'')+
    '" style="--visual-aspect:'+ratio.join('/')+';--visual-focus:'+focus.map(x=>x+'%').join(' ')+
    ';--visual-fit:'+fit+'"><img'+src+'></span>';
}

module.exports={checkTreatment,verifyComposition,writeComposition,picture};

