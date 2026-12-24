const fs=require('node:fs'),vm=require('node:vm'),cp=require('node:child_process');
const version=process.argv[2]||'dev';
const sha=process.env.GITHUB_SHA||cp.execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
if(!/^([a-f0-9]{40})$/.test(sha)||!/^((v\d+\.\d+\.\d+)|dev)$/.test(version))throw Error('Invalid build metadata');
const src=fs.readFileSync('dist/index.html','utf8');
const assets={};
for(const [dir,ext,mime] of [['','.webp','image/webp'],['','.gif','image/gif'],['sounds/','.wav','audio/wav']]){
 for(const file of fs.readdirSync('dist/'+dir).filter(x=>x.endsWith(ext))){
  const key=dir+file;
  assets[key]='data:'+mime+';base64,'+fs.readFileSync('dist/'+key).toString('base64')
 }
}
const html=src.replace('/* EMBED */{}',()=>JSON.stringify(assets))
 .replace('/* VERSION */"dev"',JSON.stringify(version)).replace('/* COMMIT */""',JSON.stringify(sha));
if(!assets['first-wash.gif']||!assets['first-wash.webp'])throw Error('Missing welcome demo');
if(!html.includes(sha)||!html.includes('data:image/webp')||!html.includes('data:audio/wav'))throw Error('Missing build inputs');
new vm.Script(html.split('<script>')[1].split('</script>')[0]);
fs.mkdirSync('site',{recursive:true});
fs.writeFileSync('site/index.html',html);
console.log('Keystone',version,sha,Object.keys(assets).length,'assets');
