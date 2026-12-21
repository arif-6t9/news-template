const canvas=document.getElementById("poster"),ctx=canvas.getContext("2d"),W=canvas.width,H=canvas.height;
const template=new Image();template.src="assets/news-template.png";
const state={news:null,logo:null,sponsor:null};
const targets={news:{w:1122,h:790,title:"নিউজের ছবি Crop / Resize"},logo:{w:110,h:110,title:"লোগো Crop / Resize"},sponsor:{w:990,h:102,title:"স্পনসর ছবি Crop / Resize"}};
const $=id=>document.getElementById(id);
let pending={image:null,key:null,target:null};
function roundedRect(c,x,y,w,h,r,fill,stroke){c.beginPath();c.roundRect(x,y,w,h,r);if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=2;c.stroke()}}
function loadFile(file,key){if(!file)return;if(!file.type.startsWith("image/")){alert("অনুগ্রহ করে একটি ছবি নির্বাচন করুন।");return}
 const reader=new FileReader();reader.onload=()=>{const img=new Image();img.onload=()=>openCrop(img,key);img.src=reader.result};reader.readAsDataURL(file)}
function openCrop(img,key){pending={image:img,key,target:targets[key]};$("cropTitle").textContent=pending.target.title;$("zoom").value=1;$("posX").value=50;$("posY").value=50;$("fitMode").checked=false;$("zoomValue").textContent="1.0×";$("cropModal").classList.add("open");$("cropModal").setAttribute("aria-hidden","false");drawCropPreview()}
function cropRect(img,ratio,zoom,xp,yp){let cw=img.width,ch=cw/ratio;if(ch>img.height){ch=img.height;cw=ch*ratio}cw/=zoom;ch/=zoom;const sx=(img.width-cw)*(xp/100),sy=(img.height-ch)*(yp/100);return{x:sx,y:sy,w:cw,h:ch}}
function renderCrop(targetW,targetH,preview=false){const img=pending.image;if(!img)return null;const ratio=targetW/targetH,fit=$("fitMode").checked;
 const out=document.createElement("canvas");out.width=targetW;out.height=targetH;const c=out.getContext("2d");
 if(fit){const scale=Math.min(targetW/img.width,targetH/img.height),dw=img.width*scale,dh=img.height*scale;c.fillStyle="#fff";c.fillRect(0,0,targetW,targetH);c.drawImage(img,(targetW-dw)/2,(targetH-dh)/2,dw,dh)}
 else{const r=cropRect(img,ratio,Number($("zoom").value),Number($("posX").value),Number($("posY").value));c.drawImage(img,r.x,r.y,r.w,r.h,0,0,targetW,targetH)}
 return out}
function drawCropPreview(){if(!pending.image)return;const cv=$("cropPreview"),ratio=pending.target.w/pending.target.h;let pw=700,ph=pw/ratio;if(ph>420){ph=420;pw=ph*ratio}cv.width=Math.round(pw);cv.height=Math.round(ph);const out=renderCrop(cv.width,cv.height);cv.getContext("2d").clearRect(0,0,cv.width,cv.height);cv.getContext("2d").drawImage(out,0,0)}
function closeCrop(){ $("cropModal").classList.remove("open");$("cropModal").setAttribute("aria-hidden","true");pending={image:null,key:null,target:null}}
["zoom","posX","posY","fitMode"].forEach(id=>$(id).addEventListener("input",()=>{if(id==="zoom")$("zoomValue").textContent=Number($("zoom").value).toFixed(1)+"×";drawCropPreview()}));
// Mobile gestures: pinch with two fingers to zoom, drag with one finger to reposition.
const cropCanvas = $("cropPreview");
const activePointers = new Map();
let pinchStartDistance = 0, pinchStartZoom = 1;
let dragStart = null;

function pointerDistance(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}
function updateCropFromGesture(){
  if(activePointers.size >= 2){
    const pts=[...activePointers.values()];
    const dist=pointerDistance(pts[0],pts[1]);
    if(!pinchStartDistance){pinchStartDistance=dist;pinchStartZoom=Number($("zoom").value)||1;}
    const next=Math.max(1,Math.min(3,pinchStartZoom*(dist/pinchStartDistance)));
    $("zoom").value=next.toFixed(2);
    $("zoomValue").textContent=next.toFixed(1)+"×";
    drawCropPreview();
  } else if(activePointers.size===1 && dragStart){
    const p=[...activePointers.values()][0];
    const dx=p.x-dragStart.x, dy=p.y-dragStart.y;
    const maxX=Number($("posX").max), maxY=Number($("posY").max);
    const scaleFactor=Math.max(0.15,Number($("zoom").value));
    $("posX").value=Math.max(0,Math.min(maxX,dragStart.posX-dx*0.16/scaleFactor));
    $("posY").value=Math.max(0,Math.min(maxY,dragStart.posY-dy*0.16/scaleFactor));
    drawCropPreview();
  }
}
cropCanvas.addEventListener("pointerdown",e=>{
  e.preventDefault();
  cropCanvas.setPointerCapture(e.pointerId);
  activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(activePointers.size===1){
    dragStart={x:e.clientX,y:e.clientY,posX:Number($("posX").value),posY:Number($("posY").value)};
  } else if(activePointers.size===2){
    const pts=[...activePointers.values()];
    pinchStartDistance=pointerDistance(pts[0],pts[1]);
    pinchStartZoom=Number($("zoom").value)||1;
    dragStart=null;
  }
});
cropCanvas.addEventListener("pointermove",e=>{
  if(!activePointers.has(e.pointerId))return;
  activePointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  updateCropFromGesture();
});
function endCropPointer(e){
  activePointers.delete(e.pointerId);
  if(activePointers.size<2)pinchStartDistance=0;
  if(activePointers.size===1){
    const p=[...activePointers.values()][0];
    dragStart={x:p.x,y:p.y,posX:Number($("posX").value),posY:Number($("posY").value)};
  } else dragStart=null;
}
cropCanvas.addEventListener("pointerup",endCropPointer);
cropCanvas.addEventListener("pointercancel",endCropPointer);
cropCanvas.addEventListener("lostpointercapture",endCropPointer);

$("applyCrop").addEventListener("click",()=>{
  if(!pending.image || !pending.key || !pending.target) return;
  // Keep the target key before closing the modal, because closeCrop() clears pending.
  const targetKey = pending.key;
  const out = renderCrop(pending.target.w, pending.target.h);
  const dataUrl = out.toDataURL("image/png");
  const img = new Image();
  img.onload = () => {
    state[targetKey] = img;   // Replaces the previous image for this slot.
    draw();
  };
  img.onerror = () => alert("ছবিটি প্রসেস করা যায়নি। অন্য ছবি দিয়ে চেষ্টা করুন।");
  img.src = dataUrl;
  closeCrop();
});
$("cancelCrop").addEventListener("click",closeCrop);$("cancelCrop2").addEventListener("click",closeCrop);
$("cropModal").addEventListener("click",e=>{if(e.target===$("cropModal"))closeCrop()});
function coverImage(img,x,y,w,h){const scale=Math.max(w/img.width,h/img.height),sw=w/scale,sh=h/scale,sx=(img.width-sw)/2,sy=(img.height-sh)/2;ctx.drawImage(img,sx,sy,sw,sh,x,y,w,h)}
function containImage(img,x,y,w,h){const scale=Math.min(w/img.width,h/img.height),dw=img.width*scale,dh=img.height*scale;ctx.drawImage(img,x+(w-dw)/2,y+(h-dh)/2,dw,dh)}
function drawGlobe(){ctx.save();ctx.shadowColor="#24334a40";ctx.shadowBlur=20;ctx.beginPath();ctx.arc(99,99,67,0,Math.PI*2);ctx.fillStyle="#fff";ctx.fill();ctx.shadowBlur=0;ctx.lineWidth=5;ctx.strokeStyle="#1769d2";ctx.stroke();if(state.logo){ctx.save();ctx.beginPath();ctx.arc(99,99,55,0,Math.PI*2);ctx.clip();containImage(state.logo,44,44,110,110);ctx.restore()}else{ctx.beginPath();ctx.arc(99,99,43,0,Math.PI*2);ctx.fillStyle="#17243b";ctx.fill();ctx.fillStyle="#fff";ctx.font="48px Arial";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("◎",99,99);ctx.font="bold 11px Arial";ctx.fillText("NEWS",99,125)}ctx.restore()}
function wrapText(text,maxWidth,font){ctx.font=font;const words=text.split(/\s+/),lines=[];let line="";for(const word of words){const test=line?line+" "+word:word;if(ctx.measureText(test).width>maxWidth&&line){lines.push(line);line=word}else line=test}if(line)lines.push(line);return lines}
function getDate(){if($("dateMode").value==="manual"&&$("manualDate").value.trim())return $("manualDate").value.trim();return new Intl.DateTimeFormat("bn-BD",{day:"numeric",month:"long",year:"numeric"}).format(new Date())}
function draw(){ctx.clearRect(0,0,W,H);ctx.fillStyle="#ffffff";ctx.fillRect(0,0,W,H);if(template.complete&&template.naturalWidth)ctx.drawImage(template,0,0,W,H);else{ctx.fillStyle="#ffffff";ctx.fillRect(0,0,W,H)}
 // The only replaceable news-photo area is the single large panel at the top.
 if(state.news){
   // The template's upper photo panel ends at the blue separator.
   // Match crop dimensions to that panel, then redraw the real separator artwork.
   ctx.save();
   ctx.beginPath();ctx.rect(0,0,W,790);ctx.clip();
   coverImage(state.news,0,0,W,790);
   ctx.restore();
   if(template.complete&&template.naturalWidth){
     // Source coordinates are from the original 1229 x 1536 template.
     // This restores the original blue/white separator without exposing the
     // template's sample photograph underneath it.
     ctx.drawImage(template,0,865,1229,65,0,790,W,59);
   }
 }
 drawGlobe();
 // Date sits above the headline at the upper-right; no location icon/label is rendered.
 ctx.save();ctx.fillStyle="#1761bd";ctx.font='600 25px "Noto Sans Bengali",sans-serif';ctx.textAlign="right";ctx.textBaseline="top";ctx.fillText(getDate(),1040,842,800);ctx.restore();
 const headline=$("headline").value.trim();if(headline){const fs=headline.length>125?39:headline.length>85?45:52,font=`700 ${fs}px "Noto Sans Bengali",sans-serif`,lines=wrapText(headline,900,font).slice(0,4);ctx.save();ctx.fillStyle="#17243b";ctx.textAlign="left";ctx.textBaseline="top";ctx.font=font;let y=900;for(const line of lines){ctx.fillText(line,116,y);y+=fs*1.42}ctx.restore()}
 if(state.sponsor){ctx.save();roundedRect(ctx,44,1247,1034,130,18,"#fff");containImage(state.sponsor,65,1260,990,102);ctx.restore()}
}
$("newsPhoto").addEventListener("change",e=>{loadFile(e.target.files[0],"news");e.target.value=""});
$("logoPhoto").addEventListener("change",e=>{loadFile(e.target.files[0],"logo");e.target.value=""});
$("sponsorPhoto").addEventListener("change",e=>{loadFile(e.target.files[0],"sponsor");e.target.value=""});
$("headline").addEventListener("input",()=>{$("charCount").textContent=`${$("headline").value.length}/220`;draw()});
$("dateMode").addEventListener("change",()=>{$("manualDate").disabled=$("dateMode").value!=="manual";draw()});
$("manualDate").addEventListener("input",draw);
$("resetBtn").addEventListener("click",()=>{$("headline").value="";$("charCount").textContent="0/220";$("dateMode").value="auto";$("manualDate").value="";$("manualDate").disabled=true;["newsPhoto","logoPhoto","sponsorPhoto"].forEach(id=>$(id).value="");state.news=state.logo=state.sponsor=null;draw()});
$("downloadBtn").addEventListener("click",()=>{draw();const a=document.createElement("a");a.download="news-poster-"+new Date().toISOString().slice(0,10)+".png";a.href=canvas.toDataURL("image/png");a.click()});
template.onload=draw;template.onerror=draw;draw();
