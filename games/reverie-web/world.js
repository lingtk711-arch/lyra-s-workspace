const $=id=>document.getElementById(id), canvas=$('world'), gl=canvas.getContext('webgl',{alpha:true}),clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
let yaw=0,pitch=0,zoom=1,drag,tex,program,ready=false,epoch=0,sceneImage;
const half=()=>Math.min(1.13,innerWidth/innerHeight*.72)/zoom;
function init(){
if(!gl)return;
program=gl.createProgram();
for(let [type,code] of [[gl.VERTEX_SHADER,'attribute vec2 a;varying vec2 uv;void main(){uv=a;gl_Position=vec4(a,0.,1.);}'],[gl.FRAGMENT_SHADER,`precision highp float;
varying vec2 uv;uniform vec4 cam;uniform sampler2D photo;
void main(){
vec3 ray=normalize(vec3(uv*cam.zw,1.0));
float el=asin(ray.y)+cam.y;
float az=atan(ray.x,ray.z)+cam.x;
vec2 st=vec2(0.5+az/3.141593,0.5-el/1.570796);
gl_FragColor=texture2D(photo,st);
}`]]){
let sh=gl.createShader(type);gl.shaderSource(sh,code);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))return;gl.attachShader(program,sh)}
gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);let a=gl.getAttribLocation(program,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);for(let p of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,p,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);ready=true}
init()
function size(){
let d=Math.min(devicePixelRatio,2);canvas.width=innerWidth*d;canvas.height=innerHeight*d;if(ready)gl.viewport(0,0,canvas.width,canvas.height);render()}
function render(){
let h=half(),v=h*innerHeight/innerWidth,X=Math.PI/2-Math.atan(h),Y=Math.PI/4-Math.atan(v);yaw=clamp(yaw,-X,X);pitch=clamp(pitch,-Y,Y);
if(ready&&sceneImage){gl.uniform4f(gl.getUniformLocation(program,'cam'),yaw,pitch,h,v);gl.drawArrays(gl.TRIANGLES,0,3)}
let bw=Math.max(innerWidth,innerHeight*2)*zoom,bh=bw/2,bx=(innerWidth-bw)*(.5+yaw/X*.5),by=(innerHeight-bh)*(.5-pitch/Y*.5);
if(!ready){canvas.style.backgroundSize=bw+'px '+bh+'px';canvas.style.backgroundPosition=bx+'px '+by+'px'}
for(let b of $('pins').children){
let a=(+b.dataset.u-.5)*Math.PI-yaw,e=(.5-b.dataset.v)*Math.PI/2-pitch;
let x=Math.tan(a)/h,y=Math.tan(e)/(Math.cos(a)*v);
if(!ready){x=2*(bx+b.dataset.u*bw)/innerWidth-1;y=1-2*(by+b.dataset.v*bh)/innerHeight}
b.hidden=(ready&&Math.abs(a)>1.55)||Math.abs(x)>.94||Math.abs(y)>.88;
b.style.left=(50+50*x)+'%';b.style.top=(50-50*y)+'%'}
}
async function panorama(src){
let id=++epoch,img=new Image();img.src=src;await img.decode();if(id!==epoch)return;sceneImage=img;
if(ready)try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,img);if(gl.getError())ready=false}catch{ready=false}
if(!ready){canvas.style.backgroundImage='url("'+src+'")';canvas.style.backgroundSize='cover';if(gl){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT)}}
yaw=pitch=0;zoom=1;render();canvas.animate([{opacity:.2},{opacity:1}],{duration:650})}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch]}
canvas.onpointermove=e=>{if(drag){yaw=drag[2]+(drag[0]-e.clientX)*half()*2/innerWidth;pitch=drag[3]+(e.clientY-drag[1])*half()*2/innerWidth;render()}}
canvas.onpointercancel=canvas.onpointerup=()=>drag=null
canvas.onwheel=e=>{zoom=clamp(zoom-e.deltaY*.001,1,2.3);render()}
onresize=size;size()
