const page=await figma.getNodeByIdAsync('2:30');if(!page||page.type!=='PAGE')throw Error('Component page missing');await figma.setCurrentPageAsync(page);
const P=c=>[{type:'SOLID',color:typeof c==='string'?figma.util.rgb(c):c}];
const V=id=>$fig.getVar(id), brand=V('VariableID:2:23'),ink=V('VariableID:2:24'),surface=V('VariableID:2:19'),text=V('VariableID:2:21'),muted=V('VariableID:2:22'),edge=V('VariableID:2:25'),gap=V('VariableID:2:14'),pad=V('VariableID:2:15');
const primitive=$fig.getVarCollection('VariableCollectionId:2:2');
const radii={};for(const [k,v]of [['A',8],['B',16],['C',12]])radii[k]=k==='C'?V('VariableID:2:17'):primitive.numVar({name:'radius/'+k,values:{Value:v},scopes:['CORNER_RADIUS'],codeSyntax:{WEB:'var(--explore-radius-'+k.toLowerCase()+')'}});
const labelStyle=$fig.textStyle({name:'Explore / Control',fontName:{family:'Manrope',style:'SemiBold'},fontSize:14,lineHeight:{unit:'PIXELS',value:20}});
const headingStyle=$fig.textStyle({name:'Explore / Plate title',fontName:{family:'Manrope',style:'Bold'},fontSize:24,lineHeight:{unit:'PIXELS',value:32}});
const bodyStyle=$fig.getStyle('S:4aec5ae46962bfe13152cdd2b94680cbb5a871b9,');
const icon={};let ii=0;for(const [name,svg]of Object.entries(ICONS)){icon[name]=$fig.svgComponent(svg,{name:'Explore / Functional / '+name,x:3000+(ii%8)*72,y:Math.floor(ii/8)*72,width:24,height:24});ii++;}
const buttonSets={},buttonVariants={},toGrid=[];
for(const family of ['A','B','C']){buttonVariants[family]={};const variants=[];
 for(const role of ['Primary','Secondary','Tertiary'])for(const state of ['Default','Hover','Pressed','Focus','Disabled','Loading']){
  const primary=role==='Primary',disabled=state==='Disabled',focus=state==='Focus';
  const fill=disabled?'#E2E6DC':primary?brand:state==='Hover'?'#EDF1E5':surface;
  const front=disabled?'#526057':primary?ink:text;
  const b=$fig.component({name:`Role=${role}, State=${state}`,layoutMode:'HORIZONTAL',layoutSizingHorizontal:'HUG',layoutSizingVertical:'FIXED',height:family==='A'?44:48,paddingLeft:pad,paddingRight:pad,paddingTop:12,paddingBottom:12,itemSpacing:gap,counterAxisAlignItems:'CENTER',primaryAxisAlignItems:'CENTER',cornerRadius:radii[family],fills:P(fill),strokes:focus?P('#17201B'):role==='Tertiary'?[]:P(primary?'#738C19':edge),strokeWeight:focus?2:1,effects:family==='B'&&primary&&!disabled?[{type:'DROP_SHADOW',color:figma.util.rgba('#647C1B'),offset:{x:0,y:state==='Pressed'?1:4},radius:0,spread:0,visible:true,blendMode:'NORMAL'}]:family==='C'&&primary&&!disabled?[{type:'DROP_SHADOW',color:figma.util.rgba('#647C1B'),offset:{x:0,y:state==='Pressed'?0:2},radius:0,spread:0,visible:true,blendMode:'NORMAL'}]:[]},[
   $fig.text({name:'Label',characters:state==='Loading'?'Tekshirilmoqda…':'Davom etish',textStyle:labelStyle,fills:P(front)}).textProp('Label').booleanProp('Show label'),
   $fig.instance(icon[state==='Loading'?'RotateCcw':'ArrowRight'],{name:'Action icon',width:20,height:20}).instanceSwapProp('Icon').booleanProp('Show icon')
  ]);variants.push(b);buttonVariants[family][role+'/'+state]=b;
 }
 const set=$fig.variants({name:'Explore / '+family+' / Button'},variants);buttonSets[family]=set;toGrid.push({set,cols:6,x:3000,y:400+(['A','B','C'].indexOf(family))*320});
}
// Refining the previously rejected shallow Journey graphics: original layered vector faces,
// no paid generation, no copied competitor assets, no 3D API dependency.
function shellSVG(family,state){const current=state==='Current',done=state==='Practiced',locked=state==='Locked';const face=current?'#C6F432':locked?'#D8DED7':done?'#DCE9C8':'#F8FAF2',left=locked?'#9BA79B':current?'#88A926':'#91A386',right=locked?'#7D8C7F':current?'#5D791B':'#657A5F',inset=current?'#DDFC77':locked?'#E5EAE3':'#FFFFFF';
 let geom='';if(family==='A')geom=`<path d="M18 23L76 13L94 25V64L36 76L18 64Z" fill="${right}"/><path d="M18 23L36 37V76L18 64Z" fill="${left}"/><path d="M18 23L76 13L94 25L36 37Z" fill="${face}" stroke="#516345"/><path d="M29 24L74 17L84 25L38 32Z" fill="${inset}"/><path d="M37 41L86 31V56L37 66Z" fill="${face}"/>`;
 else if(family==='B')geom=`<path d="M18 28Q18 10 37 10H76Q96 10 96 30V57Q96 76 76 79H37Q17 78 17 59Z" fill="${right}"/><path d="M17 26Q17 8 37 8H75Q96 8 96 28V49Q96 67 76 70H37Q17 69 17 51Z" fill="${face}" stroke="#61754F"/><path d="M25 27Q25 16 39 16H73Q88 16 88 29V46Q88 59 74 61H39Q25 60 25 47Z" fill="${inset}"/><path d="M28 23Q32 17 40 18H73" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>`;
 else geom=`<path d="M10 31L39 11H77L106 31V49L77 72H39L10 50Z" fill="${right}"/><path d="M10 31L39 50H77L106 31V49L77 72H39L10 50Z" fill="${left}"/><path d="M39 50H77V72H39Z" fill="${right}"/><path d="M10 31L39 10H77L106 31L77 54H39Z" fill="${face}" stroke="#5C713D" stroke-width="1.2"/><path d="M20 31L42 17H73L96 31L74 46H42Z" fill="${inset}" stroke="#FFFFFF"/><path d="M18 31L40 14H76" stroke="#FFFFFF" stroke-width="2" fill="none"/>`;
 return `<svg xmlns="http://www.w3.org/2000/svg" width="116" height="88" viewBox="0 0 116 88"><ellipse cx="58" cy="77" rx="42" ry="6" fill="#17201B" opacity=".12"/>${geom}</svg>`;
}
const carrier={},nodes={},nodeVariants={};
for(const family of ['A','B','C']){carrier[family]={};nodeVariants[family]={};let s=0;
 for(const state of ['Available','Current','Practiced','Locked']){carrier[family][state]=$fig.svgComponent(shellSVG(family,state),{name:`Explore / ${family} / Material / ${state}`,x:3000+s*160,y:1460+['A','B','C'].indexOf(family)*140,width:116,height:88});s++;}
 const variants=[];
 for(const type of ['Theory','Quiz','Coding','Practice','Project'])for(const state of ['Available','Current','Practiced','Locked']){
  const mark={Theory:'BookOpen',Quiz:'CircleHelp',Coding:'Code2',Practice:'RotateCcw',Project:'FolderCode'}[type];
  const glyph=state==='Locked'?'LockKeyhole':mark;
  const b=$fig.component({name:`Activity=${type}, Progress=${state}`,width:120,height:104,fills:[],clipsContent:false},[
   $fig.instance(carrier[family][state],{name:'Sculpted material',x:2,y:4}),
   $fig.instance(icon[glyph],{name:'Activity engraving',x:family==='A'?48:48,y:family==='A'?36:25,width:24,height:24}),
   ...(state==='Current'?[$fig.ellipse({name:'Current indicator',x:53,y:91,width:10,height:4,fills:P(brand)})]:[]),
   ...(state==='Practiced'?[$fig.instance(icon.Check,{name:'Practice complete — not mastery',x:84,y:65,width:18,height:18})]:[])
  ]);variants.push(b);nodeVariants[family][type+'/'+state]=b;
 }
 const set=$fig.variants({name:'Explore / '+family+' / Journey node'},variants);nodes[family]=set;toGrid.push({set,cols:4,x:4200+['A','B','C'].indexOf(family)*620,y:0});
}
await $fig.done();
// Adapted measured-grid pattern from the installed createComponentWithVariants helper.
for(const {set,cols,x,y}of toGrid){const cs=set.node;if(!cs||!('children'in cs))throw Error('Variant set missing');const w=Math.max(...cs.children.map(c=>c.width)),h=Math.max(...cs.children.map(c=>c.height));cs.children.forEach((c,i)=>{c.x=24+(i%cols)*(w+24);c.y=24+Math.floor(i/cols)*(h+24);});cs.resizeWithoutConstraints(cols*(w+24)+24,Math.ceil(cs.children.length/cols)*(h+24)+24);cs.x=x;cs.y=y;}
const title=(s,size=24)=>$fig.text({characters:s,fontName:{family:'Manrope',style:'Bold'},fontSize:size,lineHeight:{unit:'PIXELS',value:size+10},fills:P(text)});
const copy=s=>$fig.text({characters:s,textStyle:bodyStyle,fills:P(muted),layoutSizingHorizontal:'FILL'});
const plates={};
for(const family of ['A','B','C']){
 const rows=[];const states=['Default','Hover','Pressed','Focus','Disabled','Loading'];
 rows.push($fig.autoLayout({name:'Primary interaction states',itemSpacing:24,fills:[]},states.map(state=>$fig.autoLayout({name:state,layoutMode:'VERTICAL',itemSpacing:12,fills:[]},[$fig.text({characters:state,fontName:{family:'IBM Plex Mono',style:'Regular'},fontSize:11,fills:P(muted)}),$fig.instance(buttonVariants[family]['Primary/'+state],{props:{Label:state==='Loading'?'Checking…':'Continue'}})]))));
 const roles=[['Primary','Start'],['Primary','Continue'],['Secondary','Run Code · unavailable'],['Primary','Check Answer'],['Secondary','Hint'],['Secondary','Retry'],['Tertiary','Cancel'],['Secondary','Learn']];
 for(let r=0;r<2;r++)rows.push($fig.autoLayout({name:'Action roles '+r,itemSpacing:16,fills:[]},roles.slice(r*4,r*4+4).map(([role,label])=>$fig.instance(buttonVariants[family][role+'/'+(label.startsWith('Run')?'Disabled':'Default')],{props:{Label:label}}))));
 rows.push($fig.autoLayout({name:'Secondary and tertiary states',itemSpacing:24,fills:[]},['Secondary','Tertiary'].flatMap(role=>['Default','Hover','Pressed','Focus'].map(state=>$fig.instance(buttonVariants[family][role+'/'+state],{props:{Label:role}})))));
 rows.push($fig.autoLayout({name:'Icon and navigation',itemSpacing:24,fills:[]},[$fig.instance(buttonVariants[family]['Secondary/Default'],{name:'Icon button / Close',props:{'Show label':false,Icon:icon.X.node.id}}),$fig.instance(buttonVariants[family]['Secondary/Focus'],{name:'Navigation button',props:{Label:'O‘rganish',Icon:icon.BookOpen.node.id}})]));
 const plate=$fig.autoLayout({name:`${family} / Button family / Unapproved`,x:0,y:['A','B','C'].indexOf(family)*760,width:1680,layoutSizingHorizontal:'FIXED',layoutMode:'VERTICAL',paddingTop:40,paddingBottom:40,paddingLeft:40,paddingRight:40,itemSpacing:24,fills:P(surface)},[title(`${family} / ${family==='A'?'Precision edge':family==='B'?'Tactile enamel':'Shared instrument'}`),copy('Native component instances · all labels editable · Python execution remains unavailable'),...rows]);plates['buttons'+family]=plate;
 const specimens=[];for(const [i,key]of ['Theory/Available','Quiz/Available','Coding/Current','Practice/Practiced','Project/Locked'].entries())specimens.push($fig.autoLayout({name:key,layoutMode:'VERTICAL',itemSpacing:12,fills:[],counterAxisAlignItems:'CENTER'},[$fig.instance(nodeVariants[family][key]),$fig.text({characters:key,fontName:{family:'IBM Plex Mono',style:'Regular'},fontSize:11,fills:P(text)})]));
 const np=$fig.autoLayout({name:`${family} / Node material and activity study`,x:0,y:2400+['A','B','C'].indexOf(family)*480,width:1120,layoutSizingHorizontal:'FIXED',layoutMode:'VERTICAL',paddingTop:40,paddingBottom:40,paddingLeft:40,paddingRight:40,itemSpacing:24,fills:P(surface)},[title(`${family} / Original Journey material`),copy('Layered editable vectors and nested functional glyph instances. Completed practice ≠ verified mastery.'),$fig.autoLayout({name:'Actual-size activity specimens',itemSpacing:40,fills:[]},specimens)]);plates['nodes'+family]=np;
}
await $fig.done();
return {icons:Object.fromEntries(Object.entries(icon).map(([k,v])=>[k,v.node.id])),buttons:Object.fromEntries(Object.entries(buttonVariants).map(([f,m])=>[f,Object.fromEntries(Object.entries(m).map(([k,v])=>[k,v.node.id]))])),buttonSets:Object.fromEntries(Object.entries(buttonSets).map(([k,v])=>[k,{id:v.node.id,count:v.node.children.length}])),nodes:Object.fromEntries(Object.entries(nodeVariants).map(([f,m])=>[f,Object.fromEntries(Object.entries(m).map(([k,v])=>[k,v.node.id]))])),nodeSets:Object.fromEntries(Object.entries(nodes).map(([k,v])=>[k,{id:v.node.id,count:v.node.children.length}])),plates:Object.fromEntries(Object.entries(plates).map(([k,v])=>[k,{id:v.node.id,width:v.node.width,height:v.node.height}])),styles:{label:labelStyle.id,plateTitle:headingStyle.id},variables:Object.fromEntries(Object.entries(radii).map(([k,v])=>[k,v.id]))};
