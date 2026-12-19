module.exports=(files,hash)=>{
const z=require("zlib")
const {pack,int,pad}=require('./write'),{parse}=require('./res'),index=require('./index.json'),translations=require('./zh-CN.json'),i=3
const dict={get:s=>translations[hash(s)],has:s=>Object.hasOwn(translations,hash(s))}
for(let k of Object.keys(files).filter(x=>x.endsWith('.en.translation'))){
let key=i+'/'+k.split('/').pop(),{b,entries,p}=parse(files[k]),arr=[],size=0
if(!index[key]||index[key].length!==entries.length)throw Error(key);index[key].forEach((id,n)=>{let t=translations[id];
let v=Buffer.from(t+'\0'),j=entries[n].j;b.writeUInt32LE(size,j+4);b.writeUInt32LE(v.length,j+8);b.writeUInt32LE(v.length,j+12);size+=v.length;arr.push(v);return t})
if(files[k].toString('ascii',0,4)=='RSCC'){let a=b.lastIndexOf('OptimizedTranslation')-4;console.log(a,b.readUInt32LE(a-8));b.writeUInt32LE(a,a-8)}let len=b.readUInt32LE(p+8);files[k]=Buffer.concat([b.subarray(0,p+8),int(size),...arr,pad(size),b.subarray(p+12+len+pad(len).length)])
}
if(i==3){let k="Global/GalleryManager/gallery_choice_popup.gdc",v=files[k],{b,cs}=require('./script')(v),arr=[],pos=0;for(let {a,t,val,end} of cs)if(t==4&&dict.has(val)){let s=Buffer.from(dict.get(val));arr.push(b.subarray(pos,a),int(4),int(s.length),s,pad(s.length));pos=end}files[k]=Buffer.concat([v.subarray(0,8),int(0),...arr,b.subarray(pos)])}
let fonts=Object.keys(files).filter(k=>k.match(/\.(ttf|otf)\.import$/i)).map(k=>'res://'+k.slice(0,-7))
files['cn.gd']=Buffer.from(`extends Node
var keep = []
func _enter_tree():
	var cn = SystemFont.new()
	cn.font_names = PackedStringArray(["Noto Sans CJK SC","Noto Sans SC","Droid Sans Fallback","sans-serif"])
	keep.append(cn)
	var local = FontFile.new()
	if local.load_dynamic_font("/system/fonts/NotoSansCJK-Regular.ttc") == OK:
		cn.fallbacks = [local]
		keep.append(local)
	for path in ${JSON.stringify(fonts)}:
		var face = load(path)
		if face is FontFile:
			face.fallbacks = [cn]
			keep.append(face)
	TranslationServer.set_locale("en")
func _ready():
	call_deferred("set_cn")
func set_cn():
	TranslationServer.set_locale("en")
`) 
let pr=files['project.binary'],key=Buffer.from('autoload/ChineseSupport'),s=Buffer.from('*res://cn.gd'),value=Buffer.concat([int(4),int(s.length),s,pad(s.length)])
files['project.binary']=Buffer.concat([pr.subarray(0,4),int(pr.readUInt32LE(4)+1),pr.subarray(8),int(key.length),key,int(value.length),value])

}
