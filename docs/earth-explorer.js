(()=>{'use strict';
const canvas=document.getElementById('earthGlobe');if(!canvas)return;
const status=document.getElementById('earthStatus');
let yaw=-.55,pitch=.12,drag=false,px=0,py=0,spin=true,raf=0,gl=null,program=null,texture=null,imageReady=false;
const NASA_TEXTURE='https://assets.science.nasa.gov/content/dam/science/cds/svs/a000000/a002900/a002915/bluemarble-2048.png';
const vertex='attribute vec2 a_pos;varying vec2 v_uv;void main(){v_uv=a_pos*.5+.5;gl_Position=vec4(a_pos,0.,1.);}';
const fragment='precision mediump float;varying vec2 v_uv;uniform sampler2D u_tex;uniform float u_yaw;uniform float u_pitch;uniform float u_aspect;uniform float u_time;uniform float u_loaded;float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}void main(){vec2 p=(v_uv-.5)*2.;p.x*=u_aspect;float r=length(p)/.82;vec3 bg=vec3(.004,.012,.03);float star=step(.9975,hash(floor(v_uv*vec2(240.,180.))));bg+=star*vec3(.55,.72,.95);if(r>1.){gl_FragColor=vec4(bg,1.);return;}float z=sqrt(max(0.,1.-r*r));vec3 n=normalize(vec3(p.x/.82,-p.y/.82,z));float cp=cos(u_pitch),sp=sin(u_pitch);n=vec3(n.x,cp*n.y-sp*n.z,sp*n.y+cp*n.z);float cy=cos(u_yaw),sy=sin(u_yaw);n=vec3(cy*n.x+sy*n.z,n.y,-sy*n.x+cy*n.z);float lon=atan(n.x,n.z);float lat=asin(clamp(n.y,-1.,1.));vec2 uv=vec2(fract(lon/6.2831853+.5),.5-lat/3.14159265);vec3 land=texture2D(u_tex,uv).rgb;vec3 fallback=vec3(.025,.20,.38)+.07*max(0.,sin(lat*18.)*cos(lon*13.));vec3 col=mix(fallback,land,u_loaded);vec3 light=normalize(vec3(-.48,.34,.82));float diffuse=max(dot(n,light),0.);float night=.22+.88*diffuse;col*=night;float limb=pow(1.-max(n.z,0.),3.);col+=vec3(.08,.34,.62)*limb*.95;float clouds=sin(uv.x*90.+u_time*.00012+sin(uv.y*34.)*2.)*sin(uv.y*120.+u_time*.00008);col=mix(col,col+vec3(.11),smoothstep(.78,.98,clouds)*.12);gl_FragColor=vec4(col,1.);}';
function shader(type,src){const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){console.warn(gl.getShaderInfoLog(sh));return null;}return sh;}
function setup(){
 gl=canvas.getContext('webgl',{antialias:true,alpha:false,powerPreference:'low-power'});
 if(!gl)return false;
 const vs=shader(gl.VERTEX_SHADER,vertex),fs=shader(gl.FRAGMENT_SHADER,fragment);if(!vs||!fs)return false;
 program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))return false;
 gl.useProgram(program);const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const loc=gl.getAttribLocation(program,'a_pos');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 texture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,texture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([10,65,110,255]));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 const img=new Image();img.crossOrigin='anonymous';img.onload=()=>{try{gl.bindTexture(gl.TEXTURE_2D,texture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);imageReady=true;}catch(e){console.warn('NASA texture upload failed',e);}};img.onerror=()=>{if(status)status.textContent='SATELLITE TEXTURE UNAVAILABLE · FALLBACK';};img.src=NASA_TEXTURE;
 return true;
}
function draw(t){raf=0;if(document.hidden)return;
 const d=Math.min(window.devicePixelRatio||1,1.5),w=Math.max(1,Math.floor(canvas.clientWidth*d)),h=Math.max(1,Math.floor(canvas.clientHeight*d));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
 if(gl){gl.viewport(0,0,w,h);gl.useProgram(program);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.uniform1i(gl.getUniformLocation(program,'u_tex'),0);gl.uniform1f(gl.getUniformLocation(program,'u_yaw'),yaw);gl.uniform1f(gl.getUniformLocation(program,'u_pitch'),pitch);gl.uniform1f(gl.getUniformLocation(program,'u_aspect'),w/h);gl.uniform1f(gl.getUniformLocation(program,'u_time'),t);gl.uniform1f(gl.getUniformLocation(program,'u_loaded'),imageReady?1:0);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);}
 if(spin&&!drag)yaw+=.00065;
 if(status)status.textContent=imageReady?(spin?'NASA SATELLITE TEXTURE · ROTATING':'NASA SATELLITE TEXTURE · PAUSED'):(spin?'LOADING NASA IMAGE · ROTATING':'LOADING NASA IMAGE · PAUSED');
 if(!document.hidden)raf=requestAnimationFrame(draw);
}
function down(e){drag=true;px=e.clientX;py=e.clientY;canvas.setPointerCapture?.(e.pointerId);}
function move(e){if(!drag)return;yaw+=(e.clientX-px)*.008;pitch=Math.max(-1.25,Math.min(1.25,pitch+(e.clientY-py)*.006));px=e.clientX;py=e.clientY;}
function up(){drag=false;}
canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',up);canvas.addEventListener('pointercancel',up);
document.getElementById('earthSpin').addEventListener('click',()=>{spin=!spin;});
document.getElementById('earthReset').addEventListener('click',()=>{yaw=-.55;pitch=.12;spin=true;});
addEventListener('resize',()=>{if(!raf)raf=requestAnimationFrame(draw);});
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(raf)cancelAnimationFrame(raf);raf=0;}else if(!raf)raf=requestAnimationFrame(draw);});
if(setup()){raf=requestAnimationFrame(draw);}else{const c=canvas.getContext('2d');if(c){const box=canvas.getBoundingClientRect();canvas.width=box.width;canvas.height=box.height;const g=c.createRadialGradient(box.width*.4,box.height*.35,5,box.width/2,box.height/2,box.width*.48);g.addColorStop(0,'#2689bd');g.addColorStop(1,'#03152c');c.fillStyle=g;c.fillRect(0,0,box.width,box.height);c.fillStyle='#9ecb91';c.beginPath();c.ellipse(box.width*.48,box.height*.48,box.width*.22,box.height*.31,-.3,0,Math.PI*2);c.fill();if(status)status.textContent='BASIC GLOBE FALLBACK';}}
})();