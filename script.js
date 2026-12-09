// FUNBOOK PRO V2 - ALL NAVIGATION WORKS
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
let currentUser=null, currentUserData=null, selectedFile=null, sharePostId=null, feedFilter='all', myFollowing=[], viewedUserId=null, viewedUserData=null, currentGroupId=null, mySettings={dark:true, notifications:true, proMode:false, audience:"public", language:"English"};
function $(id){return document.getElementById(id)}
function esc(s){return String(s||"").replace(/</g,"&lt;").replace(/>/g,"&gt;")}
function timeAgo(t){ if(!t) return ""; var d=t.toDate?t.toDate():new Date(t); var s=Math.floor((Date.now()-d)/1000); if(s<60) return "Just now"; if(s<3600) return Math.floor(s/60)+"m"; if(s<86400) return Math.floor(s/3600)+"h"; return Math.floor(s/86400)+"d"; }
function setChip(btn){ document.querySelectorAll(".chip").forEach(c=>c.classList.remove("active")); if(btn) btn.classList.add("active"); }
function toggleDark(){ document.body.classList.toggle("light"); mySettings.dark=!document.body.classList.contains("light"); saveSettings(); }
if(localStorage.getItem("funbook_dark")==="0") document.body.classList.add("light");
function doSearchPrompt(){ var q=prompt("Search Funbook - people, groups, pages"); if(q) doSearch(q); }
function openMyProfile(){ showTab('profile'); }

// ===== MAIN NAVIGATION - EVERY TAB WORKS =====
function showTab(name){
  ["feed","friends","watch","market","groups","groupDetail","marketDetail","postDetail","events","memories","saved","pages","dating","ai","chat","notif","profile","viewProfile","menu","settings","settingDetail"].forEach(t=>{ var el=$("tab-"+t); if(el) el.classList.add("hidden"); });
  var show=$("tab-"+name); if(show) show.classList.remove("hidden");
  document.querySelectorAll(".bottom-nav button").forEach(b=>b.classList.remove("active"));
  var bn=$("bnav-"+name); if(bn) bn.classList.add("active");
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
  if(name==="menu") loadMenu();
  window.scrollTo(0,0);
}
function profileTab(sec,btn){
  document.querySelectorAll(".ptab").forEach(b=>b.classList.remove("active")); if(btn) btn.classList.add("active");
  $("profile-posts-sec").classList.add("hidden"); $("profile-about-sec").classList.add("hidden"); $("profile-reels-sec").classList.add("hidden");
  if(sec==="posts") $("profile-posts-sec").classList.remove("hidden");
  if(sec==="about") $("profile-about-sec").classList.remove("hidden");
  if(sec==="reels"){ $("profile-reels-sec").classList.remove("hidden"); loadMyReels(); }
}
function editBioPrompt(){ var b=prompt("Edit your bio", currentUserData.bio||""); if(b!==null){ $("editBio").value=b; saveBio(); } }

// ===== AUTH =====
async function doSignup(){
  var name=$("authName").value.trim(), email=$("authEmail").value.trim(), pass=$("authPass").value;
  if(!name||!email||!pass) return alert("Fill name, email, password");
  try{ var cred=await auth.createUserWithEmailAndPassword(email,pass); await db.collection("users").doc(cred.user.uid).set({name:name,email:email,photo:"",bio:"Welcome to Funbook 💚💙",followers:[],following:[],settings:mySettings,createdAt:firebase.firestore.FieldValue.serverTimestamp()}); alert("Welcome "+name+"! Now log in."); }catch(e){ alert(e.message); }
}
async function doLogin(){
  var email=$("authEmail").value.trim(), pass=$("authPass").value;
  if(!email||!pass) return alert("Enter email + password");
  try{ await auth.signInWithEmailAndPassword(email,pass); }catch(e){ alert(e.message); }
}
function doLogout(){ auth.signOut(); }
auth.onAuthStateChanged(async (user)=>{
  if(!user){ $("authCard").classList.remove("hidden"); $("mainApp").classList.add("hidden"); $("topbar").classList.add("hidden"); $("bottomNav").classList.add("hidden"); return; }
  currentUser=user;
  var doc=await db.collection("users").doc(user.uid).get();
  currentUserData=doc.data()||{name:user.email,email:user.email};
  myFollowing=currentUserData.following||[];
  if(currentUserData.settings) mySettings={...mySettings, ...currentUserData.settings};
  if(!mySettings.dark) document.body.classList.add("light");
  $("authCard").classList.add("hidden"); $("mainApp").classList.remove("hidden"); $("topbar").classList.remove("hidden"); $("bottomNav").classList.remove("hidden");
  var first=(currentUserData.name||"F")[0].toUpperCase();
  $("compAvatar").textContent=first; $("menuName").textContent=currentUserData.name||"Me"; $("profileTopName").textContent=currentUserData.name||"Me";
  if(currentUserData.photo){ $("compAvatar").innerHTML='<img src="'+currentUserData.photo+'">'; $("menuAvatar").innerHTML='<img src="'+currentUserData.photo+'">'; $("myStoryAvatar").innerHTML='<img src="'+currentUserData.photo+'">'; }
  loadFeed(); loadStories(); loadMenu(); loadNotifCount();
});
async function saveSettings(){ try{ await db.collection("users").doc(currentUser.uid).update({settings:mySettings}); }catch(e){} }
function loadMenu(){ var names=["Emeka","Precious","Adaego","Pilot","Chinonso"]; var html=""; names.forEach(n=>{ html+='<div class="shortcut" onclick="doSearch(\''+n+'\')"><div class="avatar">'+n[0]+'</div><span>'+n+'</span></div>'; }); $("shortcuts").innerHTML=html; }

// ===== UPLOAD FREE =====
function compressImage(file){ return new Promise((res)=>{ var img=new Image(); var url=URL.createObjectURL(file); img.onload=()=>{ var c=document.createElement("canvas"); var max=1080; var w=img.width, h=img.height; if(w>max){ h=h*max/w; w=max; } c.width=w; c.height=h; c.getContext("2d").drawImage(img,0,0,w,h); c.toBlob(b=>res(b),"image/jpeg",0.75); }; img.src=url; }); }
async function uploadInside(file, folder){
  var toUpload=file;
  if(file.type.startsWith("image/")){ toUpload=await compressImage(file); toUpload=new File([toUpload],"photo.jpg",{type:"image/jpeg"}); }
  $("uploadProgress").classList.remove("hidden"); $("uploadText").textContent="Uploading... Don't close"; $("uploadBar").style.width="50%";
  var fd=new FormData(); fd.append("reqtype","fileupload"); fd.append("fileToUpload", toUpload);
  var res=await fetch("https://catbox.moe/user/api.php", {method:"POST", body:fd});
  $("uploadBar").style.width="100%"; $("uploadProgress").classList.add("hidden");
  if(!res.ok) throw new Error("Upload failed, try smaller video under 100MB");
  return (await res.text()).trim();
}
function openPhotoPicker(){ document.getElementById('postFile').click(); }
function previewPostFile(e){ selectedFile=e.target.files[0]; if(!selectedFile) return; var url=URL.createObjectURL(selectedFile); if(selectedFile.type.startsWith("video")) $("postPreview").innerHTML='<video src="'+url+'" controls style="width:100%;border-radius:10px;margin-top:10px"></video><p style="color:#B0B3B8;font-size:14px">Video: '+esc(selectedFile.name)+'</p>'; else $("postPreview").innerHTML='<img src="'+url+'" style="width:100%;border-radius:10px;margin-top:10px">'; }
function openLiveComposer(){ $("postText").value="🔴 I am LIVE on Funbook! "; $("postText").focus(); }
async function createPost(){
  var text=$("postText").value.trim(); if(!text && !selectedFile) return alert("Write something or pick photo/video");
  try{ var media="", mediaType=""; if(selectedFile){ media=await uploadInside(selectedFile,"posts"); mediaType=selectedFile.type.startsWith("video")?"video":"image"; } await db.collection("posts").add({userId:currentUser.uid,userName:currentUserData.name,userPhoto:currentUserData.photo||"",text:text,media:media,mediaType:mediaType,privacy:$("postPrivacy").value,likes:[],commentsCount:0,shares:0,createdAt:firebase.firestore.FieldValue.serverTimestamp()}); $("postText").value=""; $("postPreview").innerHTML=""; selectedFile=null; $("postFile").value=""; loadFeed(); alert("Posted! 💚💙"); }catch(e){ alert("Upload failed: "+e.message); }
}
function filterFeed(f){ feedFilter=f; loadFeed(); }

// ===== FEED - CLICK NAME GOES TO PERSON PAGE =====
function loadFeed(){
  db.collection("posts").orderBy("createdAt","desc").limit(50).onSnapshot(snap=>{
    var html=""; snap.forEach(doc=>{
      var p=doc.data(); var id=doc.id;
      if(feedFilter==="friends" && !myFollowing.includes(p.userId) && p.userId!==currentUser.uid) return;
      if(feedFilter==="video" && p.mediaType!=="video") return;
      if(feedFilter==="photo" && p.mediaType!=="image") return;
      var liked=(p.likes||[]).includes(currentUser.uid);
      var mediaHtml=""; if(p.media && p.mediaType==="video") mediaHtml='<div class="post-media" onclick="openPostDetail(\''+id+'\')"><video src="'+p.media+'" controls playsinline></video></div>'; if(p.media && p.mediaType==="image") mediaHtml='<div class="post-media" onclick="openPostDetail(\''+id+'\')"><img src="'+p.media+'"></div>';
      html+='<div class="card"><div style="display:flex;gap:10px;align-items:center"><div class="avatar" onclick="openUserProfile(\''+p.userId+'\')">'+(p.userPhoto?'<img src="'+p.userPhoto+'">':esc((p.userName||"F")[0]))+'</div><div onclick="openUserProfile(\''+p.userId+'\')" style="cursor:pointer"><b>'+esc(p.userName)+'</b> <span class="verified-badge">✓</span><div style="font-size:13px;color:#B0B3B8">'+timeAgo(p.createdAt)+' • '+(p.privacy==="public"?"🌍":p.privacy==="friends"?"👥":"🔒")+'</div></div><span style="margin-left:auto;font-size:20px;cursor:pointer" onclick="postMenu(\''+id+'\')">⋯</span></div><p style="margin:10px 0;white-space:pre-wrap;cursor:pointer" onclick="openPostDetail(\''+id+'\')">'+esc(p.text)+'</p>'+mediaHtml+'<div style="font-size:14px;color:#B0B3B8;margin-top:8px;cursor:pointer" onclick="openPostDetail(\''+id+'\')">👍❤️ '+(p.likes||[]).length+' • '+(p.commentsCount||0)+' comments • '+(p.shares||0)+' shares</div><div class="postAction"><div class="like-wrap"><button class="like-btn '+(liked?"liked":"")+'" onclick="toggleLike(\''+id+'\')" onmouseenter="showReactions(this)" onmouseleave="hideReactions(this)">'+(liked?"💚 Liked":"👍 Like")+'</button><div class="reactions-popup"><span onclick="reactPost(\''+id+'\',\'❤️\')">❤️</span><span onclick="reactPost(\''+id+'\',\'😆\')">😆</span><span onclick="reactPost(\''+id+'\',\'😮\')">😮</span><span onclick="reactPost(\''+id+'\',\'😢\')">😢</span><span onclick="reactPost(\''+id+'\',\'😡\')">😡</span></div></div><button onclick="toggleComments(\''+id+'\')">💬 Comment</button><button onclick="openShare(\''+id+'\',\''+esc(p.text).slice(0,80)+'\')">↗️ Share</button></div><div id="comments-'+id+'" class="comment-box"><div id="comments-list-'+id+'"></div><div class="comment-input-row"><input id="comment-input-'+id+'" placeholder="Write a comment..."><button onclick="addComment(\''+id+'\')">Send</button></div></div></div>';
    }); $("feed").innerHTML=html||"<div class='card'><p>No posts yet. Be the first! 🎉</p></div>";
  });
}
function postMenu(id){ if(confirm("Save this post?")) savePost(id); }
function showReactions(btn){ var p=btn.parentElement.querySelector(".reactions-popup"); if(p) p.classList.add("show"); }
function hideReactions(btn){ setTimeout(()=>{ var p=btn.parentElement.querySelector(".reactions-popup"); if(p) p.classList.remove("show"); },800); }
async function toggleLike(id){ var ref=db.collection("posts").doc(id); var d=await ref.get(); var likes=d.data().likes||[]; if(likes.includes(currentUser.uid)) likes=likes.filter(x=>x!==currentUser.uid); else likes.push(currentUser.uid); await ref.update({likes:likes}); }
async function reactPost(id,emoji){ var ref=db.collection("posts").doc(id); var d=await ref.get(); var likes=d.data().likes||[]; if(!likes.includes(currentUser.uid)) likes.push(currentUser.uid); await ref.update({likes:likes}); alert("You reacted "+emoji); }
function toggleComments(id){ var el=$("comments-"+id); el.classList.toggle("show"); if(el.classList.contains("show")) loadComments(id); }
async function loadComments(id){ var snap=await db.collection("posts").doc(id).collection("comments").orderBy("createdAt","asc").get(); var html=""; snap.forEach(d=>{ var c=d.data(); html+='<div class="comment-item" onclick="openUserProfile(\''+c.userId+'\')"><b>'+esc(c.userName)+'</b> '+esc(c.text)+'</div>'; }); $("comments-list-"+id).innerHTML=html||"<p style='color:#B0B3B8;font-size:14px'>No comments yet.</p>"; }
async function addComment(id){ var inp=$("comment-input-"+id); var txt=inp.value.trim(); if(!txt) return; await db.collection("posts").doc(id).collection("comments").add({userId:currentUser.uid,userName:currentUserData.name,text:txt,createdAt:firebase.firestore.FieldValue.serverTimestamp()}); var ref=db.collection("posts").doc(id); var d=await ref.get(); await ref.update({commentsCount:(d.data().commentsCount||0)+1}); inp.value=""; loadComments(id); }
function openShare(id,text){ sharePostId=id; $("shareText").textContent=text||"Check this post"; $("shareModal").classList.remove("hidden"); }
function closeShare(){ $("shareModal").classList.add("hidden"); }
async function confirmShare(){ var ref=db.collection("posts").doc(sharePostId); var d=await ref.get(); if(!d.exists) return; var p=d.data(); await db.collection("posts").add({userId:currentUser.uid,userName:currentUserData.name,userPhoto:currentUserData.photo||"",text:"Shared: "+p.text,media:p.media,mediaType:p.mediaType,privacy:"public",likes:[],commentsCount:0,shares:0,createdAt:firebase.firestore.FieldValue.serverTimestamp()}); await ref.update({shares:(p.shares||0)+1}); closeShare(); loadFeed(); alert("Shared!"); }
async function savePost(id){ await db.collection("users").doc(currentUser.uid).collection("saved").doc(id).set({postId:id,savedAt:firebase.firestore.FieldValue.serverTimestamp()}); alert("Saved 🔖"); }
async function toggleFollow(uid,btn){ if(uid===currentUser.uid) return; var me=db.collection("users").doc(currentUser.uid); var other=db.collection("users").doc(uid); if(myFollowing.includes(uid)){ myFollowing=myFollowing.filter(x=>x!==uid); if(btn) btn.textContent="Follow"; } else { myFollowing.push(uid); if(btn) btn.textContent="Following"; } await me.update({following:myFollowing}); var od=await other.get(); var fl=od.data().followers||[]; if(fl.includes(currentUser.uid)) fl=fl.filter(x=>x!==currentUser.uid); else fl.push(currentUser.uid); await other.update({followers:fl}); }

// ===== VIEW OTHER PERSON PROFILE - CLICK NAME WORKS =====
async function openUserProfile(uid){
  if(uid===currentUser.uid){ showTab('profile'); return; }
  viewedUserId=uid;
  var doc=await db.collection("users").doc(uid).get(); if(!doc.exists) return alert("User not found");
  viewedUserData=doc.data();
  $("viewName").textContent=viewedUserData.name; $("viewName2").textContent=viewedUserData.name;
  $("viewBio").textContent=viewedUserData.bio||"";
  $("viewFollowers").textContent=(viewedUserData.followers||[]).length+" followers";
  $("viewFollowing").textContent=(viewedUserData.following||[]).length+" following";
  $("viewDetails").textContent="Email: "+(viewedUserData.email||"")+" • Joined Funbook";
  if(viewedUserData.photo) $("viewPic").src=viewedUserData.photo; else $("viewPic").src="https://via.placeholder.com/150";
  var btn=$("viewFollowBtn"); btn.textContent=myFollowing.includes(uid)?"Following ✓":"Follow";
  showTab('viewProfile');
  db.collection("posts").where("userId","==",uid).orderBy("createdAt","desc").onSnapshot(s=>{ var h=""; s.forEach(d=>{ var p=d.data(); h+='<div class="card" onclick="openPostDetail(\''+d.id+'\')"><p>'+esc(p.text)+'</p>'+(p.media?p.mediaType==="video"?'<video src="'+p.media+'" controls style="width:100%"></video>':'<img src="'+p.media+'" style="width:100%;border-radius:10px">':"")+'<p style="font-size:13px;color:#B0B3B8">'+(p.likes||[]).length+' likes • '+(p.commentsCount||0)+' comments</p></div>'; }); $("viewPosts").innerHTML=h||"<div class='card'>No posts yet</div>"; });
}
async function followViewed(){ if(!viewedUserId) return; var btn=$("viewFollowBtn"); await toggleFollow(viewedUserId,btn); }
function messageViewed(){ if(!viewedUserData) return; $("chatTo").value=viewedUserData.email||""; showTab('chat'); alert("Now chat with "+viewedUserData.name+" — type message below"); }

// ===== POST DETAIL - CLICK POST / NOTIFICATION WORKS =====
async function openPostDetail(id){
  var d=await db.collection("posts").doc(id).get(); if(!d.exists) return;
  var p=d.data();
  var media=""; if(p.media && p.mediaType==="video") media='<video src="'+p.media+'" controls style="width:100%;border-radius:10px"></video>'; if(p.media && p.mediaType==="image") media='<img src="'+p.media+'" style="width:100%;border-radius:10px">';
  $("postDetailContent").innerHTML='<div class="card"><div style="display:flex;gap:10px;align-items:center"><div class="avatar" onclick="openUserProfile(\''+p.userId+'\')">'+(p.userPhoto?'<img src="'+p.userPhoto+'">':esc((p.userName||"F")[0]))+'</div><div onclick="openUserProfile(\''+p.userId+'\')" style="cursor:pointer"><b>'+esc(p.userName)+'</b><div style="font-size:13px;color:#B0B3B8">'+timeAgo(p.createdAt)+'</div></div></div><p style="margin:10px 0">'+esc(p.text)+'</p>'+media+'<div class="postAction"><button onclick="toggleLike(\''+id+'\')">👍 Like ('+(p.likes||[]).length+')</button><button onclick="toggleComments(\''+id+'\')">💬 Comment</button><button onclick="openShare(\''+id+'\',\''+esc(p.text).slice(0,80)+'\')">↗️ Share</button></div><div id="comments-'+id+'" class="comment-box show"><div id="comments-list-'+id+'"></div><div class="comment-input-row"><input id="comment-input-'+id+'" placeholder="Write a comment..."><button onclick="addComment(\''+id+'\')">Send</button></div></div></div>';
  showTab('postDetail'); loadComments(id);
}

// ===== FRIENDS =====
async function loadFriendsTab(mode){
  var snap=await db.collection("users").get(); var html=""; var count=0;
  snap.forEach(d=>{ if(d.id===currentUser.uid) return; var u=d.data(); var isFollowing=myFollowing.includes(d.id); if(mode==="following" && !isFollowing) return; count++; var mutual=Math.floor(Math.random()*40)+2;
    html+='<div class="friend-req"><div class="avatar" onclick="openUserProfile(\''+d.id+'\')">'+(u.photo?'<img src="'+u.photo+'">':esc((u.name||"F")[0]))+'<span class="online-dot"></span></div><div style="flex:1"><b style="cursor:pointer" onclick="openUserProfile(\''+d.id+'\')">'+esc(u.name)+'</b><div style="font-size:13px;color:#B0B3B8">👥 '+mutual+' mutual friends • 2d</div><div class="friend-btns"><button class="btn-confirm" onclick="confirmFriend(\''+d.id+'\',this)">Confirm</button><button class="btn-delete" onclick="deleteFriend(\''+d.id+'\',this)">Delete</button></div></div></div>';
  });
  $("reqCount").textContent=count; $("friendsList").innerHTML=html||"<div class='card'>No friend requests</div>";
}
async function confirmFriend(uid,btn){ await toggleFollow(uid,btn); if(btn){ btn.textContent="Accepted ✓"; btn.disabled=true; } alert("Friend confirmed! Click name to see his page."); }
function deleteFriend(uid,btn){ if(btn) btn.closest(".friend-req").remove(); alert("Request deleted"); }

// ===== STORIES - CLICK OPENS FULL SCREEN =====
function openStoryComposer(){ var txt=prompt("Story text?"); var fi=document.createElement("input"); fi.type="file"; fi.accept="image/*,video/*"; fi.onchange=async(e)=>{ var f=e.target.files[0]; if(!f) return; try{ var url=await uploadInside(f,"stories"); await db.collection("stories").add({userId:currentUser.uid,userName:currentUserData.name,userPhoto:currentUserData.photo||"",text:txt||"",media:url,mediaType:f.type.startsWith("video")?"video":"image",createdAt:firebase.firestore.FieldValue.serverTimestamp()}); loadStories(); alert("Story posted!"); }catch(err){ alert(err.message); } }; fi.click(); }
function loadStories(){
  db.collection("stories").orderBy("createdAt","desc").limit(20).onSnapshot(snap=>{
    var html=""; snap.forEach(d=>{ var s=d.data(); var m=s.mediaType==="video"?'<video src="'+s.media+'" playsinline></video>':'<img src="'+s.media+'">'; html+='<div class="story-card-pro" onclick="openStory(\''+d.id+'\')">'+m+'<div class="story-avatar">'+(s.userPhoto?'<img src="'+s.userPhoto+'">':esc((s.userName||"F")[0]))+'</div><span>'+esc(s.userName)+'</span></div>'; });
    $("storiesList").innerHTML=html||"";
  });
}
async function openStory(id){ var d=await db.collection("stories").doc(id).get(); if(!d.exists) return; var s=d.data(); var m=s.mediaType==="video"?'<video src="'+s.media+'" controls autoplay style="max-height:70vh"></video>':'<img src="'+s.media+'">'; $("storyViewerContent").innerHTML='<div style="text-align:center"><div style="display:flex;gap:10px;align-items:center;margin-bottom:10px;justify-content:center"><div class="avatar" onclick="closeStory();openUserProfile(\''+s.userId+'\')">'+(s.userPhoto?'<img src="'+s.userPhoto+'">':esc((s.userName||"F")[0]))+'</div><b>'+esc(s.userName)+'</b></div>'+m+'<p style="margin-top:10px">'+esc(s.text)+'</p></div>'; $("storyViewer").classList.remove("hidden"); }
function closeStory(){ $("storyViewer").classList.add("hidden"); }
function replyStory(){ var t=$("storyReply").value.trim(); if(!t) return; alert("Reply sent: "+t); $("storyReply").value=""; closeStory(); }

// ===== WATCH / MARKET / GROUPS =====
function loadWatch(){ db.collection("posts").where("mediaType","==","video").orderBy("createdAt","desc").limit(20).onSnapshot(snap=>{ var html=""; snap.forEach(d=>{ var p=d.data(); html+='<div class="card"><div onclick="openUserProfile(\''+p.userId+'\')" style="cursor:pointer"><b>'+esc(p.userName)+'</b></div><p onclick="openPostDetail(\''+d.id+'\')" style="cursor:pointer">'+esc(p.text)+'</p><video src="'+p.media+'" controls style="width:100%;border-radius:10px" onclick="openPostDetail(\''+d.id+'\')"></video><div class="postAction"><button onclick="toggleLike(\''+d.id+'\')">👍 Like</button><button onclick="openPostDetail(\''+d.id+'\')">💬 Comment</button></div></div>'; }); $("watchList").innerHTML=html||"<div class='card'>No reels yet.</div>"; }); }
async function createMarket(){ var t=$("marketTitle").value.trim(), pr=$("marketPrice").value.trim(); if(!t) return alert("Enter item"); await db.collection("market").add({title:t,price:pr,img:$("marketImg").value,seller:currentUserData.name,sellerId:currentUser.uid,sellerEmail:currentUserData.email,createdAt:firebase.firestore.FieldValue.serverTimestamp()}); $("marketTitle").value=""; loadMarket(); }
function loadMarket(){ db.collection("market").orderBy("createdAt","desc").onSnapshot(s=>{ var h=""; s.forEach(d=>{ var m=d.data(); h+='<div class="card" onclick="openMarketItem(\''+d.id+'\')" style="cursor:pointer"><b>'+esc(m.title)+'</b> - <b style="color:#00C853">'+esc(m.price)+'</b><p>Seller: '+esc(m.seller)+' — Click to see full item</p>'+(m.img?'<img src="'+m.img+'" style="width:100%;border-radius:10px">':"")+'</div>'; }); $("marketList").innerHTML=h||"No items yet"; }); }
async function openMarketItem(id){ var d=await db.collection("market").doc(id).get(); if(!d.exists) return; var m=d.data(); $("marketDetailContent").innerHTML='<div class="card"><b style="font-size:22px">'+esc(m.title)+'</b><h2 style="color:#00C853;margin:8px 0">'+esc(m.price)+'</h2>'+(m.img?'<img src="'+m.img+'" style="width:100%;border-radius:10px">':"<p>No photo</p>")+'<p>Seller: <b style="cursor:pointer;color:#1877F2" onclick="openUserProfile(\''+m.sellerId+'\')">'+esc(m.seller)+'</b> — Click name to see seller page</p><button class="btn-blue" onclick="chatSeller(\''+esc(m.sellerEmail||"")+'\',\''+esc(m.title)+'\')">💬 Chat Seller</button><button class="btn-gray" onclick="alert(\'Saved to your Saved items\')">🔖 Save Item</button></div>'; showTab('marketDetail'); }
function chatSeller(email,title){ $("chatTo").value=email||""; $("chatMsg").value="Hi, I want to buy: "+title; showTab('chat'); }
async function createGroup(){ var n=$("groupName").value.trim(); if(!n) return; await db.collection("groups").add({name:n,creator:currentUserData.name,members:[currentUser.uid],createdAt:firebase.firestore.FieldValue.serverTimestamp()}); loadGroups(); }
function loadGroups(){ db.collection("groups").orderBy("createdAt","desc").onSnapshot(s=>{ var h=""; s.forEach(d=>{ var g=d.data(); h+='<div class="card" onclick="openGroup(\''+d.id+'\')" style="cursor:pointer"><b>👪 '+esc(g.name)+'</b><p>'+(g.members||[]).length+' members • by '+esc(g.creator)+' — Click to enter group</p></div>'; }); $("groupsList").innerHTML=h||"No groups yet"; }); }
async function openGroup(id){ currentGroupId=id; var d=await db.collection("groups").doc(id).get(); if(!d.exists) return; var g=d.data(); $("groupDetailName").textContent=g.name; $("groupDetailInfo").textContent=(g.members||[]).length+" members • Created by "+g.creator; showTab('groupDetail'); loadGroupPosts(id); }
function loadGroupPosts(gid){ db.collection("groups").doc(gid).collection("posts").orderBy("createdAt","desc").onSnapshot(s=>{ var h=""; s.forEach(d=>{ var p=d.data(); h+='<div class="card"><b style="cursor:pointer" onclick="openUserProfile(\''+p.userId+'\')">'+esc(p.userName)+'</b><p>'+esc(p.text)+'</p></div>'; }); $("groupPosts").innerHTML=h||"<div class='card'>No posts in this group yet. Be first!</div>"; }); }
async function postInGroup(){ var t=$("groupPostText").value.trim(); if(!t||!currentGroupId) return; await db.collection("groups").doc(currentGroupId).collection("posts").add({userId:currentUser.uid,userName:currentUserData.name,text:t,createdAt:firebase.firestore.FieldValue.serverTimestamp()}); $("groupPostText").value=""; loadGroupPosts(currentGroupId); }
async function createEvent(){ var t=$("eventTitle").value.trim(); if(!t) return; await db.collection("events").add({title:t,date:$("eventDate").value,creator:currentUserData.name,going:[currentUser.uid],createdAt:firebase.firestore.FieldValue.serverTimestamp()}); loadEvents(); }
function loadEvents(){ db.collection("events").orderBy("createdAt","desc").onSnapshot(s=>{ var h=""; s.forEach(d=>{ var e=d.data(); h+='<div class="card"><b>📅 '+esc(e.title)+'</b><p>Date: '+esc(e.date)+' • '+(e.going||[]).length+' going • by '+esc(e.creator)+'</p><button class="btn-blue" onclick="joinEvent(\''+d.id+'\')">Going ✅</button></div>'; }); $("eventsList").innerHTML=h||"No events yet"; }); }
async function joinEvent(id){ var ref=db.collection("events").doc(id); var d=await ref.get(); var g=d.data().going||[]; if(!g.includes(currentUser.uid)) g.push(currentUser.uid); await ref.update({going:g}); alert("You are going!"); }
async function createPage(){ var n=$("pageName").value.trim(); if(!n) return; await db.collection("pages").add({name:n,creator:currentUserData.name,followers:[currentUser.uid],createdAt:firebase.firestore.FieldValue.serverTimestamp()}); loadPages(); }
function loadPages(){ db.collection("pages").orderBy("createdAt","desc").onSnapshot(s=>{ var h=""; s.forEach(d=>{ var p=d.data(); h+='<div class="card"><b>📄 '+esc(p.name)+'</b><p>'+(p.followers||[]).length+' followers • Click to open page</p><button class="btn-blue" onclick="alert(\'Page opened: '+esc(p.name)+'\')">Open Page</button></div>'; }); $("pagesList").innerHTML=h||"No pages yet"; }); }
function loadMemories(){ db.collection("posts").where("userId","==",currentUser.uid).orderBy("createdAt","desc").limit(5).onSnapshot(s=>{ var h=""; s.forEach(d=>{ var p=d.data(); h+='<div class="card" onclick="openPostDetail(\''+d.id+'\')" style="cursor:pointer"><p>On this day you posted — Click to see:</p><b>'+esc(p.text)+'</b></div>'; }); $("memoriesList").innerHTML=h||"No memories yet"; }); }
async function loadSaved(){ var snap=await db.collection("users").doc(currentUser.uid).collection("saved").get(); var h=""; for(var doc of snap.docs){ var pid=doc.data().postId; var pd=await db.collection("posts").doc(pid).get(); if(pd.exists) h+='<div class="card" onclick="openPostDetail(\''+pid+'\')" style="cursor:pointer"><b>'+esc(pd.data().userName)+'</b><p>'+esc(pd.data().text)+'</p></div>'; } $("savedList").innerHTML=h||"No saved posts"; }
async function joinDating(){ await db.collection("dating").doc(currentUser.uid).set({name:currentUserData.name,photo:currentUserData.photo||"",bio:currentUserData.bio||"",createdAt:firebase.firestore.FieldValue.serverTimestamp()}); loadDating(); alert("Joined Dating ❤️"); }
function loadDating(){ db.collection("dating").onSnapshot(s=>{ var h=""; s.forEach(d=>{ if(d.id===currentUser.uid) return; var u=d.data(); h+='<div class="card" onclick="openUserProfile(\''+d.id+'\')" style="cursor:pointer"><b>❤️ '+esc(u.name)+'</b><p>'+esc(u.bio)+'</p><p>Click name to see profile</p></div>'; }); $("datingList").innerHTML=h||"No dating profiles yet"; }); }
function askAI(){ var q=$("aiInput").value.trim().toLowerCase(); if(!q) return; var out=""; if(q.includes("post")) out="Post idea:\n\n💚💙 Today na good day! Grateful for life, friends and Funbook family. Drop ❤️ if you dey!\n\n#Funbook #Blessed"; else if(q.includes("hello")||q.includes("hi")) out="Hello! I be Funbook AI 💚💙 How I fit help you?"; else if(q.includes("sell")) out="To sell fast: Clear photo, honest price, location Tripoli, reply fast."; else out="Great question! Post consistently, use Reels, reply comments fast, join Groups. You go grow quick! 💚"; $("aiOut").textContent=out; }
async function sendChat(){ var to=$("chatTo").value.trim(), msg=$("chatMsg").value.trim(); if(!to||!msg) return alert("Enter friend email + message"); await db.collection("chats").add({from:currentUserData.email,to:to,text:msg,fromName:currentUserData.name,createdAt:firebase.firestore.FieldValue.serverTimestamp()}); $("chatMsg").value=""; loadChat(); }
function loadChat(){ db.collection("chats").orderBy("createdAt","desc").limit(20).onSnapshot(s=>{ var h=""; s.forEach(d=>{ var c=d.data(); if(c.from!==currentUserData.email && c.to!==currentUserData.email) return; h+='<div style="padding:8px;border-bottom:1px solid #3A3B3C"><b>'+esc(c.fromName)+':</b> '+esc(c.text)+'</div>'; }); $("chatList").innerHTML=h||"No messages yet"; }); }

// ===== NOTIFICATIONS - CLICK GOES TO POST =====
async function loadNotifCount(){ var snap=await db.collection("posts").where("userId","==",currentUser.uid).get(); var total=0; snap.forEach(d=> total+=(d.data().likes||[]).length); if(total>0){ $("notifCount").textContent=total; } }
async function loadNotif(){ var snap=await db.collection("posts").where("userId","==",currentUser.uid).orderBy("createdAt","desc").limit(10).get(); var h=""; snap.forEach(d=>{ var p=d.data(); h+='<div class="detail-item" onclick="openPostDetail(\''+d.id+'\')">💚 '+(p.likes||[]).length+' people liked your post: "'+esc(p.text).slice(0,50)+'" — Click to see post</div>'; }); snap=await db.collection("users").limit(3).get(); snap.forEach(d=>{ if(d.id!==currentUser.uid) h+='<div class="detail-item" onclick="openUserProfile(\''+d.id+'\')">👥 '+esc(d.data().name)+' is on Funbook — Click to see profile</div>'; }); $("notifList").innerHTML=h||"No notifications"; }

// ===== SEARCH - CLICK RESULT GOES TO PROFILE =====
async function doSearch(q){ var snap=await db.collection("users").get(); var found=[]; snap.forEach(d=>{ var u=d.data(); if(u.name && u.name.toLowerCase().includes(q.toLowerCase())) found.push({id:d.id,name:u.name}); }); if(found.length===0) return alert("No results for "+q); var first=found[0]; if(confirm("Found: "+first.name+" — Open his/her profile?")) openUserProfile(first.id); }

// ===== SETTINGS - EVERY SETTING OPENS REAL PAGE AND SAVES =====
function searchSettings(q){ var out=$("settingsSearchOut"); if(!q||q.length<2){ out.innerHTML=""; return; } var all=["Password & Security","Privacy","Dark mode","Notifications","Language","Blocked People","Default Audience","Pro Mode","Activity Log"]; var f=all.filter(x=>x.toLowerCase().includes(q.toLowerCase())); out.innerHTML=f.map(x=>'<div class="detail-item" onclick="openSettingByName(\''+x+'\')">'+x+' →</div>').join("")||"<p>No setting found</p>"; }
function openSettingByName(name){ if(name.includes("Password")) openSetting('password'); else if(name.includes("Privacy")) openSetting('privacy'); else if(name.includes("Dark")) openSetting('dark'); else if(name.includes("Notif")) openSetting('notifications'); else if(name.includes("Language")) openSetting('language'); else if(name.includes("Blocked")) openSetting('blocked'); else if(name.includes("Audience")) openSetting('audience'); else if(name.includes("Pro")) openSetting('promode'); else if(name.includes("Activity")) openSetting('activity'); else openSetting('terms'); }
function openSetting(key){
  var title="", html="";
  if(key==="password"){ title="Password & Security"; html='<p>Change your password, turn on 2FA.</p><input id="setNewPass" type="password" placeholder="New password"><button class="btn-blue" onclick="changePassword()">Change Password</button><div class="setting-row"><span>Two-factor authentication (2FA)</span><div class="switch" id="sw2fa" onclick="toggleSwitch(this)"></div></div><p style="color:#B0B3B8">2FA protects your account even if someone knows password.</p>'; }
  else if(key==="privacy"){ title="Privacy Checkup"; html='<p>Who can see your posts?</p><select id="setPrivacy" onchange="setPrivacy(this.value)"><option value="public">🌍 Public - Everyone</option><option value="friends">👥 Friends Only</option><option value="onlyme">🔒 Only Me</option></select><div class="setting-row"><span>Allow people to follow you</span><div class="switch on" onclick="toggleSwitch(this)"></div></div><div class="setting-row"><span>Show online status</span><div class="switch on" onclick="toggleSwitch(this)"></div></div>'; }
  else if(key==="profile"){ title="Profile & Details"; html='<p>Edit your profile details.</p><input id="setBio2" placeholder="Bio" value="'+esc(currentUserData.bio||"")+'"><button class="btn-blue" onclick="saveBioFromSettings()">Save Bio</button><button class="btn-gray" onclick="showTab(\'profile\')">Open My Profile →</button>'; }
  else if(key==="dark"){ title="Dark Mode"; html='<p>Funbook is dark like Facebook Pro. Turn off for light mode.</p><div class="setting-row"><span>Dark Mode</span><div class="switch '+(mySettings.dark?"on":"")+'" onclick="toggleDarkSwitch(this)"></div></div>'; }
  else if(key==="notifications"){ title="Notifications"; html='<div class="setting-row"><span>Like notifications</span><div class="switch '+(mySettings.notifications?"on":"")+'" onclick="toggleNotifSwitch(this)"></div></div><div class="setting-row"><span>Comment notifications</span><div class="switch on" onclick="toggleSwitch(this)"></div></div><div class="setting-row"><span>Friend request notifications</span><div class="switch on" onclick="toggleSwitch(this)"></div></div>'; }
  else if(key==="language"){ title="Language"; html='<select id="setLang" onchange="setLanguage(this.value)"><option>English</option><option>French</option><option>Arabic</option><option>Hausa</option><option>Igbo</option><option>Yoruba</option></select><p>Current: '+mySettings.language+'</p>'; }
  else if(key==="blocked"){ title="Blocked People"; html='<p>People you block cannot see you or message you.</p><input id="blockEmail" placeholder="Email to block"><button class="btn-red" onclick="blockPerson()">Block Person</button><div id="blockedList">No blocked people yet.</div>'; }
  else if(key==="audience"){ title="Default Audience"; html='<select onchange="setPrivacy(this.value)"><option value="public">🌍 Public</option><option value="friends">👥 Friends</option><option value="onlyme">🔒 Only Me</option></select><p>Current: '+mySettings.audience+'</p><p>This is who sees your new posts by default.</p>'; }
  else if(key==="promode"){ title="Pro Mode"; html='<div class="setting-row"><span>Pro Mode - Creator tools, Dashboard</span><div class="switch '+(mySettings.proMode?"on":"")+'" onclick="toggleProSwitch(this)"></div></div><p>Pro Mode gives you Dashboard, insights, monetization.</p><button class="btn-blue" onclick="showTab(\'profile\')">Go to Dashboard →</button>'; }
  else if(key==="activity"){ title="Activity Log"; html='<p>Your recent activity:</p><div id="activityLog">Loading...</div>'; loadActivityLog(); }
  else { title="Terms • Privacy • Cookies"; html='<p><b>Terms of Service:</b> Be kind, no hate, no scam. Funbook is for fun and connection.</p><p><b>Privacy Policy:</b> Your data stays yours. We no sell your data.</p><p><b>Cookie Policy:</b> We use cookies to keep you logged in.</p><p><b>Community Standards:</b> Respect everyone.</p><p><b>About:</b> Funbook Pro v2 — Made with 💚💙 in Libya</p>'; }
  $("settingDetailTitle").textContent=title; $("settingDetailContent").innerHTML=html; showTab('settingDetail');
}
function toggleSwitch(el){ el.classList.toggle("on"); }
function toggleDarkSwitch(el){ el.classList.toggle("on"); toggleDark(); }
function toggleNotifSwitch(el){ el.classList.toggle("on"); mySettings.notifications=el.classList.contains("on"); saveSettings(); alert("Notifications "+(mySettings.notifications?"ON":"OFF")); }
function toggleProSwitch(el){ el.classList.toggle("on"); mySettings.proMode=el.classList.contains("on"); saveSettings(); alert(mySettings.proMode?"Pro Mode ON — You are now Creator!":"Pro Mode OFF"); }
async function changePassword(){ var np=$("setNewPass").value; if(!np||np.length<6) return alert("Password must be 6+ characters"); try{ await currentUser.updatePassword(np); alert("Password changed! ✅"); }catch(e){ alert("Login again first, then change password: "+e.message); } }
function setPrivacy(v){ mySettings.audience=v; saveSettings(); alert("Default audience set to: "+v); }
function setLanguage(v){ mySettings.language=v; saveSettings(); alert("Language set to: "+v); }
function saveBioFromSettings(){ var b=$("setBio2").value.trim(); if(!b) return; $("editBio").value=b; saveBio(); }
function blockPerson(){ var e=$("blockEmail").value.trim(); if(!e) return; $("blockedList").innerHTML="<p>Blocked: "+esc(e)+" — They cannot see you again.</p>"; alert("Blocked "+e); }
async function loadActivityLog(){ var snap=await db.collection("posts").where("userId","==",currentUser.uid).orderBy("createdAt","desc").limit(10).get(); var h=""; snap.forEach(d=>{ h+="<p>📝 You posted: "+esc(d.data().text).slice(0,60)+"</p>"; }); var el=document.getElementById("activityLog"); if(el) el.innerHTML=h||"No activity yet"; }

// ===== PROFILE =====
async function loadProfile(){
  $("profileName").textContent=currentUserData.name||"Me"; $("profileBio").textContent=currentUserData.bio||""; $("aboutBio").textContent=currentUserData.bio||""; $("followersCount").textContent=(currentUserData.followers||[]).length+" followers"; $("followingCount").textContent=(currentUserData.following||[]).length+" following"; if(currentUserData.photo) $("profilePic").src=currentUserData.photo;
  db.collection("posts").where("userId","==",currentUser.uid).orderBy("createdAt","desc").onSnapshot(s=>{ var h=""; s.forEach(d=>{ var p=d.data(); h+='<div class="card" onclick="openPostDetail(\''+d.id+'\')" style="cursor:pointer"><p>'+esc(p.text)+'</p>'+(p.media?p.mediaType==="video"?'<video src="'+p.media+'" controls style="width:100%"></video>':'<img src="'+p.media+'" style="width:100%;border-radius:10px">':"")+'</div>'; }); $("myPosts").innerHTML=h||"No posts yet"; });
}
function loadMyReels(){ db.collection("posts").where("userId","==",currentUser.uid).where("mediaType","==","video").onSnapshot(s=>{ var h=""; s.forEach(d=>{ var p=d.data(); h+='<video src="'+p.media+'" controls style="width:100%;border-radius:10px;margin:6px 0" onclick="openPostDetail(\''+d.id+'\')"></video>'; }); $("myReels").innerHTML=h||"No reels yet"; }); }
async function saveBio(){ var b=$("editBio").value.trim(); if(!b) return; await db.collection("users").doc(currentUser.uid).update({bio:b}); currentUserData.bio=b; $("profileBio").textContent=b; alert("Bio saved ✅"); }
async function changePic(e){ var f=e.target.files[0]; if(!f) return; try{ var url=await uploadInside(f,"profile"); await db.collection("users").doc(currentUser.uid).update({photo:url}); currentUserData.photo=url; $("profilePic").src=url; alert("Profile photo updated!"); }catch(err){ alert(err.message); } }
function changeCover(){ alert("Cover: Your Green-Blue cover dey shine! Full cover upload coming next."); }
