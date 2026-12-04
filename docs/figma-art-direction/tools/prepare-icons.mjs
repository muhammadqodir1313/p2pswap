import {createRequire} from 'node:module';
import fs from 'node:fs/promises';
const require=createRequire('D:/for_work/taqdimotlar/p2pswap/package.json');
const React=require('react'),{renderToStaticMarkup}=require('react-dom/server'),lucide=require('lucide-react');
const names=['House','Search','MessagesSquare','BookOpen','CalendarDays','UserRound','Settings2','ArrowRight','ArrowLeft','X','LockKeyhole','Check','Code2','RotateCcw','CircleHelp','FolderCode','ChevronDown','Play','SlidersHorizontal'];
const icons={};for(const name of names){if(!lucide[name])throw Error('Icon unavailable '+name);icons[name]=renderToStaticMarkup(React.createElement(lucide[name],{size:24,color:'#17201B',strokeWidth:1.8}));}
await fs.writeFile(new URL('../evidence/functional-icons.json',import.meta.url),JSON.stringify({source:'Installed lucide-react, ISC licensed; functional glyphs only',icons},null,2));
const pkg=require.resolve('lucide-react/package.json');const text=await fs.readFile(new URL('./LICENSE', 'file:///'+pkg.replaceAll('\\','/')),'utf8').catch(()=>null);if(text)await fs.writeFile(new URL('../evidence/LUCIDE-LICENSE.txt',import.meta.url),text);
console.log(JSON.stringify({icons:Object.keys(icons).length}));
