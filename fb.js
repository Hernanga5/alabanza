// Conexión con Firebase: registro de entradas y grupos en vivo.
// Si firebase-config.js no está lleno, la página funciona igual pero sin grupos ni registro.
const V='10.12.2',B=`https://www.gstatic.com/firebasejs/${V}/`;
const cfg=window.FIREBASE_CONFIG;
if(cfg&&cfg.apiKey){
 try{
  const {initializeApp}=await import(B+'firebase-app.js');
  const {getAuth,signInAnonymously,GoogleAuthProvider,signInWithPopup}=await import(B+'firebase-auth.js');
  const F=await import(B+'firebase-firestore.js');
  const app=initializeApp(cfg),auth=getAuth(app),db=F.getFirestore(app);
  const ready=signInAnonymously(auth).then(c=>c.user.uid);
  const uid=()=>auth.currentUser&&auth.currentUser.uid;
  const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const mk=()=>Array.from({length:4},()=>ABC[Math.floor(Math.random()*ABC.length)]).join('');
  window.FB={
   ready,
   async log(nombre,inst){await ready;await F.addDoc(F.collection(db,'accesos'),{nombre,inst,ts:F.serverTimestamp(),uid:uid(),disp:navigator.userAgent.slice(0,140)})},
   // El registro solo lo puede leer la cuenta de Google del administrador (lo revisan las reglas de Firestore).
   // Se usa una conexión aparte para no cambiar la sesión del grupo.
   async accesos(n=300){
    if(!window.__adm){const a2=initializeApp(cfg,'admin');window.__adm={auth:getAuth(a2),db:F.getFirestore(a2)}}
    const A=window.__adm;
    if(!A.auth.currentUser){const pr=new GoogleAuthProvider();pr.setCustomParameters({prompt:'select_account'});await signInWithPopup(A.auth,pr)}
    const q=F.query(F.collection(A.db,'accesos'),F.orderBy('ts','desc'),F.limit(n));return(await F.getDocs(q)).docs.map(d=>d.data())},
   async create(nombre,song,lista){await ready;for(let k=0;k<6;k++){const code=mk(),r=F.doc(db,'grupos',code);if(!(await F.getDoc(r)).exists()){await F.setDoc(r,{lider:nombre,liderUid:uid(),song,lista,creado:F.serverTimestamp(),act:F.serverTimestamp()});return code}}throw new Error('sin código')},
   async exists(code){await ready;return(await F.getDoc(F.doc(db,'grupos',code))).exists()},
   watch(code,onG,onM){const a=F.onSnapshot(F.doc(db,'grupos',code),s=>onG(s.exists()?s.data():null));
    const b=F.onSnapshot(F.collection(db,'grupos',code,'miembros'),s=>onM(s.docs.map(d=>({id:d.id,...d.data()}))));return()=>{a();b()}},
   async upd(code,data){await ready;await F.updateDoc(F.doc(db,'grupos',code),{...data,act:F.serverTimestamp()})},
   async here(code,nombre,inst){await ready;await F.setDoc(F.doc(db,'grupos',code,'miembros',uid()),{nombre,inst,visto:F.serverTimestamp(),t:Date.now()})},
   async leave(code){await ready;try{await F.deleteDoc(F.doc(db,'grupos',code,'miembros',uid()))}catch(_){}},
   uid
  };
  dispatchEvent(new Event('fb-ready'));
 }catch(e){console.warn('Firebase no disponible',e)}
}
