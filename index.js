// Optional Firebase Cloud Function: deploy with Firebase CLI.
// This is server-side code; do not copy it into index.html.
const {onDocumentCreated}=require('firebase-functions/v2/firestore');
const {initializeApp}=require('firebase-admin/app');
const {getFirestore}=require('firebase-admin/firestore');
const {getMessaging}=require('firebase-admin/messaging');
initializeApp();
exports.notifyChessClashSocial=onDocumentCreated('chessClashSocialRequests/{requestId}',async event=>{
 const payload=event.data?.data();
 if(!payload||payload.status!=='pending'||!['friend','invite'].includes(payload.type))return;
 const toUid=payload.toUid;
 if(typeof toUid!=='string')return;
 const db=getFirestore();
 const dest=await db.doc(`chessClashPushTokens/${toUid}`).get();
 const token=dest.data()?.token;
 if(typeof token!=='string'||!token)return;
 const from=String(payload.fromName||'Ein Spieler').slice(0,24);
 try{
  await getMessaging().send({token,data:{title:'Chess Clash ♟️',body:payload.type==='friend'?`Freundesanfrage von ${from}`:`Spieleinladung von ${from}`}});
 }catch(error){
  console.error('Chess Clash push send failed:',error.code||error.message);
  if(['messaging/registration-token-not-registered','messaging/invalid-registration-token'].includes(error.code))await dest.ref.delete();
 }
});
