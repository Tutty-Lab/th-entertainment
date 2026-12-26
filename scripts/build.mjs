import {mkdir,cp,rm} from 'node:fs/promises';
await rm('public',{recursive:true,force:true});await mkdir('public',{recursive:true});
await cp('index.html','public/index.html');
console.log('Built the homepage to public/');
