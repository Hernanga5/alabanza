// Conexión con Firebase: cuentas del equipo, registro de entradas, grupos en vivo y datos del Equipo.
// Si firebase-config.js no está lleno, la página funciona igual (solo con la contraseña del ministerio).
const V='10.12.2',B=`https://www.gstatic.com/firebasejs/${V}/`;
const cfg=window.FIREBASE_CONFIG;
const DOM='alabanza-hernanga5.app'; // dominio inventado: el "correo" de cada usuario es usuario@este-dominio
if(cfg&&cfg.apiKey&&!window.FB){
 try{
  const {initializeApp}=await import(B+'firebase-app.js');
  const A=await import(B+'firebase-auth.js');
  const F=await import(B+'firebase-firestore.js');
  const app=initializeApp(cfg),auth=A.getAuth(app),db=(()=>{try{return F.initializeFirestore(app,{localCache:F.persistentLocalCache({tabManager:F.persistentMultipleTabManager()})})}catch(e){console.warn('sin caché local',e);return F.getFirestore(app)}})();
  // Espera a saber si ya hay sesión guardada; si no hay, entra anónimo (para grupos y registro).
  let anonOk=true;
  const first=new Promise(r=>{const u=A.onAuthStateChanged(auth,x=>{u();r(x)})});
  const ready=first.then(async u=>{if(u)return u.uid;if(!anonOk)return null;return(await A.signInAnonymously(auth)).user.uid});
  const uid=()=>auth.currentUser&&auth.currentUser.uid;
  const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const mk=()=>Array.from({length:4},()=>ABC[Math.floor(Math.random()*ABC.length)]).join('');
  const ref=p=>F.doc(db,...p.split('/'));
  const col=p=>F.collection(db,...p.split('/'));
  const snap=s=>({id:s.id,...s.data()});
  const clean=u=>String(u||'').toLowerCase().trim().normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9._-]/g,'');
  const CH=800000;
  window.FB={
   ready,
   uid,
   user(){const u=auth.currentUser;return u?{uid:u.uid,anon:u.isAnonymous,email:u.email||''}:null},
   async log(nombre,inst){await ready;await F.addDoc(F.collection(db,'accesos'),{nombre,inst,ts:F.serverTimestamp(),uid:uid(),disp:navigator.userAgent.slice(0,140)})},
   // El registro solo lo puede leer el administrador (lo revisan las reglas de Firestore).
   // Se usa una conexión aparte para no cambiar la sesión del grupo.
   async accesos(n=300){
    {const u=auth.currentUser;if(u&&u.email=='gabyosigabyosi@gmail.com'&&u.emailVerified){const q=F.query(F.collection(db,'accesos'),F.orderBy('ts','desc'),F.limit(n));return(await F.getDocs(q)).docs.map(d=>d.data())}}
    if(!window.__adm){const a2=initializeApp(cfg,'admin');window.__adm={auth:A.getAuth(a2),db:F.getFirestore(a2)}}
    const X=window.__adm;
    if(!X.auth.currentUser){const pr=new A.GoogleAuthProvider();pr.setCustomParameters({prompt:'select_account'});await A.signInWithPopup(X.auth,pr)}
    const q=F.query(F.collection(X.db,'accesos'),F.orderBy('ts','desc'),F.limit(n));return(await F.getDocs(q)).docs.map(d=>d.data())},
   async create(nombre,song,lista){await ready;for(let k=0;k<6;k++){const code=mk(),r=F.doc(db,'grupos',code);if(!(await F.getDoc(r)).exists()){await F.setDoc(r,{lider:nombre,liderUid:uid(),song,lista,creado:F.serverTimestamp(),act:F.serverTimestamp()});return code}}throw new Error('sin código')},
   async exists(code){await ready;return(await F.getDoc(F.doc(db,'grupos',code))).exists()},
   watch(code,onG,onM){const a=F.onSnapshot(F.doc(db,'grupos',code),s=>onG(s.exists()?s.data():null));
    const b=F.onSnapshot(F.collection(db,'grupos',code,'miembros'),s=>onM(s.docs.map(d=>({id:d.id,...d.data()}))));return()=>{a();b()}},
   async upd(code,data){await ready;await F.updateDoc(F.doc(db,'grupos',code),{...data,act:F.serverTimestamp()})},
   async here(code,nombre,inst){await ready;await F.setDoc(F.doc(db,'grupos',code,'miembros',uid()),{nombre,inst,visto:F.serverTimestamp(),t:Date.now()})},
   async leave(code){await ready;try{await F.deleteDoc(F.doc(db,'grupos',code,'miembros',uid()))}catch(_){}},

   // ===== Cuentas del equipo =====
   clean,
   async login(usuario,pw,remember){
    const u=clean(usuario);if(!u)throw{code:'sin-usuario'};await ready.catch(()=>{});
    let email=u+'@'+DOM;
    try{const s=await F.getDoc(ref('login/'+u));if(s.exists()&&s.data().e)email=s.data().e}catch(_){}
    await A.setPersistence(auth,remember?A.browserLocalPersistence:A.browserSessionPersistence);
    await A.signInWithEmailAndPassword(auth,email,pw);return uid()},
   // Administrador con su Gmail + contraseña (sin ventana de Google, que en el iPhone se queda colgada).
   async adminLogin(email,pw){await ready.catch(()=>{});await A.setPersistence(auth,A.browserLocalPersistence);
    email=String(email).trim().toLowerCase();
    try{await A.signInWithEmailAndPassword(auth,email,pw)}
    catch(e){if(!/invalid-credential|user-not-found|invalid-login/.test(e.code||''))throw e;
     try{await A.createUserWithEmailAndPassword(auth,email,pw)}catch(e2){if(e2.code=='auth/email-already-in-use'){await A.sendPasswordResetEmail(auth,email).catch(()=>{});throw{code:'reset-sent'}}throw e2}}
    const u=auth.currentUser;await A.reload(u);
    if(!u.emailVerified){await A.sendEmailVerification(u).catch(()=>{});return{verify:true}}
    await u.getIdToken(true);return{ok:true}},
   async google(){await ready.catch(()=>{});const pr=new A.GoogleAuthProvider();pr.setCustomParameters({prompt:'select_account'});await A.signInWithPopup(auth,pr);return uid()},
   async logout(){anonOk=false;try{await A.signOut(auth)}catch(_){}},
   async perfil(){const u=auth.currentUser;if(!u||u.isAnonymous)return null;
    const admG=u.email=='gabyosigabyosi@gmail.com'&&u.emailVerified;
    let c=null;try{const s=await F.getDoc(ref('cuentas/'+u.uid));if(s.exists())c=s.data()}catch(_){}
    if(!c)return admG?{pid:null,rol:'admin',nombre:'Gabriel (Google)',insts:[],cargo:[],google:true}:null;
    let p={};try{const s=await F.getDoc(ref('usuarios/'+c.pid));if(s.exists())p=s.data()}catch(_){}
    if(p.activo===false)return null;
    return{pid:c.pid,rol:admG?'admin':(p.rol||c.rol||'musico'),nombre:p.nombre||'',insts:p.insts||[],cargo:p.cargo||[],usuario:p.usuario||''}},
   async llave(){const s=await F.getDoc(ref('config/llave'));return s.exists()?s.data().pw:null},
   async cambiarPw(nuevo){await A.updatePassword(auth.currentUser,nuevo)},
   // Crea la cuenta en una conexión aparte, para no sacar al administrador de su sesión.
   async crearCuenta(usuario,pw){
    if(!window.__mk){const a3=initializeApp(cfg,'altas');window.__mk=A.getAuth(a3);await A.setPersistence(window.__mk,A.inMemoryPersistence)}
    const u=clean(usuario);let last;
    for(let k=1;k<10;k++){const email=(k==1?u:u+'.r'+k)+'@'+DOM;
     try{const c=await A.createUserWithEmailAndPassword(window.__mk,email,pw);const id=c.user.uid;await A.signOut(window.__mk);return{uid:id,email}}
     catch(e){last=e;if(e.code!='auth/email-already-in-use')throw e}}
    throw last},

   // ===== Datos (rutas tipo "cantos/abc") =====
   ts:()=>F.serverTimestamp(),
   inc:n=>F.increment(n),
   del_:()=>F.deleteField(),
   async get(p){const s=await F.getDoc(ref(p));return s.exists()?snap(s):null},
   async set(p,d,merge=true){await F.setDoc(ref(p),d,{merge})},
   async update(p,d){await F.updateDoc(ref(p),d)},
   async add(c,d){return(await F.addDoc(col(c),d)).id},
   newId(c){return F.doc(col(c)).id},
   async del(p){await F.deleteDoc(ref(p))},
   listen(c,cb,where,onErr){const q=where?F.query(col(c),F.where(...where)):col(c);
    return F.onSnapshot(q,s=>cb(s.docs.map(snap)),e=>{console.warn('listen',c,e);onErr&&onErr(e)})},
   // Audio y video de los adornos: en pedazos dentro de Firestore (no necesita Storage de pago).
   async subirMedia(aid,blob,prog){const buf=new Uint8Array(await blob.arrayBuffer()),n=Math.max(1,Math.ceil(buf.length/CH));
    for(let i=0;i<n;i++){await F.setDoc(ref(`adornos/${aid}/partes/${String(i).padStart(3,'0')}`),{d:F.Bytes.fromUint8Array(buf.subarray(i*CH,(i+1)*CH))});prog&&prog((i+1)/n)}
    return n},
   async bajarMedia(aid,n,mime,prog){const out=[];for(let i=0;i<n;i++){const s=await F.getDoc(ref(`adornos/${aid}/partes/${String(i).padStart(3,'0')}`));if(!s.exists())throw new Error('falta parte');out.push(s.data().d.toUint8Array());prog&&prog((i+1)/n)}
    return new Blob(out,{type:mime||'application/octet-stream'})},
   async borrarMedia(aid,n){for(let i=0;i<n;i++){try{await F.deleteDoc(ref(`adornos/${aid}/partes/${String(i).padStart(3,'0')}`))}catch(_){}}}
  };
  dispatchEvent(new Event('fb-ready'));
 }catch(e){console.warn('Firebase no disponible',e)}
}
