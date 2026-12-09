// FUNBOOK - EVERYTHING INSIDE, FREE, NO BILLING
const firebaseConfig = {
  apiKey: "AIzaSyACOyFjIDn9ogunjTthvNGi6xuThBs0cm0",
  authDomain: "funbook-app-c60e3.firebaseapp.com",
  projectId: "funbook-app-c60e3",
  storageBucket: "funbook-app-c60e3.firebasestorage.app",
  messagingSenderId: "961798473002",
  appId: "1:961798473002:web:3133b16d2a4acfa9524a53",
  measurementId: "G-9798RV6530"
};
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
const db = firebase.firestore();
let currentUser=null, currentUserData=null, selectedFile=null, sharePostId=null, feedFilter='all', myFollowing=[];
function $(id){return document.getElementById(id)}
function esc(s){return String(s||"").replace(/</g,"&lt;").replace(/>/g,"&gt;")}
function timeAgo(t){ if(!t) return ""; var d=t.toDate?t.toDate():new Date(t); var s=Math.floor((Date.now()-d)/1000); if(s<60) return "Just now"; if(s<3600) return Math.floor(s/60)+"m"; if(s<86400) return Math.floor(s/3600)+"h"; return Math.floor(s/86400)+"d"; }
function toggleDark(){ document.body.classList.toggle("dark"); localStorage.setItem("funbook_dark", document.body.classList.contains("dark")?"1":"0"); }
if(localStorage.getItem("funbook_dark")==="1") document.body.classList.add("dark");
function showTab(name){
  ["feed","friends","watch","market","groups","events","memories","saved","pages","dating","ai","chat","notif","profile"].forEach(t=>{ var el=$("tab-"+t); if(el) el.classList.add("hidden"); });
  var show=$("tab-"+name); if(show) show.classList.remove("hidden");
  document.querySelectorAll(".top-nav button").forEach(b=>b.classList.remove("nav-active"));
  var nav=$("nav-"+name); if(nav) nav.classList.add("nav-active");
  if(name==="friends") loadFriendsTab('all');
  if(name==="watch") loadWatch();
  if(name==="market") loadMarket();
  if(name==="groups") loadGroups();
  if(name==="events") loadEvents();
  if(name==="memories") loadMemories();
  if(name==="saved") loadSaved();
  if(name==="pages") loadPages();
  if(name==="dating") loadDating();
  if(name==="chat") loadChat();
  if(name==="notif") loadNotif();
  if(name==="profile") loadProfile();
  window.scrollTo(0,0);
}
async function doSignup(){
  var name=$("authName").value.trim(), email=$("authEmail").value.trim(), pass=$("authPass").value;
  if(!name||!email||!pass) return alert("Fill name, email, password");
  try{ var cred=await auth.createUserWithEmailAndPassword(email,pass); await db.collection("users").doc(cred.user.uid).set({name:name,email:email,photo:"",bio:"Welcome to Funbook 💚💙",followers:[],following:[],createdAt:firebase.firestore.FieldValue.serverTimestamp()}); alert("Welcome "+name+"! Now login."); }catch(e){ alert(e.message); }
}
async function doLogin(){
  var email=$("authEmail").value.trim(), pass=$("authPass").value;
  if(!email||!pass) return alert("Enter email + password");
  try{ await auth.signInWithEmailAndPassword(email,pass); }catch(e){ alert(e.message); }
}
function doLogout(){ auth.signOut(); }
auth.onAuthStateChanged(async (user)=>{
  if(!user){ $("authCard").classList.remove("hidden"); $("mainApp").classList.add("hidden"); $("topbar").classList.add("hidden"); $("mobileNav").classList.add("hidden"); return; }
  currentUser=user;
  var doc=await db.collection("users").doc(user.uid).get();
  currentUserData=doc.data()||{name:user.email,email:user.email};
  myFollowing=currentUserData.following||[];
  $("authCard").classList.add("hidden"); $("mainApp").classList.remove("hidden"); $("topbar").classList.remove("hidden"); $("mobileNav").classList.remove("hidden");
  $("leftName").textContent=currentUserData.name||"Me";
  $("topAvatar").textContent=(currentUserData.name||"F")[0].toUpperCase();
  $("compAvatar").textContent=(currentUserData.name||"F")[0].toUpperCase();
  $("leftAvatar").textContent=(currentUserData.name||"F")[0].toUpperCase();
  if(currentUserData.photo){ $("topAvatar").innerHTML='<img src="'+currentUserData.photo+'">'; $("leftAvatar").innerHTML='<img src="'+currentUserData.photo+'">'; $("compAvatar").innerHTML='<img src="'+currentUserData.photo+'">'; }
  loadFeed(); loadStories(); loadSuggest(); loadNotifCount();
});
function compressImage(file){
  return new Promise((res)=>{
    var img=new Image(); var url=URL.createObjectURL(file);
    img.onload=()=>{ var c=document.createElement("canvas"); var max=1080; var w=img.width, h=img.height; if(w>max){ h=h*max/w; w=max; } c.width=w; c.height=h; c.getContext("2d").drawImage(img,0,0,w,h); c.toBlob(b=>res(b),"image/jpeg",0.75); }; img.src=url;
  });
}
// FREE UPLOAD - NO BILLING, NO STORAGE, WORKS IN LIBYA
async function uploadInside(file, folder){
  var toUpload=file;
  if(file.type.startsWith("image/")){ toUpload=await compressImage(file); toUpload=new File([toUpload],"photo.jpg",{type:"image/jpeg"}); }
  $("uploadProgress").classList.remove("hidden");
  $("uploadText").textContent="Uploading... Don't close";
  $("uploadBar").style.width="50%";
  var fd=new FormData(); fd.append("reqtype","fileupload"); fd.append("fileToUpload", toUpload);
  var res=await fetch("https://catbox.moe/user/api.php", {method:"POST", body:fd});
  $("uploadBar").style.width="100%"; $("uploadProgress").classList.add("hidden");
  if(!res.ok) throw new Error("Upload failed, try smaller video under 100MB");
  var url=await res.text(); return url.trim();
}
function previewPostFile(e){
  selectedFile=e.target.files[0]; if(!selectedFile) return;
  var url=URL.createObjectURL(selectedFile);
  if(selectedFile.type.startsWith("video")) $("postPreview").innerHTML='<video src="'+url+'" controls style="width:100%;border-radius:8px;margin-top:10px"></video><p style="font-size:14px;color:#65676B">Video: '+esc(selectedFile.name)+'</p>';
  else $("postPreview").innerHTML='<img src="'+url+'" style="width:100%;border-radius:8px;margin-top:10px">';
}
function openLiveComposer(){ $("postText").value="🔴 I am LIVE on Funbook! "; $("postText").focus(); }
function openFeeling(){ var f=prompt("How are you feeling? e.g. Happy, Blessed"); if(f) $("postText").value="😊 Feeling "+f+" "; }
async function createPost(){
  var text=$("postText").value.trim();
  if(!text && !selectedFile) return alert("Write something or pick photo/video");
  try{
    var media="", mediaType="";
    if(selectedFile){ media=await uploadInside(selectedFile,"posts"); mediaType=selectedFile.type.startsWith("video")?"video":"image"; }
    await db.collection("posts").add({userId:currentUser.uid,userName:currentUserData.name,userPhoto:currentUserData.photo||"",text:text,media:media,mediaType:mediaType,privacy:$("postPrivacy").value,likes:[],commentsCount:0,shares:0,createdAt:firebase.firestore.FieldValue.serverTimestamp()});
    $("postText").value=""; $("postPreview").innerHTML=""; selectedFile=null; $("postFile").value=""; loadFeed(); alert("Posted! 💚💙");
  }catch(e){ alert("Upload failed: "+e.message); }
}
function filterFeed(f){ feedFilter=f; loadFeed(); }
function loadFeed(){
  db.collection("posts").orderBy("createdAt","desc").limit(50).onSnapshot(snap=>{
    var html=""; snap.forEach(doc=>{
      var p=doc.data(); var id=doc.id;
      if(feedFilter==="friends" && !myFollowing.includes(p.userId) && p.userId!==currentUser.uid) return;
      if(feedFilter==="video" && p.mediaType!=="video") return;
      if(feedFilter==="photo" && p.mediaType!=="image") return;
      var liked=(p.likes||[]).includes(currentUser.uid);
      var mediaHtml=""; if(p.media && p.mediaType==="video") mediaHtml='<div class="post-media"><video src="'+p.media+'" controls playsinline style="width:100%"></video></div>'; if(p.media && p.mediaType==="image") mediaHtml='<div class="post-media"><img src="'+p.media+'"></div>';
      html+='<div class="card"><div style="display:flex;gap:10px;align-items:center"><div class="avatar">'+(p.userPhoto?'<img src="'+p.userPhoto+'">':esc((p.userName||"F")[0]))+'</div><div><b>'+esc(p.userName)+'</b> <span class="verified-badge">✓</span><div style="font-size:13px;color:#65676B">'+timeAgo(p.createdAt)+' • '+(p.privacy==="public"?"🌍 Public":p.privacy==="friends"?"👥 Friends":"🔒 Only Me")+'</div></div><button class="follow-btn small" style="margin-left:auto" onclick="toggleFollow(\''+p.userId+'\',this)">'+(myFollowing.includes(p.userId)?"Following":"Follow")+'</button></div><p style="margin:10px 0;white-space:pre-wrap">'+esc(p.text)+'</p>'+mediaHtml+'<div style="font-size:14px;color:#65676B">'+(p.likes||[]).length+' reactions • '+(p.commentsCount||0)+' comments • '+(p.shares||0)+' shares</div><div class="postAction"><div class="like-wrap"><button class="like-btn '+(liked?"liked":"")+'" onclick="toggleLike(\''+id+'\')" onmouseenter="showReactions(this)" onmouseleave="hideReactions(this)">'+(liked?"💚 Liked":"👍 Like")+'</button><div class="reactions-popup"><span onclick="reactPost(\''+id+'\',\'❤️\')">❤️</span><span onclick="reactPost(\''+id+'\',\'😆\')">😆</span><span onclick="reactPost(\''+id+'\',\'😮\')">😮</span><span onclick="reactPost(\''+id+'\',\'😢\')">😢</span><span onclick="reactPost(\''+id+'\',\'😡\')">😡</span></div></div><button onclick="toggleComments(\''+id+'\')">💬 Comment</button><button onclick="openShare(\''+id+'\',\''+esc(p.text).slice(0,80)+'\')">↗️ Share</button><button onclick="savePost(\''+id+'\')">🔖 Save</button></div><div id="comments-'+id+'" class="comment-box"><div id="comments-list-'+id+'"></div><div class="comment-input-row"><input id="comment-input-'+id+'" placeholder="Write a comment..."><button onclick="addComment(\''+id+'\')">Send</button></div></div></div>';
    }); $("feed").innerHTML=html||"<div class='card'><p>No posts yet. Be the first! 🎉</p></div>";
  });
}
function showReactions(btn){ var p=btn.parentElement.querySelector(".reactions-popup"); if(p) p.classList.add("show"); }
function hideReactions(btn){ setTimeout(()=>{ var p=btn.parentElement.querySelector(".reactions-popup"); if(p) p.classList.remove("show"); },800); }
async function toggleLike(id){ var ref=db.collection("posts").doc(id); var d=await ref.get(); var likes=d.data().likes||[]; if(likes.includes(currentUser.uid)) likes=likes.filter(x=>x!==currentUser.uid); else likes.push(currentUser.uid); await ref.update({likes:likes}); }
async function reactPost(id,emoji){ var ref=db.collection("posts").doc(id); var d=await ref.get(); var likes=d.data().likes||[]; if(!likes.includes(currentUser.uid)) likes.push(currentUser.uid); await ref.update({likes:likes}); alert("You reacted "+emoji); }
function toggleComments(id){ var el=$("comments-"+id); el.classList.toggle("show"); if(el.classList.contains("show")) loadComments(id); }
async function loadComments(id){ var snap=await db.collection("posts").doc(id).collection("comments").orderBy("createdAt","asc").get(); var html=""; snap.forEach(d=>{ var c=d.data(); html+='<div class="comment-item"><b>'+esc(c.userName)+'</b> '+esc(c.text)+'</div>'; }); $("comments-list-"+id).innerHTML=html||"<p style='font-size:14px;color:#65676B'>No comments yet.</p>"; }
async function addComment(id){ var inp=$("comment-input-"+id); var txt=inp.value.trim(); if(!txt) return; await db.collection("posts").doc(id).collection("comments").add({userId:currentUser.uid,userName:currentUserData.name,text:txt,createdAt:firebase.firestore.FieldValue.serverTimestamp()}); var ref=db.collection("posts").doc(id); var d=await ref.get(); await ref.update({commentsCount:(d.data().commentsCount||0)+1}); inp.value=""; loadComments(id); }
function openShare(id,text){ sharePostId=id; $("shareText").textContent=text||"Check this post"; $("shareModal").classList.remove("hidden"); }
function closeShare(){ $("shareModal").classList.add("hidden"); }
async function confirmShare(){ var ref=db.collection("posts").doc(sharePostId); var d=await ref.get(); if(!d.exists) return; var p=d.data(); await db.collection("posts").add({userId:currentUser.uid,userName:currentUserData.name,userPhoto:currentUserData.photo||"",text:"Shared: "+p.text,media:p.media,mediaType:p.mediaType,privacy:"public",likes:[],commentsCount:0,shares:0,createdAt:firebase.firestore.FieldValue.serverTimestamp()}); await ref.update({shares:(p.shares||0)+1}); closeShare(); loadFeed(); alert("Shared!"); }
async function savePost(id){ await db.collection("users").doc(currentUser.uid).collection("saved").doc(id).set({postId:id,savedAt:firebase.firestore.FieldValue.serverTimestamp()}); alert("Saved 🔖"); }
async function toggleFollow(uid,btn){ if(uid===currentUser.uid) return; var me=db.collection("users").doc(currentUser.uid); var other=db.collection("users").doc(uid); if(myFollowing.includes(uid)){ myFollowing=myFollowing.filter(x=>x!==uid); if(btn) btn.textContent="Follow"; } else { myFollowing.push(uid); if(btn) btn.textContent="Following"; } await me.update({following:myFollowing}); var od=await other.get(); var fl=od.data().followers||[]; if(fl.includes(currentUser.uid)) fl=fl.filter(x=>x!==currentUser.uid); else fl.push(currentUser.uid); await other.update({followers:fl}); }
function openStoryComposer(){ var txt=prompt("Story text?"); var fi=document.createElement("input"); fi.type="file"; fi.accept="image/*,video/*"; fi.onchange=async(e)=>{ var f=e.target.files[0]; if(!f) return; try{ var url=await uploadInside(f,"stories"); await db.collection("stories").add({userId:currentUser.uid,userName:currentUserData.name,userPhoto:currentUserData.photo||"",text:txt||"",media:url,mediaType:f.type.startsWith("video")?"video":"image",createdAt:firebase.firestore.FieldValue.serverTimestamp()}); loadStories(); alert("Story posted!"); }catch(err){ alert(err.message); } }; fi.click(); }
function loadStories(){ db.collection("stories").orderBy("createdAt","desc").limit(20).onSnapshot(snap=>{ var html=""; snap.forEach(d=>{ var s=d.data(); var m=s.mediaType==="video"?'<video src="'+s.media+'" controls style="width:100%"></video>':'<img src="'+s.media+'">'; html+='<div class="story-card">'+m+'<b>'+esc(s.userName)+'</b><span>'+esc(s.text)+'</span></div>'; }); $("storiesList").innerHTML=html||"<span style='color:#65676B'>No stories yet</span>"; }); }
async function loadFriendsTab(mode){ var snap=await db.collection("users").get(); var html=""; snap.forEach(d=>{ if(d.id===currentUser.uid) return; var u=d.data(); var isFollowing=myFollowing.includes(d.id); if(mode==="following" && !isFollowing) return; html+='<div style="display:flex;align-items:center;gap:10px;padding:10px;border-bottom:1px solid #eee"><div class="avatar">'+(u.photo?'<img src="'+u.photo+'">':esc((u.name||"F")[0]))+'</div><div><b>'+esc(u.name)+'</b><div style="font-size:13px;color:#65676B">'+esc(u.email||"")+'</div></div><button class="follow-btn" style="margin-left:auto" onclick="toggleFollow(\''+d.id+'\',this)">'+(isFollowing?"Following":"Follow")+'</button></div>'; }); $("friendsList").innerHTML=html||"No people yet"; }
async function loadSuggest(){ var snap=await db.collection("users").limit(5).get(); var html=""; snap.forEach(d=>{ if(d.id===currentUser.uid) return; var u=d.data(); html+='<div style="display:flex;align-items:center;gap:8px;padding:8px 0"><div class="avatar">'+esc((u.name||"F")[0])+'</div><b>'+esc(u.name)+'</b><button class="follow-btn small" style="margin-left:auto" onclick="toggleFollow(\''+d.id+'\',this)">Follow</button></div>'; }); $("suggestList").innerHTML=html||"No suggestions"; }
function loadWatch(){ db.collection("posts").where("mediaType","==","video").orderBy("createdAt","desc").limit(20).onSnapshot(snap=>{ var html=""; snap.forEach(d=>{ var p=d.data(); html+='<div class="card"><b>'+esc(p.userName)+'</b><p>'+esc(p.text)+'</p><video src="'+p.media+'" controls style="width:100%;border-radius:8px"></video><div class="postAction"><button onclick="toggleLike(\''+d.id+'\')">👍 Like</button><button onclick="toggleComments(\''+d.id+'\');showTab(\'feed\')">💬 Comment</button></div></div>'; }); $("watchList").innerHTML=html||"<div class='card'>No videos yet.</div>"; }); }
async function createMarket(){ var t=$("marketTitle").value.trim(), pr=$("marketPrice").value.trim(); if(!t) return alert("Enter item name"); await db.collection("market").add({title:t,price:pr,img:$("marketImg").value,seller:currentUserData.name,sellerId:currentUser.uid,createdAt:firebase.firestore.FieldValue.serverTimestamp()}); $("marketTitle").value=""; loadMarket(); }
function loadMarket(){ db.collection("market").orderBy("createdAt","desc").onSnapshot(s=>{ var h=""; s.forEach(d=>{ var m=d.data(); h+='<div class="card"><b>'+esc(m.title)+'</b> - <b style="color:#00C853">'+esc(m.price)+'</b><p>Seller: '+esc(m.seller)+'</p>'+(m.img?'<img src="'+m.img+'" style="width:100%;border-radius:8px">':"")+'<button class="btn-blue" style="margin-top:8px" onclick="alert(\'Chat seller: '+esc(m.seller)+'\')">Chat Seller</button></div>'; }); $("marketList").innerHTML=h||"No items yet"; }); }
async function createGroup(){ var n=$("groupName").value.trim(); if(!n) return; await db.collection("groups").add({name:n,creator:currentUserData.name,members:[currentUser.uid],createdAt:firebase.firestore.FieldValue.serverTimestamp()}); loadGroups(); }
function loadGroups(){ db.collection("groups").orderBy("createdAt","desc").onSnapshot(s=>{ var h=""; s.forEach(d=>{ var g=d.data(); h+='<div class="card"><b>👪 '+esc(g.name)+'</b><p>'+(g.members||[]).length+' members • by '+esc(g.creator)+'</p><button class="btn-blue" onclick="joinGroup(\''+d.id+'\')">Join Group</button></div>'; }); $("groupsList").innerHTML=h||"No groups yet"; }); }
async function joinGroup(id){ var ref=db.collection("groups").doc(id); var d=await ref.get(); var mem=d.data().members||[]; if(!mem.includes(currentUser.uid)) mem.push(currentUser.uid); await ref.update({members:mem}); alert("Joined group!"); }
async function createEvent(){ var t=$("eventTitle").value.trim(); if(!t) return; await db.collection("events").add({title:t,date:$("eventDate").value,creator:currentUserData.name,going:[currentUser.uid],createdAt:firebase.firestore.FieldValue.serverTimestamp()}); loadEvents(); }
function loadEvents(){ db.collection("events").orderBy("createdAt","desc").onSnapshot(s=>{ var h=""; s.forEach(d=>{ var e=d.data(); h+='<div class="card"><b>📅 '+esc(e.title)+'</b><p>Date: '+esc(e.date)+' • '+(e.going||[]).length+' going</p><button class="btn-blue" onclick="joinEvent(\''+d.id+'\')">Going ✅</button></div>'; }); $("eventsList").innerHTML=h||"No events yet"; }); }
async function joinEvent(id){ var ref=db.collection("events").doc(id); var d=await ref.get(); var g=d.data().going||[]; if(!g.includes(currentUser.uid)) g.push(currentUser.uid); await ref.update({going:g}); alert("You are going!"); }
async function createPage(){ var n=$("pageName").value.trim(); if(!n) return; await db.collection("pages").add({name:n,creator:currentUserData.name,followers:[currentUser.uid],createdAt:firebase.firestore.FieldValue.serverTimestamp()}); loadPages(); }
function loadPages(){ db.collection("pages").orderBy("createdAt","desc").onSnapshot(s=>{ var h=""; s.forEach(d=>{ var p=d.data(); h+='<div class="card"><b>📄 '+esc(p.name)+'</b><p>'+(p.followers||[]).length+' followers</p><button class="btn-blue">Follow Page</button></div>'; }); $("pagesList").innerHTML=h||"No pages yet"; }); }
function loadMemories(){ db.collection("posts").where("userId","==",currentUser.uid).orderBy("createdAt","desc").limit(5).onSnapshot(s=>{ var h=""; s.forEach(d=>{ var p=d.data(); h+='<div class="card"><p>On this day you posted:</p><b>'+esc(p.text)+'</b></div>'; }); $("memoriesList").innerHTML=h||"No memories yet"; }); }
async function loadSaved(){ var snap=await db.collection("users").doc(currentUser.uid).collection("saved").get(); var h=""; for(var doc of snap.docs){ var pid=doc.data().postId; var pd=await db.collection("posts").doc(pid).get(); if(pd.exists) h+='<div class="card"><b>'+esc(pd.data().userName)+'</b><p>'+esc(pd.data().text)+'</p></div>'; } $("savedList").innerHTML=h||"No saved posts"; }
async function joinDating(){ await db.collection("dating").doc(currentUser.uid).set({name:currentUserData.name,photo:currentUserData.photo||"",bio:currentUserData.bio||"",createdAt:firebase.firestore.FieldValue.serverTimestamp()}); loadDating(); alert("You joined Dating ❤️"); }
function loadDating(){ db.collection("dating").onSnapshot(s=>{ var h=""; s.forEach(d=>{ if(d.id===currentUser.uid) return; var u=d.data(); h+='<div class="card"><b>❤️ '+esc(u.name)+'</b><p>'+esc(u.bio)+'</p><button class="btn-blue" onclick="alert(\'Liked ❤️\')">❤️ Like</button></div>'; }); $("datingList").innerHTML=h||"No dating profiles yet"; }); }
function askAI(){ var q=$("aiInput").value.trim().toLowerCase(); if(!q) return; var out=""; if(q.includes("post")||q.includes("write")) out="Post idea:\n\n💚💙 Today na good day! Grateful for life, friends and Funbook family. Drop ❤️ if you dey!\n\n#Funbook #Blessed"; else if(q.includes("hello")||q.includes("hi")) out="Hello! I be Funbook AI 💚💙 How I fit help you?"; else if(q.includes("sell")) out="To sell fast: Clear photo, honest price, location Tripoli, reply fast."; else out="Great question! Post consistently, use Reels, reply comments fast, join Groups. You go grow quick! 💚"; $("aiOut").textContent=out; }
async function sendChat(){ var to=$("chatTo").value.trim(), msg=$("chatMsg").value.trim(); if(!to||!msg) return alert("Enter friend email + message"); await db.collection("chats").add({from:currentUserData.email,to:to,text:msg,fromName:currentUserData.name,createdAt:firebase.firestore.FieldValue.serverTimestamp()}); $("chatMsg").value=""; loadChat(); }
function loadChat(){ db.collection("chats").orderBy("createdAt","desc").limit(20).onSnapshot(s=>{ var h=""; s.forEach(d=>{ var c=d.data(); if(c.from!==currentUserData.email && c.to!==currentUserData.email) return; h+='<div style="padding:8px;border-bottom:1px solid #eee"><b>'+esc(c.fromName)+':</b> '+esc(c.text)+'</div>'; }); $("chatList").innerHTML=h||"No messages yet"; }); }
async function loadNotifCount(){ var snap=await db.collection("posts").where("userId","==",currentUser.uid).get(); var total=0; snap.forEach(d=> total+=(d.data().likes||[]).length); if(total>0){ $("notifCount").textContent=total; $("notifCount").classList.remove("hidden"); } }
function loadNotif(){ $("notifList").innerHTML='<div style="padding:10px">💚 People liked your posts<br>👥 New people to follow<br>🎂 No birthdays today<br>📅 Check Events</div>'; }
async function doSearch(q){ var box=$("searchResults"); if(!q||q.length<2){ box.classList.remove("show"); return; } var snap=await db.collection("users").get(); var html=""; snap.forEach(d=>{ var u=d.data(); if(u.name && u.name.toLowerCase().includes(q.toLowerCase())) html+='<div onclick="alert(\'Profile: '+esc(u.name)+'\')"><b>'+esc(u.name)+'</b> - '+esc(u.email||"")+'</div>'; }); box.innerHTML=html||"<div>No results</div>"; box.classList.add("show"); }
async function loadProfile(){ $("profileName").textContent=currentUserData.name||"Me"; $("profileBio").textContent=currentUserData.bio||""; $("followersCount").textContent=(currentUserData.followers||[]).length+" Followers"; $("followingCount").textContent=(currentUserData.following||[]).length+" Following"; if(currentUserData.photo) $("profilePic").src=currentUserData.photo; db.collection("posts").where("userId","==",currentUser.uid).orderBy("createdAt","desc").onSnapshot(s=>{ var h=""; s.forEach(d=>{ var p=d.data(); h+='<div class="card"><p>'+esc(p.text)+'</p>'+(p.media?p.mediaType==="video"?'<video src="'+p.media+'" controls style="width:100%"></video>':'<img src="'+p.media+'" style="width:100%;border-radius:8px">':"")+'</div>'; }); $("myPosts").innerHTML=h||"No posts yet"; }); }
async function saveBio(){ var b=$("editBio").value.trim(); if(!b) return; await db.collection("users").doc(currentUser.uid).update({bio:b}); currentUserData.bio=b; $("profileBio").textContent=b; alert("Bio saved"); }
async function changePic(e){ var f=e.target.files[0]; if(!f) return; try{ var url=await uploadInside(f,"profile"); await db.collection("users").doc(currentUser.uid).update({photo:url}); currentUserData.photo=url; $("profilePic").src=url; alert("Profile photo updated!"); }catch(err){ alert(err.message); } }
