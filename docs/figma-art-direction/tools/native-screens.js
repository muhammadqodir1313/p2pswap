const page=await figma.getNodeByIdAsync('2:29');if(!page||page.type!=='PAGE')throw Error('Concept page missing');await figma.setCurrentPageAsync(page);
const P=c=>[{type:'SOLID',color:typeof c==='string'?figma.util.rgb(c):c}];
const ink='#17201B',lime=$fig.getVar('VariableID:2:23'),baseInk=$fig.getVar('VariableID:2:4');
const fonts={A:'IBM Plex Sans',B:'Manrope',C:'Manrope'};
function T(s,size=16,color=ink,weight='Regular',extra={}){return $fig.text({name:s.slice(0,64),characters:s,fontName:{family:CURRENT_FONT,style:weight},fontSize:size,lineHeight:{unit:'PIXELS',value:Math.round(size*1.4)},fills:P(color),...extra});}
function H(name,children,extra={}){return $fig.autoLayout({name,layoutMode:'HORIZONTAL',itemSpacing:12,fills:[],counterAxisAlignItems:'CENTER',...extra},children);}
function Q(name,children,extra={}){return $fig.autoLayout({name,layoutMode:'VERTICAL',itemSpacing:12,fills:[],...extra},children);}
function button(f,label,secondary=false,extra={}){return $fig.instance(DATA.buttons[f][(secondary?'Secondary':'Primary')+'/Default'],{name:'Action / '+label,props:{Label:label},...extra});}
function icon(n,size=20){return $fig.instance(DATA.icons[n],{name:'Icon / '+n,width:size,height:size});}
let CURRENT_FONT='Manrope';
const navs={};for(const dark of [false,true])for(const selected of [false,true]){
 const n=$fig.component({name:`Theme=${dark?'Dark':'Light'}, Selected=${selected?'Yes':'No'}`,layoutMode:'HORIZONTAL',layoutSizingHorizontal:'FIXED',width:184,layoutSizingVertical:'FIXED',height:48,paddingLeft:14,paddingRight:14,itemSpacing:12,counterAxisAlignItems:'CENTER',cornerRadius:10,fills:P(selected?(dark?'#303C20':'#EDF4DA'):(dark?'#121A15':'#FFFFFF')),strokes:[],},[icon('BookOpen').instanceSwapProp('Icon'),T('O‘rganish',14,dark?'#F4F7F2':ink,'SemiBold').textProp('Label')]);navs[`${dark}/${selected}`]=n;
}
const navSet=$fig.variants({name:'Explore / Shared navigation'},Object.values(navs));
await $fig.done();navSet.node.children.forEach((n,i)=>{n.x=24+(i%2)*220;n.y=24+Math.floor(i/2)*80;});navSet.node.resizeWithoutConstraints(460,200);navSet.node.x=5200;navSet.node.y=3000;
function sidebar(dark=false,core=false){const color=dark?'#F4F7F2':ink;return Q('Application navigation',[
 H('PeerSwap identity',[Q('Monogram',[T('ps',20,baseInk,'Bold')],{width:36,height:36,counterAxisAlignItems:'CENTER',primaryAxisAlignItems:'CENTER',cornerRadius:11,fills:P(lime)}),T('PeerSwap',20,color,'Bold')],{paddingBottom:28}),
 T('BILIM ALMASHISH',10,dark?'#B8C3BB':'#526057','Medium'),
 ...[['House','Bosh sahifa'],['Search','Hamkorlar'],['MessagesSquare','Chatlar'],['BookOpen','O‘rganish'],['CalendarDays','Taqvim']].map(([i,l])=>$fig.instance(navs[`${dark}/${core?i==='Search':i==='BookOpen'}`],{props:{Label:l,Icon:DATA.icons[i]}})),
 $fig.frame({name:'Navigation spacer',width:1,height:330,fills:[]}),
 H('Account',[icon('UserRound'),T('Profil',14,color)],{paddingLeft:14}),
 T('Bilim ikki tomonga oqadi.',12,dark?'#B8C3BB':'#526057','Regular',{width:180,textAutoResize:'HEIGHT'})
 ],{width:216,height:900,layoutSizingHorizontal:'FIXED',layoutSizingVertical:'FIXED',paddingTop:32,paddingBottom:24,paddingLeft:16,paddingRight:16,itemSpacing:12,fills:P(dark?'#121A15':'#FFFFFF')});}
const screens={},targets={};
function preview(f,mobile,dark){const text=dark?'#F4F7F2':ink;return Q('Compact preview / py-variables',[
 H('Type and close',[T('PYTHON DARS',10,dark?'#C6F432':'#34520D','Medium'),$fig.frame({name:'Spacer',width:mobile?116:91,height:1,fills:[]}),$fig.instance(DATA.buttons[f]['Tertiary/Default'],{name:'Close preview',props:{'Show label':false,Icon:DATA.icons.X},width:44})],{itemSpacing:8}),
 T('O‘zgaruvchilar',mobile?18:20,text,'Bold'),T('va qayta tayinlash',mobile?14:16,dark?'#B8C3BB':'#526057'),button(f,'Davom etish')
 ],{width:mobile?326:260,layoutSizingHorizontal:'FIXED',paddingTop:12,paddingBottom:20,paddingLeft:20,paddingRight:20,itemSpacing:6,cornerRadius:f==='B'?20:14,fills:P(dark?'#26312A':'#FFFFFF'),strokes:P(dark?'#87988A':'#AEB8A4'),strokeWeight:1,effects:[{type:'DROP_SHADOW',color:figma.util.rgba('#17201B24'),offset:{x:0,y:8},radius:24,spread:0,visible:true,blendMode:'NORMAL'}]});}
function journey(f,mobile=false){CURRENT_FONT=fonts[f];const dark=f==='B',fg=dark?'#F4F7F2':ink,muted=dark?'#B8C3BB':'#526057',bg=dark?'#0D1712':f==='A'?'#F4F5F7':'#F5F6F0';
 const nodeKeys=['Theory/Practiced','Quiz/Practiced','Coding/Current','Theory/Available'];
 const positions=mobile?[[84,12],[146,124],[92,236],[152,368]]:f==='A'?[[190,12],[250,124],[190,236],[250,348]]:f==='B'?[[180,16],[350,136],[260,258],[420,388]]:[[180,16],[300,128],[220,240],[340,352]];
 const graphW=mobile?358:f==='B'?1040:780,graphH=mobile?620:560;
 const centers=positions.map(([x,y])=>[x+60,y+48]);let path=`M${centers[0][0]} ${centers[0][1]}`;for(let i=1;i<centers.length;i++){const a=centers[i-1],b=centers[i];path+=` C${a[0]} ${a[1]+60},${b[0]} ${b[1]-60},${b[0]} ${b[1]}`;}
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${graphW}" height="${graphH}" viewBox="0 0 ${graphW} ${graphH}"><path d="${path}" fill="none" stroke="${dark?'#4A624C':'#C4CCBC'}" stroke-width="${f==='B'?8:4}" stroke-linecap="round"/><path d="M${centers[0][0]} ${centers[0][1]} C${centers[0][0]} ${centers[0][1]+60},${centers[1][0]} ${centers[1][1]-60},${centers[1][0]} ${centers[1][1]}" fill="none" stroke="${dark?'#9CB971':'#759344'}" stroke-width="${f==='B'?8:4}" stroke-linecap="round"/></svg>`;
 const nodePlans=positions.map(([x,y],i)=>$fig.instance(DATA.nodes[f][nodeKeys[i]],{name:['py-basics / Practiced','py-print / Practiced','py-variables / Current','py-types / Available'][i],x,y}));
 const selected=preview(f,mobile,dark);selected.set({x:mobile?16:f==='A'?400:f==='B'?570:430,y:mobile?340:f==='A'?232:250});
 const graph=$fig.frame({name:'Continuous Python path / fixed node geometry',width:graphW,height:graphH,fills:[],clipsContent:false},[
  $fig.svg(svg,{name:'Continuous sequence / existing curriculum',x:0,y:0}),...nodePlans,
  T('01',11,muted,'Medium',{x:mobile?49:positions[0][0]-45,y:positions[0][1]+36}),T('02',11,muted,'Medium',{x:positions[1][0]+126,y:positions[1][1]+36}),
  selected,T('2 dars mashq qilingan · bu qurilmada',12,muted,'Regular',{x:mobile?32:120,y:mobile?570:485}),
  ...(mobile?[]:[H('Next chapter landmark',[icon('Code2',28),Q('Chapter context',[T('KEYINGI BOB',10,muted,'Medium'),T('Ma’lumotlar bilan ishlash',16,fg,'SemiBold')])],{x:f==='B'?620:420,y:445,paddingTop:16,paddingBottom:16,paddingLeft:16,paddingRight:16,cornerRadius:12,fills:P(dark?'#18281D':'#EDF0E6')})])
 ]);
 const progress=H('Five chapter segments',Array.from({length:5},(_,i)=>$fig.rectangle({name:`Chapter ${i+1} / ${i===0?'current':'later'}`,width:mobile?55:68,height:4,cornerRadius:2,fills:P(i===0?lime:dark?'#4A624C':'#D8DDD0')})),{itemSpacing:6});
 const courseHeader=Q('Python chapter header',[H('Course breadcrumb',[T('PYTHON',11,dark?'#C6F432':'#34520D','SemiBold'),T('01 / 05',11,muted)]),T(mobile?'Python bilan boshlash':'Python bilan boshlash',mobile?24:f==='B'?36:32,fg,'Bold'),H('Practice and chapter context',[T('2 / 20 · lokal mashq',13,muted),...(mobile?[]:[T('•',13,muted),T('5 bob',13,muted)])]),progress],{itemSpacing:10});
 const outline=Q('Course information',[
 T('Kurs mazmuni',18,fg,'Bold'),T('20 dars · 5 bob',13,muted),
 ...['Python bilan boshlash','Ma’lumotlar bilan ishlash','Shartli qarorlar','Takrorlash va to‘plamlar','Funksiyalar va loyiha'].map((s,i)=>H('Chapter '+i,[T(String(i+1).padStart(2,'0'),11,muted),T(s,13,fg,i===0?'SemiBold':'Regular',{width:170,textAutoResize:'HEIGHT'})],{paddingTop:12,paddingBottom:12})),
 T('Mini-loyiha',14,fg,'SemiBold'),H('Project gate',[icon('LockKeyhole',18),T('Avval py-combine darsini\nmashq qiling.',12,muted,'Regular',{width:180,textAutoResize:'HEIGHT'})]),T('Mashq yakuni verified\nmastery hisoblanmaydi.',12,muted,'Regular',{width:210,textAutoResize:'HEIGHT'})
 ],{width:248,layoutSizingHorizontal:'FIXED',paddingTop:24,paddingBottom:24,paddingLeft:20,paddingRight:20,itemSpacing:8,cornerRadius:16,fills:P(dark?'#18281D':'#FFFFFF')});
 let root;
 if(mobile){const dock=H('Mobile navigation',[['House','Bosh sahifa'],['Search','Hamkorlar'],['BookOpen','O‘rganish'],['UserRound','Profil']].map(([i,label])=>Q('Navigate / '+label,[icon(i,22),T(label,10,i==='BookOpen'?(dark?'#C6F432':'#34520D'):muted,i==='BookOpen'?'Bold':'Regular')],{width:80,counterAxisAlignItems:'CENTER',itemSpacing:3})),{width:390,height:64,layoutSizingHorizontal:'FIXED',layoutSizingVertical:'FIXED',paddingLeft:23,paddingRight:23,primaryAxisAlignItems:'SPACE_BETWEEN',fills:P(dark?'#121A15':'#FFFFFF')});
  root=$fig.frame({name:`${f} / Journey / Mobile / Initial`,x:['A','B','C'].indexOf(f)*1680,y:1100,width:390,height:844,fills:P(bg),clipsContent:true},[
   H('Mobile topbar',[icon('ArrowLeft'),T('O‘rganish',14,fg,'SemiBold'),$fig.frame({name:'Spacer',width:145,height:1,fills:[]}),icon('Settings2')],{x:16,y:0,width:358,height:56,layoutSizingHorizontal:'FIXED',layoutSizingVertical:'FIXED'}),
   Q('Mobile course content',[courseHeader,graph],{x:16,y:76,width:358,layoutSizingHorizontal:'FIXED',itemSpacing:24}),dock.set({x:0,y:780})
  ]);
 }else{
  const topbar=H('Topbar',[T('O‘rganish',14,fg,'SemiBold'),T('/ Python',14,muted),$fig.frame({name:'Toolbar spacer',width:650,height:1,fills:[]}),T('O‘zbekcha',12,muted),icon('ChevronDown',16)],{width:1224,height:68,layoutSizingHorizontal:'FIXED',layoutSizingVertical:'FIXED',paddingLeft:32,paddingRight:32,strokes:P(dark?'#344639':'#D8DDD0'),strokeBottomWeight:1});
  const head=H('Course header and action',[courseHeader,button(f,'Kurs mazmuni',true)],{width:1160,layoutSizingHorizontal:'FIXED',primaryAxisAlignItems:'SPACE_BETWEEN',counterAxisAlignItems:'CENTER'});
  const main=Q('Journey content',[head,H('Path and factual outline',[graph,...(f==='B'?[]:[outline])],{itemSpacing:32,counterAxisAlignItems:'MIN'})],{paddingTop:28,paddingLeft:32,paddingRight:32,itemSpacing:24,width:1224,layoutSizingHorizontal:'FIXED'});
  root=H(`${f} / Journey / Desktop / Initial`,[sidebar(dark),Q('Main region',[topbar,main],{width:1224,height:900,layoutSizingHorizontal:'FIXED',layoutSizingVertical:'FIXED',itemSpacing:0})],{x:['A','B','C'].indexOf(f)*1680,y:0,width:1440,height:900,layoutSizingHorizontal:'FIXED',layoutSizingVertical:'FIXED',itemSpacing:0,counterAxisAlignItems:'MIN',fills:P(bg),clipsContent:true});
 }
 const k=f+(mobile?'mobile':'desktop');screens[k]=root;targets[k]={current:nodePlans[2],preview:selected,graph};
 return root;
}
for(const f of ['A','B','C']){journey(f,false);journey(f,true);}
CURRENT_FONT='Manrope';
const rows=[['Madina','Python','UI/UX dizayn','O‘zbekcha · Inglizcha'],['Jasur','Frontend','Python','O‘zbekcha'],['Dilnoza','Ingliz tili','Data tahlili','O‘zbekcha · Inglizcha']].map(([name,teach,learn,language])=>H('Synthetic partner / '+name,[Q('Avatar',[T(name.slice(0,1),22,ink,'Bold')],{width:56,height:56,counterAxisAlignItems:'CENTER',primaryAxisAlignItems:'CENTER',cornerRadius:18,fills:P('#EDF4DA')}),Q('Teach and learn',[T(name,18,ink,'Bold'),T('O‘rgatadi: '+teach+'  /  O‘rganadi: '+learn,14,ink),T(language,12,'#526057')],{width:620,layoutSizingHorizontal:'FIXED'}),button('C','Profilni ko‘rish',true)],{width:1080,layoutSizingHorizontal:'FIXED',paddingTop:24,paddingBottom:24,paddingLeft:24,paddingRight:24,itemSpacing:24,cornerRadius:16,fills:P('#FFFFFF')}));
screens.core=H('C / Discover / Core consistency / Synthetic examples',[sidebar(false,true),Q('Discover',[H('Topbar',[T('Hamkorlar',14,ink,'SemiBold'),T('O‘zbekcha',12,'#526057')],{width:1080,primaryAxisAlignItems:'SPACE_BETWEEN',paddingBottom:28}),T('Bilimingizga mos hamkor.',32,ink,'Bold'),T('O‘rgating. O‘rganing. Bir-biringizga foydali bo‘ling.',16,'#526057'),H('Filter bar',[H('Skill filter',[icon('Search'),T('Python',14,ink)],{width:300,height:48,paddingLeft:16,cornerRadius:12,fills:P('#FFFFFF'),strokes:P('#727C74')}),button('C','Muloqot tili',true),button('C','Daraja',true),button('C','Tozalash',true)],{paddingTop:12,paddingBottom:12}),T('3 sintetik profil · dizayn ko‘rigi uchun',12,'#526057'),...rows,T('Namuna profillar. Haqiqiy foydalanuvchilar yoki moslik bahosi emas.',12,'#526057')],{width:1224,height:900,paddingTop:32,paddingLeft:40,paddingRight:40,itemSpacing:24})],{x:0,y:2200,width:1440,height:900,layoutSizingHorizontal:'FIXED',layoutSizingVertical:'FIXED',itemSpacing:0,counterAxisAlignItems:'MIN',fills:P('#F5F6F0'),clipsContent:true});
screens.lesson=Q('Prototype destination / Python lesson intent',[T('PYTHON · LOKAL PROTOTIP',12,'#34520D','SemiBold'),T('O‘zgaruvchilar va qayta tayinlash',32,ink,'Bold'),T('Bu maket darsni boshlash yo‘nalishini ko‘rsatadi.\nHaqiqiy dars, Python runner yoki backend ochilmaydi.',16,'#526057'),button('C','Journeyga qaytish',true)],{x:1680,y:2200,width:900,height:560,layoutSizingHorizontal:'FIXED',layoutSizingVertical:'FIXED',paddingTop:64,paddingLeft:64,paddingRight:64,paddingBottom:64,itemSpacing:24,fills:P('#F5F6F0')});
await $fig.done();return {screens:Object.fromEntries(Object.entries(screens).map(([k,v])=>[k,{id:v.node.id,width:v.node.width,height:v.node.height,name:v.node.name}])),targets:Object.fromEntries(Object.entries(targets).map(([k,v])=>[k,{current:v.current.node.id,preview:v.preview.node.id,graph:v.graph.node.id}])),navigationSet:navSet.node.id};
