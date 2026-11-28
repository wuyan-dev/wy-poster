/* 由 __extract.py 从原始单文件机械抽取，勿手改。
   改造点：Fabric 改外部 script 加载；DEFAULT_SOURCE 改参数注入；函数挂 window 供内联事件调用。 */

export function boot(DEFAULT_SOURCE) {

/* ========== 基础状态 ========== */
const W = DEFAULT_SOURCE.canvas.width, H = DEFAULT_SOURCE.canvas.height;
const FONT = '"Microsoft YaHei","微软雅黑",sans-serif';
const $ = id => document.getElementById(id);
const cv = $('cv');
const canvas = new fabric.Canvas(cv, {width:W, height:H, backgroundColor:'#fff', preserveObjectStacking:true, selection:true});
/* Fabric 默认 toObject 不导出这些自定义属性；打补丁保证保存源文件后图层名/中文换行/锁定不丢 */
(function(){
  const _toObject = fabric.Object.prototype.toObject;
  const KEEP = ['name','selectable','evented','splitByGrapheme','lockMovementX','lockMovementY','lockScalingX','lockScalingY','lockRotation'];
  fabric.Object.prototype.toObject = function(propertiesToInclude){
    return _toObject.call(this, KEEP.concat(propertiesToInclude||[]));
  };
})();
let srcName = DEFAULT_SOURCE.name || '海报';
let dirty = false, loading = false;
let hist = [], hi = -1;
let imgMode = 'new';
let fx = {brightness:0, contrast:0, saturation:0, blur:0, sharpen:0, grayscale:false, invert:false, sepia:false};
let clipboard = null;

function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(t._t);t._t=setTimeout(()=>t.classList.remove('show'),2200);}
function markDirty(){if(loading)return;dirty=true;$('dot').classList.add('dirty');$('savetxt').textContent='未保存修改';}
function snapshot(){if(loading)return;const j=JSON.stringify(canvas.toJSON());if(hist[hi]===j)return;hist.splice(hi+1);hist.push(j);if(hist.length>60)hist.shift();hi=hist.length-1;markDirty();refreshLayers();}
function loadSnapshot(j){loading=true;canvas.loadFromJSON(JSON.parse(j),()=>{canvas.renderAll();loading=false;refreshLayers();renderProps();});}
function hideMask(id){$(id).classList.remove('show');}
function toggleMenu(e,id){
  e.stopPropagation();
  const m=$(id),show=m.classList.contains('show');
  document.querySelectorAll('.menu-pop').forEach(x=>x.classList.remove('show'));
  if(!show)m.classList.add('show');
}
document.addEventListener('click',()=>document.querySelectorAll('.menu-pop').forEach(x=>x.classList.remove('show')));

/* 左侧导航 / 顶部项目标签（Agent 客户端风格） */
function railGo(r){
  document.querySelectorAll('.rail .ri').forEach(x=>x.classList.toggle('on',x.dataset.r===r));
  if(r==='studio')return;
  if(r==='ai'){$('maskAI').classList.add('show');return;}
  if(r==='assets')showBg();
  else if(r==='works')toast('作品：当前 '+srcName+'，可用顶部「保存源文件」归档');
  else if(r==='set')toast('设置：导出倍数在顶部右侧选择，当前 '+W+'×'+H+' 画布');
}
function switchTab(t){
  document.querySelectorAll('.tabbar .tab').forEach(x=>x.classList.remove('on'));
  $('tab'+(t==='java'?'Java':'Agent')).classList.add('on');
  if(t==='java'){loadSource(DEFAULT_SOURCE);toast('已切到 Java 组源文件');}
  else toast('智能体版源文件：请用顶部「打开源文件」载入对应 JSON');
}

function loadSource(src){
  srcName=src.name||srcName;
  loading=true;
  canvas.loadFromJSON(src.fabric||src,()=>{
    canvas.requestRenderAll();loading=false;
    hist.length=0;hi=-1;snapshot();
    dirty=false;$('dot').classList.remove('dirty');$('savetxt').textContent='已保存';
    refreshLayers();renderProps();
  });
}

/* ========== 图层面板 ========== */
const TYPE_ICON={text:'文',textbox:'文','i-text':'文',rect:'方',circle:'圆',triangle:'三',ellipse:'椭',line:'线',polygon:'多',image:'图',group:'组',activeSelection:'多'};
function typeName(t){return ({text:'文字',textbox:'文字块','i-text':'文字',rect:'矩形',circle:'圆形',triangle:'三角',ellipse:'椭圆',line:'线',polygon:'多边形',image:'图片',group:'组合',activeSelection:'多选'})[t]||t;}
function refreshLayers(){
  const list=$('layerlist');list.innerHTML='';
  const objs=canvas.getObjects().slice().reverse();
  $('layercount').textContent=objs.length;
  const act=canvas.getActiveObject();
  objs.forEach(o=>{
    const d=document.createElement('div');
    d.className='layer-item'+(act===o?' sel':'');
    const ic=document.createElement('span');ic.className='ic';ic.textContent=TYPE_ICON[o.type]||'·';
    const nm=document.createElement('span');nm.className='nm';nm.textContent=o.name||typeName(o.type);
    const eye=document.createElement('button');eye.className='eye'+(o.visible?'':' off');eye.textContent=o.visible?'◉':'○';eye.title='显隐';
    eye.onclick=e=>{e.stopPropagation();o.set('visible',!o.visible);canvas.requestRenderAll();snapshot();};
    const lk=document.createElement('button');lk.className='lk'+(o.selectable===false?' on':'');lk.textContent=o.selectable===false?'⊘':'·';lk.title='锁定/解锁';
    lk.onclick=e=>{e.stopPropagation();const lock=o.selectable!==false;o.set({selectable:!lock,evented:!lock,lockMovementX:lock,lockMovementY:lock,lockScalingX:lock,lockScalingY:lock,lockRotation:lock});canvas.requestRenderAll();refreshLayers();};
    d.onclick=()=>{canvas.setActiveObject(o);canvas.requestRenderAll();refreshLayers();renderProps();};
    d.append(ic,nm,eye,lk);list.appendChild(d);
  });
}

/* ========== 属性面板 ========== */
function field(label,key,val,type='text',extra={}){
  const row=document.createElement('div');row.className='row';
  const l=document.createElement('label');l.textContent=label;
  let inp;
  if(type==='select'){inp=document.createElement('select');(extra.options||[]).forEach(op=>{const o=document.createElement('option');o.value=op[0];o.textContent=op[1];if(String(op[0])===String(val))o.selected=true;inp.appendChild(o);});}
  else{inp=document.createElement('input');inp.type=type;if(type==='number'){inp.value=Math.round(val*10)/10;if(extra.min!==undefined)inp.min=extra.min;if(extra.max!==undefined)inp.max=extra.max;}else inp.value=val??'';}
  inp.onchange=()=>applyProp(key,inp.value,type);
  row.append(l,inp);$('props').appendChild(row);
  return inp;
}
function section(t){const d=document.createElement('div');d.className='subhead';d.textContent=t;$('props').appendChild(d);}
function btnRow(defs){const b=document.createElement('div');b.className='btnrow';defs.forEach(d=>{const x=document.createElement('button');x.textContent=d[0];x.onclick=d[1];b.appendChild(x);});$('props').appendChild(b);}
function slider(label,key,val,min,max){
  const row=document.createElement('div');row.className='row';
  const l=document.createElement('label');l.textContent=label;
  const inp=document.createElement('input');inp.type='range';inp.min=min;inp.max=max;inp.value=val;
  const out=document.createElement('span');out.className='rval';out.textContent=val;
  inp.oninput=()=>{out.textContent=inp.value;onFx(key,parseFloat(inp.value));};
  row.append(l,inp,out);$('props').appendChild(row);
}
function toggleRow(label,key,val){
  const row=document.createElement('div');row.className='row';
  const l=document.createElement('label');l.textContent=label;
  const inp=document.createElement('input');inp.type='checkbox';inp.checked=!!val;inp.style.flex='0 0 auto';
  inp.onchange=()=>onFx(key,inp.checked);
  row.append(l,inp);$('props').appendChild(row);
}
function toHex(c){
  if(typeof c==='string'&&c.startsWith('#'))return c;
  if(typeof c==='string'&&c.startsWith('rgb')){const m=c.match(/\d+/g);if(m)return '#'+m.slice(0,3).map(x=>(+x).toString(16).padStart(2,'0')).join('');}
  return '#ffffff';
}
function renderProps(){
  const box=$('props');box.innerHTML='';
  const o=canvas.getActiveObject();
  if(!o){box.innerHTML='<div class="hint">未选中对象。<br><br>点击画布或左侧图层选中元素，然后在这里修改<b>文字、字号、颜色、位置、旋转、透明度</b>等全部属性。<br><br>顶部「+ 图片」可把<b>自己的头像、Logo、插图</b>放进来，也能替换现有元素。</div>';return;}
  section('基本信息');
  field('名称','name',o.name||typeName(o.type));
  if(o.type==='activeSelection'){
    section('多选');
    const n=o.getObjects().length;
    const p=document.createElement('div');p.className='hint';p.style.padding='6px 10px';p.textContent='已选中 '+n+' 个对象，可整体移动/缩放/旋转，或用顶部「排列」对齐分布、用「编辑→编组」合并。';box.appendChild(p);
  }
  section('变换');
  field('X','left',o.left,'number');field('Y','top',o.top,'number');
  const dw=Math.round((o.width||0)*(o.scaleX||1)),dh=Math.round((o.height||0)*(o.scaleY||1));
  field('宽','_w',dw,'number',{min:1});field('高','_h',dh,'number',{min:1});
  field('旋转','angle',o.angle||0,'number');
  field('透明','opacity',Math.round((o.opacity??1)*100),'number',{min:0,max:100});
  if(o.type==='text'||o.type==='textbox'||o.type==='i-text'){
    section('文字内容');
    const row=document.createElement('div');row.className='row';
    const l=document.createElement('label');l.textContent='内容';
    const ta=document.createElement('textarea');ta.value=o.text||'';ta.onchange=()=>{o.set('text',ta.value);if(o.initDimensions)o.initDimensions();canvas.requestRenderAll();snapshot();};
    row.append(l,ta);box.appendChild(row);
    section('字体样式');
    field('字号','fontSize',o.fontSize,'number',{min:6,max:300});
    field('字重','fontWeight',o.fontWeight||'normal','select',{options:[['normal','常规'],['bold','加粗']]});
    field('字体','fontFamily',o.fontFamily||FONT,'select',{options:[[FONT,'微软雅黑'],['SimSun,serif','宋体'],['Arial,sans-serif','Arial'],['KaiTi,serif','楷体']]});
    field('颜色','fill',toHex(o.fill),'color');
    field('对齐','textAlign',o.textAlign||'left','select',{options:[['left','左'],['center','中'],['right','右']]});
    field('行高','lineHeight',o.lineHeight||1.3,'number',{min:0.5,max:4});
    field('字距','charSpacing',o.charSpacing||0,'number',{min:-200,max:600});
    if(o.type==='textbox')field('框宽','width',o.width,'number',{min:20});
    field('描边色','stroke',toHex(o.stroke)||'#000000','color');
    field('描边宽','strokeWidth',o.strokeWidth||0,'number',{min:0,max:30});
    field('阴影','_shadow',!!o.shadow,'select',{options:[['0','关'],['1','开']]});
  }else{
    section('外观');
    if(o.type!=='line'&&o.type!=='group'&&o.type!=='activeSelection')field('填充','fill',toHex(o.fill)||'#ffffff','color');
    field('描边','stroke',toHex(o.stroke)||'#000000','color');
    field('描边宽','strokeWidth',o.strokeWidth||0,'number',{min:0,max:30});
    if(o.type==='rect')field('圆角','rx',o.rx||0,'number',{min:0,max:200});
    if(o.type==='image'){
      section('图片裁剪');
      const cp=o.clipPath;
      const shape=!cp?'none':cp.type==='circle'?'circle':'round';
      field('形状','_crop',shape,'select',{options:[['none','不裁剪'],['circle','圆形'],['round','圆角']]});
      if(shape==='round')field('圆角半径','_cropR',cp.rx||16,'number',{min:0,max:300});
      section('图片滤镜');
      slider('亮度','brightness',fx.brightness,-100,100);
      slider('对比度','contrast',fx.contrast,-100,100);
      slider('饱和度','saturation',fx.saturation,-100,100);
      slider('模糊','blur',fx.blur,0,1);
      slider('锐化','sharpen',fx.sharpen,0,10);
      toggleRow('灰度','grayscale',fx.grayscale);
      toggleRow('反色','invert',fx.invert);
      toggleRow('复古','sepia',fx.sepia);
      btnRow([['重置滤镜',()=>{fx={brightness:0,contrast:0,saturation:0,blur:0,sharpen:0,grayscale:false,invert:false,sepia:false};o.filters=[];o.applyFilters();canvas.requestRenderAll();snapshot();renderProps();}],
              ['替换图片',()=>pickImg('replace')]]);
    }
  }
  section('操作');
  btnRow([['复制',copySel],['粘贴',pasteObj],['编组',grp],['置顶',front],['置底',back],['删除',delSel]]);
}
function applyProp(key,val,type){
  const o=canvas.getActiveObject();if(!o)return;
  let v=type==='number'?parseFloat(val):val;
  if(key==='opacity')v=v/100;
  if(key==='_w')o.set('scaleX',v/(o.width||1));
  else if(key==='_h')o.set('scaleY',v/(o.height||1));
  else if(key==='_shadow')o.set('shadow',v==='1'?{color:'rgba(0,0,0,0.25)',blur:8,offsetX:2,offsetY:4}:null);
  else if(key==='_crop')setCrop(v);
  else if(key==='_cropR'){const cp=o.clipPath;if(cp&&cp.type==='rect'){cp.set({rx:v,ry:v});canvas.requestRenderAll();snapshot();}}
  else if(['fill','stroke','name','fontSize','fontWeight','fontFamily','textAlign','lineHeight','charSpacing','width','strokeWidth','rx','left','top','angle','opacity'].includes(key))o.set(key,v);
  if(o.initDimensions&&['fontSize','fontFamily','fontWeight','width','lineHeight','charSpacing'].includes(key))o.initDimensions();
  o.setCoords();canvas.requestRenderAll();snapshot();renderProps();
}
function setCrop(shape){
  const o=canvas.getActiveObject();if(!o||o.type!=='image')return;
  if(shape==='none')o.set('clipPath',null);
  else if(shape==='circle')o.set('clipPath',new fabric.Circle({radius:Math.min(o.width,o.height)/2,originX:'center',originY:'center'}));
  else o.set('clipPath',new fabric.Rect({width:o.width,height:o.height,rx:16,ry:16,originX:'center',originY:'center'}));
  o.setCoords();canvas.requestRenderAll();snapshot();renderProps();
}
function onFx(key,v){
  const o=canvas.getActiveObject();if(!o||o.type!=='image')return;
  fx[key]=v;
  const fs=[];
  if(fx.brightness)fs.push(new fabric.Image.filters.Brightness({brightness:fx.brightness/100}));
  if(fx.contrast)fs.push(new fabric.Image.filters.Contrast({contrast:fx.contrast/100}));
  if(fx.saturation)fs.push(new fabric.Image.filters.Saturation({saturation:fx.saturation/100}));
  if(fx.blur)fs.push(new fabric.Image.filters.Blur({blur:fx.blur}));
  if(fx.sharpen)fs.push(new fabric.Image.filters.Sharpen({strength:fx.sharpen}));
  if(fx.grayscale)fs.push(new fabric.Image.filters.Grayscale());
  if(fx.invert)fs.push(new fabric.Image.filters.Invert());
  if(fx.sepia)fs.push(new fabric.Image.filters.Sepia());
  o.filters=fs;o.applyFilters();canvas.requestRenderAll();
}

/* ========== 添加元素 ========== */
function addObj(o){canvas.add(o);canvas.setActiveObject(o);canvas.requestRenderAll();snapshot();refreshLayers();renderProps();}
function addText(){addObj(new fabric.Textbox('双击编辑文字',{left:100,top:100,width:260,fontSize:28,fontFamily:FONT,fontWeight:'bold',fill:'#10275C',splitByGrapheme:true,name:'新文字'}));}
function addRect(){addObj(new fabric.Rect({left:120,top:150,width:220,height:120,fill:'#2b7de9',rx:12,ry:12,name:'新矩形'}));}
function addCircle(){addObj(new fabric.Circle({left:150,top:180,radius:55,fill:'#2ec4a8',name:'新圆形'}));}
function addEllipse(){addObj(new fabric.Ellipse({left:150,top:180,rx:70,ry:44,fill:'#7a84ff',name:'新椭圆'}));}
function addTriangle(){addObj(new fabric.Triangle({left:150,top:180,width:100,height:90,fill:'#7a84ff',name:'新三角'}));}
function addLine(){addObj(new fabric.Line([100,200,320,200],{stroke:'#ff9536',strokeWidth:5,name:'新线条'}));}
function addPolygon(){addObj(new fabric.Polygon([{x:60,y:0},{x:120,y:40},{x:100,y:110},{x:20,y:110},{x:0,y:40}],{left:150,top:160,fill:'#46a2ff',name:'新多边形'}));}

/* ========== 图片体系 ========== */
function pickImg(mode){imgMode=mode;$('imgfile').click();}
function readFile(f,cb){const r=new FileReader();r.onload=()=>cb(r.result);r.readAsDataURL(f);}
$('imgfile').onchange=e=>{
  const files=[...e.target.files];
  if(!files.length)return;
  if(imgMode==='brand')loadBrandAvatar(files[0]);
  else if(imgMode==='replace')loadReplace(files[0]);
  else files.forEach(f=>loadImgFile(f,imgMode==='avatar'));
  e.target.value='';
};
function loadImgFile(f,avatar){
  readFile(f,url=>fabric.Image.fromURL(url,img=>{
    if(avatar){
      const side=Math.min(img.width,img.height),size=Math.min(280,side);
      img.set({left:120,top:120,originX:'center',originY:'center',scaleX:size/side,scaleY:size/side,
        clipPath:new fabric.Circle({radius:side/2,originX:'center',originY:'center'}),name:'圆形头像'});
    }else{
      const s=Math.min(320/img.width,320/img.height,1);
      img.set({left:120,top:120,scaleX:s,scaleY:s,name:'新图片'});
    }
    addObj(img);
  }));
}
function loadReplace(f){
  const a=canvas.getActiveObject();
  if(!a){toast('请先选中要替换的对象（点画布或左侧图层）');return;}
  const L=a.left,T=a.top,AW=(a.width||0)*(a.scaleX||1),AH=(a.height||0)*(a.scaleY||1);
  const idx=canvas.getObjects().indexOf(a);
  readFile(f,url=>fabric.Image.fromURL(url,img=>{
    const s=Math.min(AW/img.width,AH/img.height);
    img.set({left:L+AW/2,top:T+AH/2,originX:'center',originY:'center',scaleX:s,scaleY:s,name:'替换图片'});
    canvas.remove(a);
    canvas.insertAt(Math.max(0,idx),img);
    canvas.setActiveObject(img);canvas.requestRenderAll();snapshot();refreshLayers();renderProps();
    toast('已替换：'+(a.name||'对象'));
  }));
}
function loadBrandAvatar(f){
  const targets=canvas.getObjects().filter(o=>/品牌/.test(o.name||''));
  readFile(f,url=>fabric.Image.fromURL(url,img=>{
    const side=Math.min(img.width,img.height);
    img.set({left:53,top:47,originX:'center',originY:'center',scaleX:50/side,scaleY:50/side,
      clipPath:new fabric.Circle({radius:side/2,originX:'center',originY:'center'}),name:'品牌头像'});
    targets.forEach(o=>canvas.remove(o));
    canvas.add(img);canvas.setActiveObject(img);canvas.requestRenderAll();snapshot();refreshLayers();renderProps();
    toast('已把图片放进品牌位（50×50 圆形）');
  }));
}
function pasteImg(){
  const dt=window.__lastClipFiles;
  if(dt&&dt.length){loadImgFile(dt[0],false);return;}
  toast('请按 Ctrl+V 粘贴截图，或用「上传本地图片」');
}
/* 拖拽导入 */
const stage=$('stage');
stage.addEventListener('dragover',e=>{e.preventDefault();stage.classList.add('dragover');});
stage.addEventListener('dragleave',()=>stage.classList.remove('dragover'));
stage.addEventListener('drop',e=>{
  e.preventDefault();stage.classList.remove('dragover');
  const f=[...(e.dataTransfer.files||[])].find(x=>x.type.startsWith('image/'));
  if(f)loadImgFile(f,false);
});
document.addEventListener('paste',e=>{
  const files=[...(e.clipboardData?.files||[])].filter(x=>x.type.startsWith('image/'));
  if(files.length){window.__lastClipFiles=files;loadImgFile(files[0],false);e.preventDefault();}
});

/* ========== 编辑操作 ========== */
function delSel(){
  const o=canvas.getActiveObject();if(!o)return;
  if(o.type==='activeSelection')o.getObjects().forEach(x=>canvas.remove(x));
  else if(o.type==='group')o.getObjects().forEach(x=>canvas.remove(x)),canvas.remove(o);
  else canvas.remove(o);
  canvas.discardActiveObject();canvas.requestRenderAll();snapshot();refreshLayers();renderProps();
}
function dupSel(){const o=canvas.getActiveObject();if(!o)return;o.clone(c=>{c.set({left:(o.left||0)+20,top:(o.top||0)+20,name:(o.name||'对象')+' 副本'});canvas.add(c);canvas.setActiveObject(c);canvas.requestRenderAll();snapshot();refreshLayers();renderProps();});}
function copySel(){const o=canvas.getActiveObject();if(!o)return;o.clone(c=>{clipboard=c;toast('已复制，Ctrl+V 粘贴');});}
function pasteObj(){if(!clipboard)return;clipboard.clone(c=>{c.set({left:(c.left||0)+20,top:(c.top||0)+20});addObj(c);});}
function grp(){const a=canvas.getActiveObject();if(!a||a.type!=='activeSelection'){toast('请先按住 Shift 多选');return;}const g=a.toGroup();canvas.setActiveObject(g);canvas.requestRenderAll();snapshot();refreshLayers();renderProps();}
function ungrp(){const o=canvas.getActiveObject();if(!o||o.type!=='group'){toast('请先选中一个组合');return;}const a=o.toActiveSelection();canvas.setActiveObject(a);canvas.requestRenderAll();snapshot();refreshLayers();renderProps();}
function moveLayer(dir){const o=canvas.getActiveObject();if(!o)return;if(dir>0)canvas.bringObjectForward(o,true);else canvas.sendObjectBackwards(o,true);canvas.requestRenderAll();snapshot();refreshLayers();}
function front(){const o=canvas.getActiveObject();if(o){canvas.bringObjectToFront(o);canvas.requestRenderAll();snapshot();refreshLayers();}}
function back(){const o=canvas.getActiveObject();if(o){canvas.sendObjectToBack(o);canvas.requestRenderAll();snapshot();refreshLayers();}}
function undo(){if(hi<=0)return;loading=true;hi--;canvas.loadFromJSON(JSON.parse(hist[hi]),()=>{canvas.renderAll();loading=false;refreshLayers();renderProps();});}
function redo(){if(hi>=hist.length-1)return;loading=true;hi++;canvas.loadFromJSON(JSON.parse(hist[hi]),()=>{canvas.renderAll();loading=false;refreshLayers();renderProps();});}

/* ========== 对齐与分布 ========== */
function align(kind){
  const a=canvas.getActiveObject();if(!a)return;
  const arr=a.type==='activeSelection'?a.getObjects():[a];
  if(arr.length===1){
    const o=arr[0],ow=o.width*(o.scaleX||1),oh=o.height*(o.scaleY||1);
    if(kind==='hcenter')o.set('left',(W-ow)/2);
    else if(kind==='vcenter')o.set('top',(H-oh)/2);
    else if(kind==='left')o.set('left',0);
    else if(kind==='right')o.set('left',W-ow);
    else if(kind==='top')o.set('top',0);
    else if(kind==='bottom')o.set('top',H-oh);
  }else{
    const boxes=arr.map(o=>({o,l:o.left,t:o.top,r:o.left+o.width*(o.scaleX||1),b:o.top+o.height*(o.scaleY||1)}));
    if(kind==='left'){const v=Math.min(...boxes.map(b=>b.l));boxes.forEach(b=>b.o.set('left',v));}
    if(kind==='right'){const v=Math.max(...boxes.map(b=>b.r));boxes.forEach(b=>b.o.set('left',v-b.o.width*(b.o.scaleX||1)));}
    if(kind==='hcenter'){const v=(Math.min(...boxes.map(b=>b.l))+Math.max(...boxes.map(b=>b.r)))/2;boxes.forEach(b=>b.o.set('left',v-b.o.width*(b.o.scaleX||1)/2));}
    if(kind==='top'){const v=Math.min(...boxes.map(b=>b.t));boxes.forEach(b=>b.o.set('top',v));}
    if(kind==='bottom'){const v=Math.max(...boxes.map(b=>b.b));boxes.forEach(b=>b.o.set('top',v-b.o.height*(b.o.scaleY||1)));}
    if(kind==='vcenter'){const v=(Math.min(...boxes.map(b=>b.t))+Math.max(...boxes.map(b=>b.b)))/2;boxes.forEach(b=>b.o.set('top',v-b.o.height*(b.o.scaleY||1)/2));}
    if(a.type==='activeSelection')a.setCoords();
  }
  arr.forEach(o=>o.setCoords());canvas.requestRenderAll();snapshot();refreshLayers();
}
function distribute(dir){
  const a=canvas.getActiveObject();if(!a||a.type!=='activeSelection'){toast('请先按住 Shift 多选 3 个以上对象');return;}
  const arr=a.getObjects().slice();if(arr.length<3)return;
  if(dir==='h'){
    arr.sort((p,q)=>p.left-q.left);
    const first=arr[0],last=arr[arr.length-1];
    const total=(last.left+last.width*(last.scaleX||1))-first.left;
    const sum=arr.reduce((s,o)=>s+o.width*(o.scaleX||1),0);
    const gap=(total-sum)/(arr.length-1);let x=first.left;
    arr.forEach(o=>{o.set('left',x);x+=o.width*(o.scaleX||1)+gap;});
  }else{
    arr.sort((p,q)=>p.top-q.top);
    const first=arr[0],last=arr[arr.length-1];
    const total=(last.top+last.height*(last.scaleY||1))-first.top;
    const sum=arr.reduce((s,o)=>s+o.height*(o.scaleY||1),0);
    const gap=(total-sum)/(arr.length-1);let y=first.top;
    arr.forEach(o=>{o.set('top',y);y+=o.height*(o.scaleY||1)+gap;});
  }
  a.setCoords();canvas.requestRenderAll();snapshot();refreshLayers();
}

/* ========== 文件与导出 ========== */
function buildSource(){const f=canvas.toJSON();return {app:'poster-studio',version:2,name:srcName,canvas:{width:W,height:H},fabric:f};}
function download(name,content,type){const b=new Blob([content],{type});const u=URL.createObjectURL(b);const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1500);}
function saveSource(){download(srcName+'.源文件.json',JSON.stringify(buildSource(),null,2),'application/json');dirty=false;$('dot').classList.remove('dirty');$('savetxt').textContent='已保存';toast('源文件已保存');}
$('srcfile').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{loadSource(JSON.parse(r.result));toast('源文件已打开：'+srcName);}catch(err){alert('源文件解析失败：'+err.message);}};r.readAsText(f);e.target.value='';};
function renderFull(m,fmt){
  const act=canvas.getActiveObject();canvas.discardActiveObject();
  const z=canvas.getZoom();
  canvas.setZoom(1);canvas.setDimensions({width:W,height:H});canvas.requestRenderAll();
  const data=canvas.toDataURL({format:fmt==='jpg'?'jpeg':'png',quality:0.95,multiplier:m});
  canvas.setZoom(z);canvas.setDimensions({width:Math.round(W*z),height:Math.round(H*z)});
  if(act)canvas.setActiveObject(act);canvas.requestRenderAll();
  return data;
}
function exportPNG(fmt=fmt){
  fmt=fmt||'png';
  const m=parseInt($('mult').value,10);
  const data=renderFull(m,fmt);
  const ext=fmt==='jpg'?'jpg':'png';
  download(srcName+'-'+m+'x.'+ext,atob(data.split(',')[1]),fmt==='jpg'?'image/jpeg':'image/png');
  toast('已导出 '+m+'x '+ext.toUpperCase()+'（'+(W*m)+'×'+(H*m)+'）');
}
function showPreview(){
  const data=renderFull(2,'png');
  $('previewImg').src=data;
  $('maskPreview').classList.add('show');
}
function showBg(){$('maskBg').classList.add('show');}
function showHelp(){$('maskHelp').classList.add('show');}
function loadAIJson(){
  try{
    const s=JSON.parse($('aiJson').value);
    if(!s.fabric||!Array.isArray(s.fabric.objects))throw new Error('缺少 fabric.objects');
    loadSource(s);hideMask('maskAI');toast('已载入：'+(s.name||'未命名')+'（'+s.fabric.objects.length+' 个对象）');
  }catch(err){alert('源文件 JSON 解析失败：'+err.message);}
}

/* ========== 缩放 ========== */
function setZoom(v){const z=v/100;canvas.setZoom(z);canvas.setDimensions({width:Math.round(W*z),height:Math.round(H*z)});$('zoomtxt').textContent=v+'%';}

/* ========== 事件 ========== */
canvas.on({'selection:created':()=>{refreshLayers();renderProps();},'selection:updated':()=>{refreshLayers();renderProps();},'selection:cleared':()=>{refreshLayers();renderProps();},'object:modified':()=>{snapshot();}});
document.addEventListener('keydown',e=>{
  const tag=document.activeElement.tagName;
  if(/INPUT|TEXTAREA|SELECT/.test(tag))return;
  const k=e.key.toLowerCase();
  if((e.ctrlKey||e.metaKey)&&k==='z'){e.preventDefault();undo();return;}
  if((e.ctrlKey||e.metaKey)&&k==='y'){e.preventDefault();redo();return;}
  if((e.ctrlKey||e.metaKey)&&k==='c'){e.preventDefault();copySel();return;}
  if((e.ctrlKey||e.metaKey)&&k==='v'){e.preventDefault();pasteObj();return;}
  if((e.ctrlKey||e.metaKey)&&k==='d'){e.preventDefault();dupSel();return;}
  if((e.ctrlKey||e.metaKey)&&k==='g'){e.preventDefault();e.shiftKey?ungrp():grp();return;}
  if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();delSel();return;}
  if(e.key==='Escape'){document.querySelectorAll('.mask.show').forEach(x=>x.classList.remove('show'));return;}
  const o=canvas.getActiveObject();if(!o)return;
  const step=e.shiftKey?10:1;
  if(e.key==='ArrowLeft')o.set('left',o.left-step);
  else if(e.key==='ArrowRight')o.set('left',o.left+step);
  else if(e.key==='ArrowUp')o.set('top',o.top-step);
  else if(e.key==='ArrowDown')o.set('top',o.top+step);
  else return;
  e.preventDefault();o.setCoords();canvas.requestRenderAll();snapshot();
});

/* ========== 头像流程自测 ========== */
if(location.search.indexOf('avatartest=1')>=0){
  const TEST_IMG='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADAAAAAwCAYAAABXAvmHAAAA50lEQVR4nO2Z0RHDIAxDha7LsE2H6AgdoyN0lq7hcdIJ2mJwAEHfb+4s2fIlB0nH63pAGEIcQhxCHEIcQhxCHEKcyxlF8/Px8Znd7qFaKepD9s30mc2k1gZqjEc2wtHmW+tUJRBlPCINzmS+pr78a5QzTb9Gh7OZ9+rtsUK58/Q9unskIN1AHrQ+pfrrJzA7hDiEOIQ4xOoNWPAZ1ov90F8/gSUasEFrZAW6eyQwIgUr1HMl0KsJc+jss0K9UjBn/aarxcizglUOpmmFotKwhjr/2+ll/g+MghCHEIcQhxCHEIejDbTyBp1YUbvMEceyAAAAAElFTkSuQmCC';
  setTimeout(()=>{
    fabric.Image.fromURL(TEST_IMG,img=>{
      const R=[];
      try{
        const base=canvas.getObjects().length;
        const targets=canvas.getObjects().filter(o=>/品牌/.test(o.name||''));
        R.push('brand_targets='+targets.length);
        const side=Math.min(img.width,img.height);
        img.set({left:53,top:47,originX:'center',originY:'center',scaleX:50/side,scaleY:50/side,
          clipPath:new fabric.Circle({radius:side/2,originX:'center',originY:'center'}),name:'品牌头像'});
        targets.forEach(o=>canvas.remove(o));canvas.add(img);canvas.setActiveObject(img);
        canvas.requestRenderAll();snapshot();refreshLayers();renderProps();
        R.push('avatar_in='+(canvas.getObjects().some(o=>o.name==='品牌头像')?'ok':'fail'));
        R.push('circle_clip='+(img.clipPath&&img.clipPath.type==='circle'?'ok':'fail'));
        R.push('avatar_50px='+(Math.round(img.width*img.scaleX)===50?'ok':'fail'));
        onFx('brightness',20);onFx('grayscale',true);
        R.push('filters_applied='+(img.filters&&img.filters.length===2?'ok':'fail'));
        setCrop('round');
        R.push('crop_round='+(img.clipPath&&img.clipPath.type==='rect'?'ok':'fail'));
        const src=buildSource();
        const j=JSON.stringify(src);
        const obj=canvas.getObjects().find(o=>o.name==='品牌头像');
        const oj=obj.toObject();
        R.push('saved_in_source='+(oj.name==='品牌头像'&&oj.clipPath&&j.indexOf('品牌头像')>=0?'ok':'fail'));
        R.push('objects_final='+canvas.getObjects().length+'/'+base);
      }catch(err){R.push('ERROR='+err.message);}
      document.body.setAttribute('data-avatartest',R.join('|'));
      document.body.setAttribute('data-ready','1');
    });
  },900);
}

/* ========== 自测钩子 ========== */
if(location.search.indexOf('selftest=1')>=0){
  setTimeout(()=>{
    const R=[];
    try{
      const base=canvas.getObjects().length;
      R.push('objects='+base);
      const t=canvas.getObjects().find(o=>o.type==='textbox');
      const old=t.text;t.set('text','TEST');canvas.requestRenderAll();
      R.push('text_edit='+(t.text==='TEST'?'ok':'fail'));t.set('text',old);canvas.requestRenderAll();
      addRect();R.push('add='+(canvas.getObjects().length===base+1?'ok':'fail'));
      const added=canvas.getObjects()[canvas.getObjects().length-1];
      dupSel();R.push('dup='+(canvas.getObjects().length===base+2?'ok':'fail'));
      canvas.setActiveObject(added);delSel();
      const dupObj=canvas.getObjects()[canvas.getObjects().length-1];
      canvas.setActiveObject(dupObj);delSel();
      R.push('delete='+(canvas.getObjects().length===base?'ok':'fail'));
      R.push('undo_stack='+hist.length);
      const p=canvas.toDataURL({format:'png',multiplier:2});R.push('export='+(p.length>100000?'ok':'fail'));
      R.push('source='+(buildSource().fabric.objects.length===base?'ok':'fail'));
      R.push('filters='+(typeof fabric.Image.filters.Brightness==='function'&&typeof fabric.Image.filters.Sepia==='function'?'ok':'fail'));
      R.push('insertAt='+(typeof canvas.insertAt==='function'?'ok':'fail'));
      const two=canvas.getObjects().slice(0,2);
      canvas.setActiveObject(new fabric.ActiveSelection(two,{canvas:canvas}));
      grp();R.push('group='+(canvas.getActiveObject().type==='group'?'ok':'fail'));
      ungrp();R.push('ungroup='+(canvas.getActiveObject().type==='activeSelection'?'ok':'fail'));
      canvas.discardActiveObject();
    }catch(err){R.push('ERROR='+err.message);}
    document.body.setAttribute('data-selftest',R.join('|'));
    document.body.setAttribute('data-ready','1');
  },900);
}

/* ========== 启动 ========== */
loadSource(DEFAULT_SOURCE);
setZoom(72);


/* ================= 应用外壳逻辑 ================= */
const LS_CONV='posterai_convs', LS_CFG='posterai_cfg';
let convs=[], curConv=null, pendingSrc=null;
const DEFAULT_SYS='你是海报设计助手。只输出一个 JSON 对象，不要解释、不要 markdown 代码块。格式：{"app":"poster-studio","version":2,"name":"作品名","canvas":{"width":1080,"height":608},"fabric":{"version":"5.3.0","background":"#FFFFFF","objects":[...]}}。objects 是 Fabric 对象数组，每个对象含 type/left/top/width/height/fill/name 等。画布 1080x608：左上品牌位(28,22)50x50；主标题(40,92)白色70号；黄色副标(40,176)。左侧小人(45,252)。右侧白色副标卡(540,92,510,112)与四个数据卡(x=540/803,y=222/378,247x140)。底部深蓝条(0,540,1080,68)。文字对象尽量用 textbox 且 splitByGrapheme:true。用户给的课程名/文案要替换进去，主题贴合蓝桥杯课程。';

function cfg(){try{return JSON.parse(localStorage.getItem(LS_CFG))||{}}catch(e){return {}}}
function saveCfg(){
  const c={base:document.getElementById('cfgBase').value.trim(),key:document.getElementById('cfgKey').value.trim(),model:document.getElementById('cfgModel').value.trim(),sys:document.getElementById('cfgSys').value.trim()};
  localStorage.setItem(LS_CFG,JSON.stringify(c));
  document.getElementById('modelSel').value=c.key?'custom':'demo';
  hideMask('maskSettings');toast(c.key?'模型 API 已保存':'已切换演示模式');
}
function openSettings(){
  const c=cfg();
  document.getElementById('cfgBase').value=c.base||'';
  document.getElementById('cfgKey').value=c.key||'';
  document.getElementById('cfgModel').value=c.model||'';
  document.getElementById('cfgSys').value=c.sys||'';
  document.getElementById('maskSettings').classList.add('show');
}
function fillDemoCfg(){
  document.getElementById('cfgBase').value='https://api.deepseek.com/v1';
  document.getElementById('cfgModel').value='deepseek-chat';
  toast('已填入示例，API Key 需自己填');
}
function showHelpFromShell(){document.getElementById('maskHelp').classList.add('show');}

function loadConvs(){try{convs=JSON.parse(localStorage.getItem(LS_CONV))||[]}catch(e){convs=[]}}
function persistConvs(){localStorage.setItem(LS_CONV,JSON.stringify(convs));renderConvs();if(window.__syncConvs&&curConv)window.__syncConvs(curConv)}
function renderConvs(){
  const box=document.getElementById('convlist');box.innerHTML='';
  convs.forEach(c=>{
    const d=document.createElement('div');d.className='conv'+(curConv&&c.id===curConv.id?' on':'');
    d.textContent=c.title||'新对话';d.onclick=()=>openConv(c.id);box.appendChild(d);
  });
}
function newConv(){
  curConv={id:Date.now(),title:'新对话',msgs:[]};convs.unshift(curConv);persistConvs();
  document.getElementById('convTitle').textContent='新对话';
  document.getElementById('msgs').innerHTML='';document.getElementById('welcome').style.display='block';
}
function openConv(id){
  curConv=convs.find(c=>c.id===id);if(!curConv)return;
  document.getElementById('convTitle').textContent=curConv.title;
  document.getElementById('welcome').style.display='none';renderMsgs();
}
function renderMsgs(){
  const box=document.getElementById('msgs');box.innerHTML='';
  (curConv?curConv.msgs:[]).forEach(m=>box.appendChild(buildMsg(m)));
  scrollBottom();
}
function buildMsg(m){
  const d=document.createElement('div');d.className='msg '+m.role;
  const av=document.createElement('div');av.className='av';av.textContent=m.role==='user'?'我':'AI';
  const b=document.createElement('div');b.className='bubble';
  if(m.text)b.textContent=m.text;
  if(m.card){
    const c=document.createElement('div');c.className='card';
    const img=document.createElement('img');img.className='thumb';img.src=m.card.thumb;
    const body=document.createElement('div');body.className='body';
    const h=document.createElement('div');h.className='h';h.textContent=m.card.name;
    const meta=document.createElement('div');meta.className='m';meta.textContent=(m.card.objects||0)+' 个对象 · 1080×608 · 生成于 '+m.card.time;
    const acts=document.createElement('div');acts.className='acts';
    const e=document.createElement('button');e.className='pri';e.textContent='进入编辑';e.onclick=()=>enterEditor(m.card.src,m.card.name);
    const x=document.createElement('button');x.textContent='直接导出 PNG';x.onclick=()=>directExport(m.card.src,m.card.name);
    acts.append(e,x);body.append(h,meta,acts);c.append(img,body);b.appendChild(c);
  }
  d.append(av,b);return d;
}
function scrollBottom(){const w=document.getElementById('chatwrap');setTimeout(()=>w.scrollTop=w.scrollHeight,50)}
function useChip(el){document.getElementById('chatInput').value=el.textContent;document.getElementById('chatInput').focus()}

function addMsg(role,text,card){
  if(!curConv)newConv();
  const m={role,text};if(card)m.card=card;
  curConv.msgs.push(m);
  if(role==='user'&&curConv.msgs.length===1){curConv.title=text.slice(0,18);document.getElementById('convTitle').textContent=curConv.title;persistConvs();}
  else persistConvs();
  document.getElementById('welcome').style.display='none';
  document.getElementById('msgs').appendChild(buildMsg(m));scrollBottom();
}

async function sendChat(){
  const inp=document.getElementById('chatInput');const text=inp.value.trim();if(!text)return;
  inp.value='';addMsg('user',text);
  const box=document.getElementById('msgs');
  const wait=document.createElement('div');wait.className='msg ai';wait.innerHTML='<div class="av">AI</div><div class="bubble"><span class="loading">正在生成源文件并渲染效果展示…</span></div>';
  box.appendChild(wait);scrollBottom();
  let src;
  try{
    const c=cfg();
    if(window.__modelReady)src=await callModel(text,c);
    else src=await demoGenerate(text);
  }catch(err){
    wait.querySelector('.loading').textContent='调用失败：'+err.message+'（可改用演示模式走通流程）';return;
  }
  wait.remove();
  const srcj=JSON.stringify(src);
  const thumb=await renderThumb(src);
  const card={name:src.name||'AI 海报',objects:(src.fabric&&src.fabric.objects||[]).length,time:new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'}),src:srcj,thumb:thumb};
  addMsg('ai','已生成。满意可直接导出，要改点「进入编辑」。',card);
}

async function callModel(prompt,c){
  if(window.__apiGenerate)return await window.__apiGenerate(prompt);
  const sys=c.sys||DEFAULT_SYS;
  const resp=await fetch(c.base.replace(/\/$/,'')+'/chat/completions',{
    method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+c.key},
    body:JSON.stringify({model:c.model,messages:[{role:'system',content:sys},{role:'user',content:prompt}],temperature:0.6})
  });
  if(!resp.ok)throw new Error('HTTP '+resp.status+' '+ (await resp.text()).slice(0,120));
  const data=await resp.json();
  let txt=data.choices[0].message.content.trim();
  txt=txt.replace(/^```(?:json)?\s*/,'').replace(/\s*```$/,'');
  const obj=JSON.parse(txt);
  if(!obj.fabric||!Array.isArray(obj.fabric.objects))throw new Error('模型未返回合法源文件');
  return obj;
}

async function demoGenerate(prompt){
  // 演示模式：用当前默认源文件改标题，走通全流程（不联网、不消耗积分）
  const src=JSON.parse(JSON.stringify(DEFAULT_SOURCE));
  let title='Java 组';
  if(/智能体/i.test(prompt))title='智能体开发';
  else if(/Python/i.test(prompt))title='Python 组';
  else if(/蓝桥杯/i.test(prompt))title='Java 组';
  src.name='演示-'+(prompt.slice(0,10)||'海报');
  src.fabric.objects.forEach(o=>{
    if(o.name==='主标题')o.text=title;
    if(o.name==='主标题黄')o.text='从零到国奖';
  });
  await new Promise(r=>setTimeout(r,420));
  return src;
}

function renderThumb(src){
  return new Promise(resolve=>{
    let done=false;
    const finish=v=>{if(done)return;done=true;resolve(v);};
    setTimeout(()=>finish(''),6000);
    try{
      const el=document.createElement('canvas');
      el.style.cssText='position:fixed;left:-9999px;top:-9999px';
      document.body.appendChild(el);
      const c=new fabric.Canvas(el,{width:1080,height:608,backgroundColor:'#fff'});
      c.loadFromJSON(src.fabric,()=>{
        try{
          c.renderAll();
          const url=c.toDataURL({format:'png',multiplier:0.5});
          c.dispose();el.remove();finish(url);
        }catch(e){try{c.dispose()}catch(_){}el.remove();finish('');}
      });
    }catch(e){finish('');}
  });
}

/* ---- 视图切换 ---- */
function enterEditor(srcJson,name){
  pendingSrc=srcJson;
  document.getElementById('editorView').classList.add('on');
  document.getElementById('editingName').textContent='正在编辑：'+(name||'AI 海报');
  setTimeout(()=>{
    try{
      loadSource(JSON.parse(srcJson));
      // 编辑器初始化时处于隐藏状态，画布尺寸需重新按当前缩放设置一次
      setZoom(document.getElementById('zoom').value);
      canvas.requestRenderAll();
      toast('已进入编辑，可改任何元素');
    }catch(e){alert('源文件载入失败：'+e.message);}
  },120);
}
function backToChat(){document.getElementById('editorView').classList.remove('on')}
function directExport(srcJson,name){
  const s=JSON.parse(srcJson);
  const el=document.createElement('canvas');
  el.style.cssText='position:fixed;left:-9999px;top:-9999px';
  document.body.appendChild(el);
  const c=new fabric.Canvas(el,{width:1080,height:608,backgroundColor:'#fff'});
  c.loadFromJSON(s.fabric,()=>{
    c.renderAll();
    const png=c.toDataURL({format:'png',multiplier:2});
    const a=document.createElement('a');a.href=png;a.download=(name||'海报')+'-2x.png';a.click();
    c.dispose();el.remove();toast('已直接导出 2x PNG');
  });
}

/* ---- 启动 ---- */
loadConvs();newConv();
document.getElementById('modelSel').value=cfg().key?'custom':'demo';
document.getElementById('modelSel').onchange=e=>{
  if(e.target.value==='demo'){const c=cfg();c.key='';localStorage.setItem(LS_CFG,JSON.stringify(c));toast('已切到演示模式');}
  else openSettings();
};

/* ---- 真实生成链路自测 ---- */
if(location.search.indexOf('gentest=1')>=0){
  setTimeout(()=>{
    document.getElementById('chatInput').value='做一张蓝桥杯 Java 组课程海报';
    sendChat().then(()=>{
      setTimeout(()=>{
        const R=[];
        const cards=document.querySelectorAll('.card');
        R.push('card='+(cards.length===1?'ok':'fail('+cards.length+')'));
        if(cards.length){
          const img=cards[0].querySelector('img');
          R.push('thumb='+(img&&img.src.length>1000?'ok':'fail('+(img?img.src.length:0)+')'));
          R.push('name='+(cards[0].querySelector('.h').textContent||'none'));
          R.push('msg_finished='+(document.body.innerHTML.indexOf('正在生成源文件')<0?'ok':'pending'));
        }
        document.body.setAttribute('data-gentest',R.join('|'));
        document.body.setAttribute('data-ready','1');
      },600);
    }).catch(e=>{document.body.setAttribute('data-gentest','ERR='+e.message);document.body.setAttribute('data-ready','1');});
  },900);
}

/* ---- 应用自测 ---- */
if(location.search.indexOf('apptest=1')>=0){
  setTimeout(()=>{
    const R=[];
    R.push('shell='+(document.getElementById('shell')?'ok':'fail'));
    R.push('editor_dom='+(document.getElementById('app')?'ok':'fail'));
    R.push('fabric='+(typeof fabric.Canvas==='function'?'ok':'fail'));
    R.push('settings='+(document.getElementById('maskSettings')?'ok':'fail'));
    R.push('convs='+(typeof newConv==='function'?'ok':'fail'));
    R.push('send='+(typeof sendChat==='function'?'ok':'fail'));
    R.push('thumb='+(typeof renderThumb==='function'?'ok':'fail'));
    R.push('enter='+(typeof enterEditor==='function'?'ok':'fail'));
    R.push('export='+(typeof directExport==='function'?'ok':'fail'));
    // 直接构造一张卡片验证 DOM 渲染与视图切换，不依赖网络/异步
    const src=JSON.parse(JSON.stringify(DEFAULT_SOURCE));
    const card={name:'测试海报',objects:src.fabric.objects.length,time:'10:00',src:JSON.stringify(src),thumb:''};
    addMsg('user','测试需求');
    addMsg('ai','已生成。',card);
    R.push('card='+(document.querySelectorAll('.card').length===1?'ok':'fail'));
    const enterBtn=Array.from(document.querySelectorAll('.card button')).find(b=>b.textContent==='进入编辑');
    R.push('enter_btn='+(enterBtn?'ok':'fail'));
    if(enterBtn)enterBtn.click();
    setTimeout(()=>{
      R.push('editor_on='+(document.getElementById('editorView').classList.contains('on')?'ok':'fail'));
      document.body.setAttribute('data-apptest',R.join('|'));
      document.body.setAttribute('data-ready','1');
    },400);
  },900);
}

/* ---- 兼容别名：原单文件设置弹窗的「保存」按钮写的是 saveSettings，
       但函数实际叫 saveCfg，属于历史 bug，这里补别名让按钮真正可用 ---- */
function saveSettings() { saveCfg() }

/* ---- 挂到全局：原单文件里这些函数本就是全局的，内联 onclick 依赖它们 ---- */
Object.assign(window, {
  addCircle,
  addEllipse,
  addLine,
  addPolygon,
  addRect,
  addText,
  addTriangle,
  align,
  back,
  backToChat,
  buildSource,
  canvas,
  copySel,
  delSel,
  distribute,
  dupSel,
  exportPNG,
  fillDemoCfg,
  front,
  grp,
  hideMask,
  loadAIJson,
  moveLayer,
  newConv,
  openSettings,
  pasteImg,
  pasteObj,
  pickImg,
  railGo,
  redo,
  saveSettings,
  saveSource,
  sendChat,
  setZoom,
  showBg,
  showHelp,
  showHelpFromShell,
  showPreview,
  snapshot,
  switchTab,
  toggleMenu,
  undo,
  ungrp,
  useChip
, canvas
});

return { canvas, buildSource, loadSource, exportPNG, renderThumb, demoGenerate, sendChat,
  setName(n){ srcName = String(n || '未命名海报').slice(0, 120); },
  loadRemoteConvs(remote){
    convs=(remote||[]).map(c=>({id:c.id,title:c.title,msgs:c.messages||[]}));
    curConv=convs[0]||null;
    if(curConv){document.getElementById('convTitle').textContent=curConv.title;
      document.getElementById('welcome').style.display='none';renderMsgs();}
    else newConv();
    renderConvs();
  },
  currentSource(){ try{return pendingSrc?JSON.parse(pendingSrc):buildSource()}catch(e){return null} },
  currentName(){ return document.getElementById('editingName')?.textContent?.replace('正在编辑：','')||'未命名海报' }
};
}
