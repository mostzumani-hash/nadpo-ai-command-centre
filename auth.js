(()=>{
const KEY='nadpo_local_auth_v1', $=id=>document.getElementById(id);
const enc=new TextEncoder();
const b64=b=>btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const random=n=>crypto.getRandomValues(new Uint8Array(n));
async function hash(v,s){return b64(await crypto.subtle.digest('SHA-256',new Uint8Array([...s,...enc.encode(v)])))}
let cfg=null,unlocked=false,pattern=[];
try{cfg=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}
const style=document.createElement('style');style.textContent=`
#nadpoAuth{position:fixed;inset:0;z-index:99999;background:radial-gradient(ellipse at top,#18375b,#071426 65%);display:flex;align-items:center;justify-content:center;padding:18px;color:#f7f8fb;font-family:system-ui,Arial}
#nadpoAuth .authbox{width:min(420px,100%);background:#10213a;border:1px solid #29415d;border-radius:18px;padding:22px;box-shadow:0 20px 70px #0008}
#nadpoAuth h1{color:#d9b45c;font-size:20px;margin:0 0 5px}#nadpoAuth p{color:#aebdd0;font-size:12px;line-height:1.5}
#nadpoAuth input{width:100%;padding:13px;background:#061323;color:white;border:1px solid #29415d;border-radius:9px;margin:8px 0}
#nadpoAuth button{padding:11px 13px;border:1px solid #29415d;border-radius:9px;background:#0b1a2d;color:white;font-weight:700;margin:4px 3px 4px 0}
#nadpoAuth button.primary{background:linear-gradient(135deg,#e3c879,#b68b34);color:#111;border:0}
#nadpoAuth .pat{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;max-width:220px;margin:14px auto}
#nadpoAuth .pat button{height:55px;border-radius:50%;font-size:17px;padding:0}
#nadpoAuth .hint{min-height:18px;color:#70d4e5;font-size:11px}
`;document.head.appendChild(style);
const overlay=document.createElement('div');overlay.id='nadpoAuth';overlay.style.visibility='visible';document.body.appendChild(overlay);
function shell(content){overlay.innerHTML='<div class="authbox"><div style="font-size:10px;letter-spacing:2px;color:#55c9dc;font-weight:800">NADPO ENTERPRISES LIMITED</div><h1>NADPO SECURE ACCESS</h1><p>AI COMMAND CENTRE · BUILT TO LAST, DESIGNED TO EXCEL</p>'+content+'<p style="font-size:10px;margin-top:15px">Local device lock. Keep your phone screen lock secure and export backups regularly.</p></div>'}
function unlock(){unlocked=true;overlay.remove();document.body.style.visibility='visible';
const main=document.querySelector('main');
if(main){let welcome=document.getElementById('nadpoWelcome');if(!welcome){welcome=document.createElement('div');welcome.id='nadpoWelcome';welcome.style.cssText='margin:12px 0 18px;padding:16px 18px;border:1px solid #d9b45c;border-radius:14px;background:linear-gradient(120deg,#142b47,#0b1a2d);color:#f7f8fb;font-size:18px;font-weight:800;letter-spacing:.2px;text-align:center;box-shadow:0 8px 24px #0004';main.insertBefore(welcome,main.firstChild)}welcome.textContent='hello Nadpo Director Mr Most';welcome.setAttribute('role','status');}
}
document.body.style.visibility='hidden';
function drawSetup(){shell('<p>Create your app password. You can also set a 3×3 pattern and register this phone’s biometric/passkey if supported.</p><label>Password</label><input id="authPass" type="password" autocomplete="new-password" placeholder="Create password (8+ characters)"><label>Confirm password</label><input id="authConfirm" type="password" autocomplete="new-password" placeholder="Repeat password"><button class="primary" id="saveAuth">Create secure access</button><div class="hint" id="authHint"></div>')}
function drawLogin(){shell('<p>Unlock NADPO Command Centre.</p><input id="authPass" type="password" autocomplete="current-password" placeholder="App password"><button class="primary" id="passLogin">Unlock with password</button><hr style="border:0;border-top:1px solid #29415d;margin:14px 0"><p>Pattern unlock</p><div class="pat" id="patternGrid">'+Array.from({length:9},(_,i)=>'<button data-dot="'+(i+1)+'">'+(i+1)+'</button>').join('')+'</div><div class="hint" id="patternHint">Tap at least 4 dots in sequence.</div><button id="patternLogin">Unlock with pattern</button><div id="bioArea">'+(cfg.credential?'<button class="primary" id="bioLogin">Use fingerprint / face / device passkey</button>':'')+'</div><div class="hint" id="authHint"></div>')}
async function setupSave(){const p=$('authPass').value,c=$('authConfirm').value;if(p.length<8||p!==c){$('authHint').textContent='Use at least 8 characters and make both passwords match.';return}const salt=random(16);cfg={salt:b64(salt),password:await hash(p,salt),patternSalt:b64(random(16)),pattern:null,credential:null};localStorage.setItem(KEY,JSON.stringify(cfg));drawPatternSetup()}
function drawPatternSetup(){pattern=[];shell('<p>Optional: create a pattern by tapping at least 4 dots. You can skip this and use your password.</p><div class="pat" id="patternGrid">'+Array.from({length:9},(_,i)=>'<button data-dot="'+(i+1)+'">'+(i+1)+'</button>').join('')+'</div><div class="hint" id="patternHint">Choose a pattern with at least 4 dots.</div><button class="primary" id="savePattern">Save pattern</button><button id="skipPattern">Skip pattern</button>');wirePattern();$('savePattern').onclick=async()=>{if(pattern.length<4){$('patternHint').textContent='Choose at least 4 dots.';return}cfg.pattern=await hash(pattern.join('-'),un64(cfg.patternSalt));localStorage.setItem(KEY,JSON.stringify(cfg));drawBiometricSetup()};$('skipPattern').onclick=()=>drawBiometricSetup()}
function wirePattern(){pattern=[];document.querySelectorAll('#patternGrid button').forEach(b=>b.onclick=()=>{const n=+b.dataset.dot;if(!pattern.includes(n)){pattern.push(n);b.style.background='#d9b45c';b.style.color='#111';$('patternHint').textContent='Pattern length: '+pattern.length}})}
function drawBiometricSetup(){shell('<p>Would you like to register this device’s built-in fingerprint, face recognition or screen-lock passkey? Your phone controls the biometric check.</p><button class="primary" id="registerBio">Register device biometric / passkey</button><button id="finishSetup">Finish setup</button><div class="hint" id="authHint">This requires a supported browser and secure HTTPS connection.</div>');$('registerBio').onclick=registerBio;$('finishSetup').onclick=()=>drawLogin()}
async function registerBio(){try{if(!window.PublicKeyCredential||!navigator.credentials)throw Error('This browser does not support passkeys.');const available=await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();if(!available)throw Error('No supported platform authenticator was detected.');const challenge=random(32),userId=random(16),host=location.hostname;const cred=await navigator.credentials.create({publicKey:{challenge,rp:{name:'NADPO ENTERPRISES LIMITED',id:host},user:{id:userId,name:'nadpo-user',displayName:'NADPO User'},pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',userVerification:'required',residentKey:'preferred'},timeout:60000,attestation:'none'}});if(!cred)throw Error('Registration was cancelled.');cfg.credential=b64(cred.rawId);localStorage.setItem(KEY,JSON.stringify(cfg));$('authHint').textContent='Device passkey registered. Finish setup.'}catch(e){$('authHint').textContent=e.message||'Biometric registration was not completed.'}}
function draw(){cfg?drawLogin():drawSetup()}
overlay.addEventListener('click',async e=>{
if(e.target.id==='saveAuth')await setupSave();
if(e.target.id==='passLogin'){const p=$('authPass').value;if(await hash(p,un64(cfg.salt))===cfg.password)unlock();else $('authHint').textContent='Incorrect password.'}
if(e.target.id==='patternLogin'){if(!cfg.pattern){$('patternHint').textContent='No pattern is registered. Use password.';return}if(await hash(pattern.join('-'),un64(cfg.patternSalt))===cfg.pattern)unlock();else $('patternHint').textContent='Incorrect pattern. Try again.'}
if(e.target.id==='bioLogin')try{const assertion=await navigator.credentials.get({publicKey:{challenge:random(32),rpId:location.hostname,allowCredentials:[{type:'public-key',id:un64(cfg.credential)}],userVerification:'required',timeout:60000}});if(assertion&&b64(assertion.rawId)===cfg.credential)unlock();else $('authHint').textContent='The device credential did not match.'}catch(err){$('authHint').textContent=err.message||'Biometric check cancelled.'}
});
overlay.addEventListener('click',e=>{if(e.target.dataset.dot){const grid=$('patternGrid');const n=+e.target.dataset.dot;if(!pattern.includes(n)){pattern.push(n);e.target.style.background='#d9b45c';e.target.style.color='#111';const h=$('patternHint');if(h)h.textContent='Pattern length: '+pattern.length}}});
draw();
})();
