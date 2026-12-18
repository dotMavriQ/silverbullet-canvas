var Y=Object.defineProperty;var w=(e,n)=>{for(var r in n)Y(e,r,{get:n[r],enumerable:!0})};function J(e){let n=atob(e),r=n.length,o=new Uint8Array(r);for(let i=0;i<r;i++)o[i]=n.charCodeAt(i);return o}function M(e){typeof e=="string"&&(e=new TextEncoder().encode(e));let n="",r=e.byteLength;for(let o=0;o<r;o++)n+=String.fromCharCode(e[o]);return btoa(n)}var Lr=new Uint8Array(16),X=200,Z=class{constructor(e="",n=1e3){this.prefix=e,this.maxCaptureSize=n,this.prefix=e,this.originalConsole={log:console.log.bind(console),info:console.info.bind(console),warn:console.warn.bind(console),error:console.error.bind(console),debug:console.debug.bind(console)},this.patchConsole()}prefix;maxCaptureSize;originalConsole;logBuffer=[];recentEntries=[];forward;forwarding=!1;patchConsole(){let e=n=>(...r)=>{let o=this.prefix?[this.prefix,...r]:r;this.originalConsole[n](...o),this.captureLog(n,r)};console.log=e("log"),console.info=e("info"),console.warn=e("warn"),console.error=e("error"),console.debug=e("debug")}captureLog(e,n){let r={level:e,timestamp:Date.now(),message:n.map(o=>{if(typeof o=="string")return o;try{return JSON.stringify(o)}catch{return String(o)}}).join(" ")};if(this.logBuffer.push(r),this.recentEntries.push(r),this.recentEntries.length>X&&this.recentEntries.shift(),this.forward&&!this.forwarding){this.forwarding=!0;try{this.forward(r)}catch{}finally{this.forwarding=!1}}this.logBuffer.length>this.maxCaptureSize&&this.logBuffer.shift()}forwardTo(e){this.forward=e}async postToServer(e,n){if(this.logBuffer.length>0){let o=[...this.logBuffer];this.logBuffer=[];try{if(!(await fetch(e,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(o.map(c=>({...c,source:n})))})).ok)throw new Error("Failed to post logs to server")}catch(i){console.warn("Could not post logs to server",i.message),this.logBuffer.unshift(...o)}}}},T;function ee(e=""){return T=new Z(e),T}var x=e=>{throw new Error("Not initialized yet")},S=typeof window>"u"&&typeof globalThis.WebSocketPair>"u",k=new Map,P=0;S&&(globalThis.syscall=async(e,...n)=>await new Promise((r,o)=>{P++,k.set(P,{resolve:r,reject:o}),x({type:"sys",id:P,name:e,args:n})}));function O(e,n,r){S&&(x=r,self.addEventListener("message",o=>{(async()=>{let i=o.data;switch(i.type){case"inv":{let c=e[i.name];if(!c)throw new Error(`Function not loaded: ${i.name}`);try{let s=await Promise.resolve(c(...i.args||[]));x({type:"invr",id:i.id,result:s})}catch(s){console.error("An exception was thrown as a result of invoking function",i.name,"error:",s.message),x({type:"invr",id:i.id,error:s.message})}}break;case"sysr":{let c=i.id,s=k.get(c);if(!s)throw Error("Invalid request id");k.delete(c),i.error?s.reject(new Error(i.error)):s.resolve(i.result)}break}})().catch(console.error)}),x({type:"manifest",manifest:n}),ee(`[${n.name} plug]`).forwardTo(o=>x({type:"log",entry:o})))}async function te(e,n){if(typeof e!="string"){let r=new Uint8Array(await e.arrayBuffer()),o=r.length>0?M(r):void 0;n={method:e.method,headers:Object.fromEntries(e.headers.entries()),base64Body:o},e=e.url}return syscall("sandboxFetch.fetch",e,n)}globalThis.nativeFetch=globalThis.fetch;function ne(){globalThis.fetch=async(e,n)=>{let r=n?.body?M(new Uint8Array(await new Response(n.body).arrayBuffer())):void 0,o=await te(e,n&&{method:n.method,headers:n.headers,base64Body:r});return new Response(o.base64Body?J(o.base64Body):null,{status:o.status,headers:o.headers})}}S&&ne();typeof globalThis.syscall>"u"&&(globalThis.syscall=()=>{throw new Error("Not implemented here")});function t(e,...n){return globalThis.syscall(e,...n)}var Or=new Uint8Array(16);var v={};w(v,{define:()=>le,defineCategory:()=>ue,get:()=>se,getCategories:()=>ge,getSchemas:()=>fe,getValues:()=>pe,has:()=>ce,insert:()=>de,persist:()=>me,set:()=>ae});function se(e,n){return t("config.get",e,n)}function ae(e,n){return t("config.set",e,n)}function de(e,n){return t("config.insert",e,n)}function ce(e){return t("config.has",e)}function le(e,n){return t("config.define",e,n)}function ue(e){return t("config.defineCategory",e)}function pe(){return t("config.getValues")}function fe(){return t("config.getSchemas")}function ge(){return t("config.getCategories")}function me(e,n){return t("config.persist",e,n)}var g={};w(g,{acceptCompletion:()=>mn,alert:()=>ft,awaitRender:()=>Fe,chooseVersion:()=>ut,closeCompletion:()=>yn,configureVimMode:()=>bn,confirm:()=>pt,copyToClipboard:()=>St,cursorCharLeft:()=>At,cursorCharRight:()=>Rt,cursorDocEnd:()=>jt,cursorDocStart:()=>It,cursorGroupLeft:()=>Dt,cursorGroupRight:()=>zt,cursorLineBoundaryLeft:()=>Nt,cursorLineBoundaryRight:()=>Ft,cursorLineDown:()=>qt,cursorLineEnd:()=>Ut,cursorLineStart:()=>Bt,cursorLineUp:()=>Kt,cursorPageDown:()=>_t,cursorPageUp:()=>Gt,deleteCharBackward:()=>an,deleteCharForward:()=>dn,deleteGroupBackward:()=>cn,deleteGroupForward:()=>ln,deleteLine:()=>Ct,deleteLineBoundaryBackward:()=>un,deleteLineBoundaryForward:()=>pn,dispatch:()=>dt,downloadFile:()=>Ve,downloadSpaceFile:()=>He,filterBox:()=>Ye,flashNotification:()=>Qe,focus:()=>Ze,fold:()=>ht,foldAll:()=>bt,forceLint:()=>Ue,getCurrentEditor:()=>Se,getCurrentPage:()=>ye,getCurrentPageMeta:()=>xe,getCurrentPath:()=>be,getCursor:()=>Le,getDocumentCapabilities:()=>ke,getFocusedPanelSlot:()=>et,getLastOpenedMap:()=>we,getRecentlyOpenedPages:()=>ve,getSelection:()=>$e,getText:()=>Ce,getUiOption:()=>gt,getViewableExtensions:()=>Pe,goHistory:()=>_e,hidePanel:()=>Xe,hideProgress:()=>nt,indentLess:()=>$t,indentMore:()=>Lt,insertAtCursor:()=>at,insertAtPos:()=>rt,insertNewline:()=>gn,invokeCommand:()=>Me,isMobile:()=>wn,isNarrowScreen:()=>Pn,moveCursor:()=>it,moveCursorToLine:()=>st,moveLineDown:()=>Ot,moveLineUp:()=>Mt,navigate:()=>Ae,newWindow:()=>Ge,open:()=>Re,openCommandPalette:()=>ze,openNavigator:()=>Ne,openPageNavigator:()=>De,openSearchPanel:()=>kt,openUrl:()=>qe,pickIcon:()=>kn,pickMany:()=>lt,prompt:()=>ct,rebuildEditorState:()=>je,redo:()=>Pt,reloadConfigAndCommands:()=>Ke,reloadPage:()=>Be,reloadUI:()=>Ie,replaceRange:()=>ot,save:()=>Oe,selectAll:()=>Et,selectCharLeft:()=>Vt,selectCharRight:()=>Ht,selectDocEnd:()=>tn,selectDocStart:()=>en,selectGroupLeft:()=>Wt,selectGroupRight:()=>Qt,selectLineBoundaryLeft:()=>Yt,selectLineBoundaryRight:()=>Jt,selectLineDown:()=>rn,selectLineEnd:()=>Zt,selectLineStart:()=>Xt,selectLineUp:()=>nn,selectPageDown:()=>sn,selectPageUp:()=>on,sendMessage:()=>vn,setSelection:()=>Te,setText:()=>Ee,setUiOption:()=>mt,showPanel:()=>Je,showProgress:()=>tt,startCompletion:()=>hn,toggleComment:()=>Tt,toggleFold:()=>xt,transposeChars:()=>fn,undo:()=>wt,unfold:()=>yt,unfoldAll:()=>vt,uploadFile:()=>We,vimEx:()=>xn});function ye(){return t("editor.getCurrentPage")}function xe(){return t("editor.getCurrentPageMeta")}function be(){return t("editor.getCurrentPath")}function ve(){return t("editor.getRecentlyOpenedPages")}function we(){return t("editor.getLastOpenedMap")}function Pe(){return t("editor.getViewableExtensions")}function ke(e){return t("editor.getDocumentCapabilities",e)}function Se(){return t("editor.getCurrentEditor")}function Ce(){return t("editor.getText")}function Ee(e,n=!1){return t("editor.setText",e,n)}function Le(){return t("editor.getCursor")}function $e(){return t("editor.getSelection")}function Te(e,n){return t("editor.setSelection",e,n)}function Me(e,n){return t("editor.invokeCommand",e,n)}function Oe(){return t("editor.save")}function Ae(e,n=!1,r=!1){return t("editor.navigate",e,n,r)}function Re(e,n=!1,r=!1){return t("editor.open",e,n,r)}function De(e="page"){return t("editor.openPageNavigator",e)}function ze(){return t("editor.openCommandPalette")}function Ne(e,n){return t("editor.openNavigator",e,n)}function Fe(e){return t("editor.awaitRender",e)}function Be(){return t("editor.reloadPage")}function Ue(){return t("editor.forceLint")}function Ie(){return t("editor.reloadUI")}function je(){return t("editor.rebuildEditorState")}function Ke(){return t("editor.reloadConfigAndCommands")}function qe(e,n=!1){return t("editor.openUrl",e,n)}function Ge(){return t("editor.newWindow")}function _e(e){return t("editor.goHistory",e)}function Ve(e,n){return t("editor.downloadFile",e,n)}function He(e){return t("editor.downloadSpaceFile",e)}function We(e,n){return t("editor.uploadFile",e,n)}function Qe(e,n="info"){return t("editor.flashNotification",e,n)}function Ye(e,n,r="",o="",i={}){return t("editor.filterBox",e,n,r,o,i)}function Je(e,n,r,o=""){return t("editor.showPanel",e,n,r,o)}function Xe(e){return t("editor.hidePanel",e)}function Ze(){return t("editor.focus")}function et(){return t("editor.getFocusedPanelSlot")}function tt(e,n){return t("editor.showProgress",e,n)}function nt(e){return t("editor.showProgress",e)}function rt(e,n){return t("editor.insertAtPos",e,n)}function ot(e,n,r){return t("editor.replaceRange",e,n,r)}function it(e,n=!1){return t("editor.moveCursor",e,n)}function st(e,n=1,r=!1){return t("editor.moveCursorToLine",e,n,r)}function at(e,n=!1,r=!1){return t("editor.insertAtCursor",e,n,r)}function dt(e){return t("editor.dispatch",e)}function ct(e,n=""){return t("editor.prompt",e,n)}function lt(e){return t("editor.pickMany",e)}function ut(e){return t("editor.chooseVersion",e)}function pt(e,n){return t("editor.confirm",e,n)}function ft(e){return t("editor.alert",e)}function gt(e){return t("editor.getUiOption",e)}function mt(e,n){return t("editor.setUiOption",e,n)}function ht(){return t("editor.fold")}function yt(){return t("editor.unfold")}function xt(){return t("editor.toggleFold")}function bt(){return t("editor.foldAll")}function vt(){return t("editor.unfoldAll")}function wt(){return t("editor.undo")}function Pt(){return t("editor.redo")}function kt(){return t("editor.openSearchPanel")}function St(e){return t("editor.copyToClipboard",e)}function Ct(){return t("editor.deleteLine")}function Et(){return t("editor.selectAll")}function Lt(){return t("editor.indentMore")}function $t(){return t("editor.indentLess")}function Tt(){return t("editor.toggleComment")}function Mt(){return t("editor.moveLineUp")}function Ot(){return t("editor.moveLineDown")}function At(){return t("editor.cursorCharLeft")}function Rt(){return t("editor.cursorCharRight")}function Dt(){return t("editor.cursorGroupLeft")}function zt(){return t("editor.cursorGroupRight")}function Nt(){return t("editor.cursorLineBoundaryLeft")}function Ft(){return t("editor.cursorLineBoundaryRight")}function Bt(){return t("editor.cursorLineStart")}function Ut(){return t("editor.cursorLineEnd")}function It(){return t("editor.cursorDocStart")}function jt(){return t("editor.cursorDocEnd")}function Kt(){return t("editor.cursorLineUp")}function qt(){return t("editor.cursorLineDown")}function Gt(){return t("editor.cursorPageUp")}function _t(){return t("editor.cursorPageDown")}function Vt(){return t("editor.selectCharLeft")}function Ht(){return t("editor.selectCharRight")}function Wt(){return t("editor.selectGroupLeft")}function Qt(){return t("editor.selectGroupRight")}function Yt(){return t("editor.selectLineBoundaryLeft")}function Jt(){return t("editor.selectLineBoundaryRight")}function Xt(){return t("editor.selectLineStart")}function Zt(){return t("editor.selectLineEnd")}function en(){return t("editor.selectDocStart")}function tn(){return t("editor.selectDocEnd")}function nn(){return t("editor.selectLineUp")}function rn(){return t("editor.selectLineDown")}function on(){return t("editor.selectPageUp")}function sn(){return t("editor.selectPageDown")}function an(){return t("editor.deleteCharBackward")}function dn(){return t("editor.deleteCharForward")}function cn(){return t("editor.deleteGroupBackward")}function ln(){return t("editor.deleteGroupForward")}function un(){return t("editor.deleteLineBoundaryBackward")}function pn(){return t("editor.deleteLineBoundaryForward")}function fn(){return t("editor.transposeChars")}function gn(){return t("editor.insertNewline")}function mn(){return t("editor.acceptCompletion")}function hn(){return t("editor.startCompletion")}function yn(){return t("editor.closeCompletion")}function xn(e){return t("editor.vimEx",e)}function bn(){return t("editor.configureVimMode")}function vn(e,n){return t("editor.sendMessage",e,n)}function wn(){return t("editor.isMobile")}function Pn(){return t("editor.isNarrowScreen")}function kn(e){return t("editor.pickIcon",e)}var m={};w(m,{collidingBasenames:()=>ir,createFolder:()=>Yn,createRevisionSnapshot:()=>pr,deleteDocument:()=>Hn,deleteFile:()=>rr,deleteFolder:()=>Jn,deletePage:()=>jn,fileExists:()=>or,getActivity:()=>ur,getDocumentMeta:()=>Gn,getFileMeta:()=>tr,getGitConflictVersion:()=>yr,getGitConflicts:()=>gr,getGitSyncStatus:()=>fr,getPageMeta:()=>Nn,getRevision:()=>dr,getRevisionDiff:()=>cr,getSpaceLog:()=>lr,lint:()=>zn,listDocuments:()=>qn,listFiles:()=>Wn,listFolders:()=>Qn,listPages:()=>Dn,listPlugs:()=>Kn,listRevisions:()=>ar,lookupPaths:()=>sr,pageExists:()=>Fn,readDocument:()=>_n,readFile:()=>Xn,readFileWithMeta:()=>er,readPage:()=>Bn,readPageWithMeta:()=>Un,readRef:()=>Zn,resolveGitConflict:()=>hr,syncGitNow:()=>mr,writeDocument:()=>Vn,writeFile:()=>nr,writePage:()=>In});function Dn(){return t("space.listPages")}function zn(e){return t("space.lint",e)}function Nn(e){return t("space.getPageMeta",e)}function Fn(e){return t("space.pageExists",e)}function Bn(e){return t("space.readPage",e)}function Un(e){return t("space.readPageWithMeta",e)}function In(e,n){return t("space.writePage",e,n)}function jn(e){return t("space.deletePage",e)}function Kn(){return t("space.listPlugs")}function qn(){return t("space.listDocuments")}function Gn(e){return t("space.getDocumentMeta",e)}function _n(e){return t("space.readDocument",e)}function Vn(e,n){return t("space.writeDocument",e,n)}function Hn(e){return t("space.deleteDocument",e)}function Wn(){return t("space.listFiles")}function Qn(){return t("space.listFolders")}function Yn(e){return t("space.createFolder",e)}function Jn(e,n){return t("space.deleteFolder",e,n)}function Xn(e){return t("space.readFile",e)}function Zn(e){return t("space.readRef",e)}function er(e){return t("space.readFileWithMeta",e)}function tr(e){return t("space.getFileMeta",e)}function nr(e,n){return t("space.writeFile",e,n)}function rr(e){return t("space.deleteFile",e)}function or(e){return t("space.fileExists",e)}function ir(){return t("space.collidingBasenames")}function sr(e){return t("space.lookupPaths",e)}function ar(e,n){return t("space.listRevisions",e,n)}function dr(e,n,r){return t("space.getRevision",e,n,r)}function cr(e,n){return t("space.getRevisionDiff",e,n)}function lr(e,n){return t("space.getSpaceLog",e,n)}function ur(e,n,r){return t("space.getActivity",e,n,r)}function pr(){return t("space.createRevisionSnapshot")}function fr(){return t("space.getGitSyncStatus")}function gr(){return t("space.getGitConflicts")}function mr(){return t("space.syncGitNow")}function hr(e,n,r,o){return t("space.resolveGitConflict",e,n,r,o)}function yr(e,n,r){return t("space.getGitConflictVersion",e,n,r)}var A=`<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style id="sb-theme"></style>
<style>/* Colours come from the SilverBullet window's theme (copied in by syncTheme() in
   editor.js); these are only fallbacks. A theme can also style the canvas directly:
   its CSS is injected into this iframe as well (#sb-theme). */
:root {
  --c-bg: #fbfbfa; --c-text: #222; --c-muted: #6b6b6b; --c-line: #d3d0c9; --c-sel: #3b7fc4;
  --c-link: #2a6db0; --c-bar: #f1efea; --c-code: rgba(0,0,0,.06); --c-h: inherit;
  --c-font: Inter, system-ui, sans-serif;
  /* JSON Canvas preset colours 1-6 (red, orange, yellow, green, cyan, purple) */
  --c-1: #e93147; --c-2: #ec7500; --c-3: #e0ac00; --c-4: #08b94e; --c-5: #00bfbc; --c-6: #7852ee;
}
html[data-sb-scheme="dark"] {
  --c-bg: #1e1e1e; --c-text: #dcdcdc; --c-muted: #9a9a9a; --c-line: #4a4a4a; --c-sel: #5ea2e8;
  --c-link: #7db8f5; --c-bar: #2a2a2a; --c-code: rgba(255,255,255,.08);
  --c-1: #fb464c; --c-2: #e9973f; --c-3: #e0de71; --c-4: #44cf6e; --c-5: #53dfdd; --c-6: #a882ff;
}
html { --c-card: var(--c-bg); }
html, body { margin: 0; width: 100%; height: 100%; overflow: hidden; background: var(--c-bg); color: var(--c-text);
  font-family: var(--c-font); font-size: 15px; -webkit-user-select: none; user-select: none; }
#stage { position: absolute; inset: 0; overflow: hidden; touch-action: none; cursor: default;
  background-image: radial-gradient(circle, color-mix(in srgb, var(--c-line) 55%, transparent) 1px, transparent 1.2px); }
#stage.panning { cursor: grabbing; }
#world { position: absolute; left: 0; top: 0; transform-origin: 0 0; }
#edges { position: absolute; left: 0; top: 0; overflow: visible; pointer-events: none; }
#edges path.hit { stroke: transparent; stroke-width: 16; fill: none; pointer-events: stroke; cursor: pointer; }
#edges path.line { fill: none; stroke-width: 2.5; stroke: var(--c-muted); }
#edges g.sel path.line { stroke: var(--c-sel); stroke-width: 3.5; }
#edges text { font-size: 14px; fill: var(--c-text); paint-order: stroke; stroke: var(--c-bg); stroke-width: 6px; pointer-events: none; }
#edges path.ghost { fill: none; stroke: var(--c-sel); stroke-width: 2.5; stroke-dasharray: 6 5; }

.node { position: absolute; box-sizing: border-box; border: 2px solid var(--c-line); border-radius: 10px; background: var(--c-card);
  box-shadow: 0 1px 3px rgba(0,0,0,.12); }
.node.sel { border-color: var(--c-sel); box-shadow: 0 0 0 2px color-mix(in srgb, var(--c-sel) 35%, transparent); }
.node .body { position: absolute; inset: 0; overflow: hidden; border-radius: 8px; padding: 10px 14px; box-sizing: border-box; }
.node.type-text .body, .node.type-file .body.md { overflow: auto; -webkit-user-select: text; user-select: text; }
.node.group { background: color-mix(in srgb, var(--c-line) 14%, transparent); border-style: dashed; box-shadow: none; }
.node.group .label { position: absolute; left: 0; bottom: 100%; margin-bottom: 4px; font-weight: 600; font-size: 16px; white-space: nowrap; cursor: text; }
.node.group > .body { padding: 0; }
.node .handle { position: absolute; width: 14px; height: 14px; border-radius: 50%; background: var(--c-sel); border: 2px solid var(--c-bg);
  display: none; z-index: 3; cursor: crosshair; touch-action: none; }
.node .handle.top { left: calc(50% - 7px); top: -9px; } .node .handle.bottom { left: calc(50% - 7px); bottom: -9px; }
.node .handle.left { top: calc(50% - 7px); left: -9px; } .node .handle.right { top: calc(50% - 7px); right: -9px; }
.node .resize { position: absolute; right: -6px; bottom: -6px; width: 16px; height: 16px; cursor: nwse-resize; display: none; z-index: 3; touch-action: none;
  background: linear-gradient(135deg, transparent 50%, var(--c-sel) 50%); border-radius: 0 0 8px 0; }
.node.sel .handle, .node.sel .resize, .node:hover .handle { display: block; }
.ro .node .handle, .ro .node .resize { display: none !important; }
.node textarea { position: absolute; inset: 0; width: 100%; height: 100%; box-sizing: border-box; border: 0; outline: 0; resize: none; padding: 10px 14px;
  background: var(--c-card); color: var(--c-text); font: 14px/1.45 ui-monospace, "JetBrains Mono", monospace; border-radius: 8px; z-index: 4; }

.node[data-color] { border-color: var(--nc); }
.node[data-color]:not(.group) { background: color-mix(in srgb, var(--nc) 10%, var(--c-card)); }
.node.group[data-color] { background: color-mix(in srgb, var(--nc) 12%, transparent); }
.node.group[data-color] .label { color: var(--nc); }

/* markdown inside cards */
.md { line-height: 1.45; }
.md > :first-child { margin-top: 0; } .md > :last-child { margin-bottom: 0; }
.md h1, .md h2, .md h3, .md h4 { margin: .3em 0 .35em; line-height: 1.2; }
.md h1, .md h2, .md h3, .md h4, .md h5, .md h6 { color: var(--c-h); }
.md h1 { font-size: 1.5em; } .md h2 { font-size: 1.3em; } .md h3 { font-size: 1.15em; } .md h4, .md h5, .md h6 { font-size: 1em; }
.md p { margin: .35em 0; } .md ul, .md ol { margin: .3em 0; padding-left: 1.3em; }
.md code { background: var(--c-code); padding: 0 .25em; border-radius: 4px; font-size: .9em; }
.md pre { background: var(--c-code); padding: .5em .7em; border-radius: 6px; overflow: auto; }
.md pre code { background: none; padding: 0; }
.md a, .md .wl { color: var(--c-link); text-decoration: underline; cursor: pointer; }
.md blockquote { margin: .4em 0; padding-left: .7em; border-left: 3px solid var(--c-line); color: var(--c-muted); }
.md hr { border: 0; border-top: 1px solid var(--c-line); }
.md img { max-width: 100%; }

.filehead { font-weight: 600; margin: -2px 0 6px; display: flex; gap: 6px; align-items: center; cursor: pointer; color: var(--c-link); }
.filehead:hover { text-decoration: underline; }
.node.type-file .body.img { padding: 0; display: flex; align-items: center; justify-content: center; background: transparent; }
.node.type-file .body.img img { width: 100%; height: 100%; object-fit: contain; pointer-events: none; -webkit-user-drag: none; }
.node.type-link .body { display: flex; flex-direction: column; justify-content: center; gap: 4px; }
.node.type-link .host { font-weight: 600; }
.node.type-link .url { color: var(--c-link); text-decoration: underline; word-break: break-all; cursor: pointer; font-size: 13px; }
.missing { color: var(--c-1); font-style: italic; }

#marquee { position: absolute; border: 1.5px dashed var(--c-sel); background: color-mix(in srgb, var(--c-sel) 10%, transparent); display: none; pointer-events: none; }

#toolbar { position: absolute; left: 50%; bottom: 14px; transform: translateX(-50%); display: flex; gap: 4px; align-items: center; z-index: 10;
  background: var(--c-bar); border: 1px solid var(--c-line); border-radius: 12px; padding: 5px; box-shadow: 0 2px 8px rgba(0,0,0,.15); }
#toolbar button { border: 0; background: transparent; color: var(--c-text); font: inherit; font-size: 13px; padding: 6px 9px; border-radius: 8px; cursor: pointer; white-space: nowrap; }
#toolbar button:hover { background: color-mix(in srgb, var(--c-line) 55%, transparent); }
#toolbar button:disabled { opacity: .4; cursor: default; background: transparent; }
#toolbar .sep { width: 1px; align-self: stretch; background: var(--c-line); margin: 2px 3px; }
#toolbar .sw { width: 18px; height: 18px; padding: 0; border-radius: 50%; border: 2px solid var(--c-bg); box-shadow: 0 0 0 1px var(--c-line); }
#toolbar .sw.none { background: var(--c-card); position: relative; }
#toolbar .sw.none::after { content: ""; position: absolute; left: 7px; top: -1px; width: 2px; height: 18px; background: var(--c-1); transform: rotate(45deg); }
#colors { display: none; gap: 5px; align-items: center; padding: 0 4px; }
#colors.on { display: flex; }
#zoom { position: absolute; right: 12px; bottom: 14px; z-index: 10; display: flex; flex-direction: column; gap: 4px; }
#zoom button { width: 34px; height: 34px; border-radius: 10px; border: 1px solid var(--c-line); background: var(--c-bar); color: var(--c-text); font-size: 16px; cursor: pointer; }
#status { position: absolute; left: 12px; bottom: 16px; z-index: 10; font-size: 12px; color: var(--c-muted); pointer-events: none; }
#error { position: absolute; inset: 0; display: none; align-items: center; justify-content: center; text-align: center; padding: 40px; z-index: 20; background: var(--c-bg); }
#error.on { display: flex; }
.ro #toolbar .edit { display: none; }
@media (max-width: 640px) { #toolbar { bottom: 8px; flex-wrap: wrap; justify-content: center; max-width: calc(100vw - 70px); } #toolbar button { padding: 6px 7px; } #status { display: none; } }

/* markdown tables in cards */
.md table { border-collapse: collapse; margin: .4em 0; font-size: .92em; }
.md th, .md td { border: 1px solid var(--c-line); padding: .2em .5em; text-align: left; vertical-align: top; }
.md th { background: color-mix(in srgb, var(--c-line) 35%, transparent); font-weight: 600; }
.md mark { background: color-mix(in srgb, var(--c-3) 45%, transparent); color: inherit; }
</style>
</head>
<body>
<div id="stage">
  <div id="world"><svg id="edges" width="1" height="1"></svg><div id="nodes"></div></div>
  <div id="marquee"></div>
</div>
<div id="toolbar">
  <button id="b-card" class="edit" title="New card (or double-click the board)">+ Card</button>
  <button id="b-page" class="edit" title="Show a page or document">\u{1F4C4} Page</button>
  <button id="b-image" class="edit" title="Add an image (or paste / drop one)">\u{1F5BC} Image</button>
  <button id="b-link" class="edit" title="Add a web link">\u{1F517} Link</button>
  <button id="b-group" class="edit" title="Group (around the selection)">\u25A2 Group</button>
  <span class="sep edit"></span>
  <span id="colors" class="edit"></span>
  <button id="del" class="edit" title="Delete selection (Del)">\u{1F5D1}</button>
  <button id="undo" class="edit" title="Undo (Ctrl+Z)">\u21B6</button>
  <button id="redo" class="edit" title="Redo (Ctrl+Shift+Z)">\u21B7</button>
</div>
<div id="zoom"><button id="z-in" title="Zoom in">+</button><button id="z-out" title="Zoom out">\u2212</button><button id="z-fit" title="Fit everything">\u2922</button></div>
<div id="status"></div>
<div id="error"></div>
<input id="file" type="file" accept="image/*" multiple hidden>
<script>// SilverBullet Canvas: a JSON Canvas 1.0 (jsoncanvas.org) editor for SilverBullet.
// Runs inside SilverBullet's document-editor iframe. No timers except a short
// save debounce; no polling. Everything is driven by pointer/keyboard events
// and SilverBullet's file-open / request-save messages.
(() => {
  "use strict";
  const SB = globalThis.silverbullet;
  const sys = (name, ...args) => SB.syscall(name, ...args);
  const $ = (s) => document.querySelector(s);
  const stage = $("#stage"), world = $("#world"), svg = $("#edges"), nodesEl = $("#nodes");
  const marquee = $("#marquee"), statusEl = $("#status"), errorEl = $("#error");
  const SVGNS = "http://www.w3.org/2000/svg";

  // ---- state ---------------------------------------------------------------
  let doc = { nodes: [], edges: [] };
  let extraTop = {};              // unknown top-level keys, kept on save
  let path = null, rawBytes = null;
  let readOnly = false, invalid = false;
  let view = { x: 0, y: 0, z: 1 };
  const selN = new Set(), selE = new Set();
  let editing = null;             // { id, ta, before }
  const undoStack = [], redoStack = [];
  let dirty = false, saveTimer = null;
  const els = new Map();          // node id -> element
  const imgUrls = new Map();      // file path -> object URL
  const pageText = new Map();     // page path -> markdown text (for previews)

  const COLORS = ["1", "2", "3", "4", "5", "6"];
  const NODE_KEYS = ["id", "type", "text", "file", "subpath", "url", "label", "background", "backgroundStyle", "x", "y", "width", "height", "color"];
  const EDGE_KEYS = ["id", "fromNode", "fromSide", "fromEnd", "toNode", "toSide", "toEnd", "color", "label"];
  const IMG_EXT = /\\.(png|jpe?g|gif|webp|avif|svg|bmp)$/i;

  // ---- theme ---------------------------------------------------------------------
  // Copy SilverBullet's own theme variables from the parent window, so the canvas
  // matches whatever theme (light or dark) is active. Re-run when SilverBullet
  // pushes a theme change into this iframe (it updates our <html> attributes and
  // #sb-theme). Observers are on this iframe's own document only, so they go away
  // with the iframe.
  const THEME_VARS = {
    "--c-bg": "--root-background-color", "--c-text": "--root-color", "--c-muted": "--subtle-color",
    "--c-line": "--ui-surface-border-color", "--c-sel": "--ui-accent-color", "--c-link": "--editor-link-color",
    "--c-bar": "--top-background-color", "--c-code": "--editor-code-background-color",
    "--c-h": "--editor-heading-color",
  };
  function syncTheme() {
    let cs, font;
    try {
      const pd = window.parent.document;
      cs = getComputedStyle(pd.documentElement);
      font = getComputedStyle(pd.querySelector("#sb-main .cm-content") || pd.body).fontFamily;
    } catch { return; }
    const st = document.documentElement.style;
    for (const [mine, theirs] of Object.entries(THEME_VARS)) {
      const v = cs.getPropertyValue(theirs).trim();
      if (v) st.setProperty(mine, v); else st.removeProperty(mine);
    }
    if (font) st.setProperty("--c-font", font);
  }
  const resync = () => requestAnimationFrame(syncTheme);
  new MutationObserver(resync).observe(document.documentElement, { attributes: true, attributeFilter: ["data-sb-scheme", "data-sb-theme"] });
  const themeStyle = document.getElementById("sb-theme");
  if (themeStyle) new MutationObserver(resync).observe(themeStyle, { childList: true, characterData: true, subtree: true });
  syncTheme();

  // ---- JSON Canvas (de)serialisation -----------------------------------------
  const newId = () => [...crypto.getRandomValues(new Uint8Array(8))].map((b) => b.toString(16).padStart(2, "0")).join("");

  function ordered(o, keys) {
    const r = {};
    for (const k of keys) if (o[k] !== undefined && o[k] !== null) r[k] = o[k];
    for (const k of Object.keys(o)) if (!(k in r) && o[k] !== undefined && o[k] !== null && !k.startsWith("_")) r[k] = o[k];
    return r;
  }

  function serialize() {
    const out = {
      nodes: doc.nodes.map((n) => ordered({ ...n, x: Math.round(n.x), y: Math.round(n.y), width: Math.round(n.width), height: Math.round(n.height) }, NODE_KEYS)),
      edges: doc.edges.map((e) => ordered(e, EDGE_KEYS)),
      ...extraTop,
    };
    return JSON.stringify(out, null, "\\t") + "\\n";
  }

  function parse(text) {
    if (!text.trim()) return { nodes: [], edges: [], extra: {} };
    const j = JSON.parse(text);
    if (typeof j !== "object" || Array.isArray(j) || j === null) throw new Error("not a JSON Canvas object");
    const { nodes = [], edges = [], ...extra } = j;
    if (!Array.isArray(nodes) || !Array.isArray(edges)) throw new Error("nodes and edges must be arrays");
    const num = (v, d) => (Number.isFinite(+v) ? +v : d);
    const ns = nodes.filter((n) => n && typeof n === "object").map((n) => ({
      ...n, id: String(n.id || newId()), type: n.type || "text",
      x: num(n.x, 0), y: num(n.y, 0), width: num(n.width, 250), height: num(n.height, 60),
    }));
    const ids = new Set(ns.map((n) => n.id));
    const es = edges.filter((e) => e && ids.has(e.fromNode) && ids.has(e.toNode)).map((e) => ({ ...e, id: String(e.id || newId()) }));
    return { nodes: ns, edges: es, extra };
  }

  // ---- saving ----------------------------------------------------------------
  function changed() {
    if (readOnly || invalid) return;
    dirty = true;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => { if (dirty) SB.sendMessage("file-changed"); }, 300);
  }

  // Versions of this file we loaded or saved in this session (bounded), so a
  // late echo of one of them is never mistaken for someone else's change.
  const known = new Set();
  function remember(text) {
    known.add(text);
    if (known.size > 40) known.delete(known.values().next().value);
  }

  SB.addEventListener("request-save", () => {
    dirty = false;
    let text = null;
    if (!invalid && path) { text = serialize(); remember(text); }
    const data = text == null ? rawBytes || new Uint8Array() : new TextEncoder().encode(text);
    SB.sendMessage("file-saved", { data });
  });

  function snapshot() {
    if (readOnly) return;
    undoStack.push(serialize());
    if (undoStack.length > 100) undoStack.shift();
    redoStack.length = 0;
  }
  function restore(text) {
    const p = parse(text);
    doc = { nodes: p.nodes, edges: p.edges };
    for (const id of [...selN]) if (!byId(id)) selN.delete(id);
    for (const id of [...selE]) if (!doc.edges.some((e) => e.id === id)) selE.delete(id);
    render(); changed();
  }
  function undo() { if (!undoStack.length || readOnly) return; redoStack.push(serialize()); restore(undoStack.pop()); }
  function redo() { if (!redoStack.length || readOnly) return; undoStack.push(serialize()); restore(redoStack.pop()); }

  // ---- opening ---------------------------------------------------------------
  SB.addEventListener("file-open", (ev) => {
    const { data, meta } = ev.detail;
    const samePath = meta.name === path;
    if (samePath && !invalid) {
      const text = new TextDecoder().decode(data);
      const current = serialize();
      if (text === current) return;                       // nothing new (echo of our own save)
      if (known.has(text)) { changed(); return; }         // an older version of ours, arriving late: keep the board, save it again
      if (dirty || editing) {                             // someone else's change while we're mid-edit: ours wins
        notify("This canvas was changed elsewhere too; your version is kept", "info");
        changed();
        return;
      }
    }
    known.clear();
    if (!samePath) {
      for (const u of imgUrls.values()) URL.revokeObjectURL(u);
      imgUrls.clear();
      undoStack.length = 0; redoStack.length = 0;
      selN.clear(); selE.clear();
    }
    pageText.clear();
    syncTheme();
    stopEditing(false);
    path = meta.name;
    rawBytes = data;
    readOnly = meta.perm === "ro";
    document.body.classList.toggle("ro", readOnly);
    try {
      const text = new TextDecoder().decode(data);
      const p = parse(text);
      doc = { nodes: p.nodes, edges: p.edges };
      extraTop = p.extra;
      invalid = false;
      remember(text);
      remember(serialize());
      errorEl.classList.remove("on");
    } catch (e) {
      invalid = true;
      doc = { nodes: [], edges: [] };
      errorEl.textContent = \`This file isn't valid JSON Canvas, so it is shown read-only and won't be changed: \${e.message}\`;
      errorEl.classList.add("on");
    }
    for (const id of els.keys()) els.get(id).remove();
    els.clear();
    render();
    if (!samePath) fit();
  });

  SB.addEventListener("focus", () => window.focus());

  // ---- geometry --------------------------------------------------------------
  const byId = (id) => doc.nodes.find((n) => n.id === id);
  const toWorld = (sx, sy) => ({ x: (sx - view.x) / view.z, y: (sy - view.y) / view.z });
  function stagePoint(e) { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
  function applyView() {
    world.style.transform = \`translate(\${view.x}px, \${view.y}px) scale(\${view.z})\`;
    stage.style.backgroundSize = \`\${24 * view.z}px \${24 * view.z}px\`;
    stage.style.backgroundPosition = \`\${view.x}px \${view.y}px\`;
  }
  function zoomAt(sx, sy, factor) {
    const z = Math.min(3, Math.max(0.1, view.z * factor));
    const w = toWorld(sx, sy);
    view.z = z; view.x = sx - w.x * z; view.y = sy - w.y * z;
    applyView();
  }
  function fit() {
    const r = stage.getBoundingClientRect();
    if (!doc.nodes.length) { view = { x: r.width / 2, y: r.height / 2, z: 1 }; applyView(); return; }
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const n of doc.nodes) { x0 = Math.min(x0, n.x); y0 = Math.min(y0, n.y); x1 = Math.max(x1, n.x + n.width); y1 = Math.max(y1, n.y + n.height); }
    const pad = 60, z = Math.min(1, Math.max(0.1, Math.min((r.width - pad * 2) / (x1 - x0), (r.height - pad * 2 - 50) / (y1 - y0))));
    view = { z, x: (r.width - (x1 - x0) * z) / 2 - x0 * z, y: (r.height - 50 - (y1 - y0) * z) / 2 - y0 * z };
    applyView();
  }
  function sidePoint(n, side) {
    switch (side) {
      case "top": return { x: n.x + n.width / 2, y: n.y };
      case "bottom": return { x: n.x + n.width / 2, y: n.y + n.height };
      case "left": return { x: n.x, y: n.y + n.height / 2 };
      default: return { x: n.x + n.width, y: n.y + n.height / 2 };
    }
  }
  const NORMAL = { top: [0, -1], bottom: [0, 1], left: [-1, 0], right: [1, 0] };
  function autoSides(a, b) {
    const dx = b.x + b.width / 2 - (a.x + a.width / 2), dy = b.y + b.height / 2 - (a.y + a.height / 2);
    if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? ["right", "left"] : ["left", "right"];
    return dy > 0 ? ["bottom", "top"] : ["top", "bottom"];
  }
  function nearestSide(n, p) {
    let best = "top", d = Infinity;
    for (const s of ["top", "right", "bottom", "left"]) {
      const q = sidePoint(n, s), dd = (q.x - p.x) ** 2 + (q.y - p.y) ** 2;
      if (dd < d) { d = dd; best = s; }
    }
    return best;
  }
  function nodesInside(g) {
    return doc.nodes.filter((n) => n !== g && n.x >= g.x && n.y >= g.y && n.x + n.width <= g.x + g.width && n.y + n.height <= g.y + g.height);
  }

  // ---- markdown (small, safe subset) ------------------------------------------
  const esc = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function inline(s) {
    const codes = [];
    s = esc(s).replace(/\`([^\`]+)\`/g, (_, c) => { codes.push(c); return \`\\u0000\${codes.length - 1}\\u0000\`; });
    s = s
      .replace(/\\[\\[([^\\]|]+)(?:\\|([^\\]]+))?\\]\\]/g, (_, t, a) => \`<span class="wl" data-target="\${t.trim()}">\${a || t}</span>\`)
      .replace(/\\[([^\\]]+)\\]\\((https?:[^)\\s]+)\\)/g, (_, t, u) => \`<a data-href="\${u}">\${t}</a>\`)
      .replace(/(^|[\\s(])(https?:\\/\\/[^\\s<)]+)/g, (_, p, u) => \`\${p}<a data-href="\${u}">\${u}</a>\`)
      .replace(/\\*\\*([^*]+)\\*\\*/g, "<strong>$1</strong>")
      .replace(/(^|[^*])\\*([^*\\s][^*]*)\\*/g, "$1<em>$2</em>")
      .replace(/(^|\\W)_([^_\\s][^_]*)_(?=\\W|$)/g, "$1<em>$2</em>")
      .replace(/~~([^~]+)~~/g, "<s>$1</s>")
      .replace(/==([^=]+)==/g, "<mark>$1</mark>");
    return s.replace(/\\u0000(\\d+)\\u0000/g, (_, i) => \`<code>\${codes[+i]}</code>\`);
  }
  function md(src) {
    const lines = src.replace(/\\r/g, "").split("\\n");
    let out = "", i = 0, para = [];
    const flush = () => { if (para.length) { out += \`<p>\${para.map(inline).join("<br>")}</p>\`; para = []; } };
    while (i < lines.length) {
      const l = lines[i];
      let m;
      if ((m = l.match(/^\`\`\`/))) {
        flush(); const buf = []; i++;
        while (i < lines.length && !lines[i].startsWith("\`\`\`")) buf.push(lines[i++]);
        out += \`<pre><code>\${esc(buf.join("\\n"))}</code></pre>\`; i++; continue;
      }
      if ((m = l.match(/^(#{1,6})\\s+(.*)$/))) { flush(); out += \`<h\${m[1].length}>\${inline(m[2])}</h\${m[1].length}>\`; i++; continue; }
      if (/^\\s*\\|/.test(l) && i + 1 < lines.length && /^\\s*\\|?\\s*:?-{2,}:?\\s*(\\|\\s*:?-{2,}:?\\s*)*\\|?\\s*$/.test(lines[i + 1])) {
        flush();
        const cells = (row) => row.trim().replace(/^\\|/, "").replace(/\\|$/, "").split("|").map((c) => inline(c.trim()));
        let t = \`<table><thead><tr>\${cells(l).map((c) => \`<th>\${c}</th>\`).join("")}</tr></thead><tbody>\`;
        i += 2;
        while (i < lines.length && /^\\s*\\|/.test(lines[i])) t += \`<tr>\${cells(lines[i++]).map((c) => \`<td>\${c}</td>\`).join("")}</tr>\`;
        out += \`\${t}</tbody></table>\`; continue;
      }
      if (/^\\s*([-*_])\\s*\\1\\s*\\1[\\s\\1]*$/.test(l)) { flush(); out += "<hr>"; i++; continue; }
      if (/^\\s*>/.test(l)) {
        flush(); const buf = [];
        while (i < lines.length && /^\\s*>/.test(lines[i])) buf.push(lines[i++].replace(/^\\s*>\\s?/, ""));
        out += \`<blockquote>\${md(buf.join("\\n"))}</blockquote>\`; continue;
      }
      if (/^\\s*([-*+]|\\d+[.)])\\s+/.test(l)) {
        flush(); const ordered = /^\\s*\\d/.test(l); let items = "";
        while (i < lines.length && /^\\s*([-*+]|\\d+[.)])\\s+/.test(lines[i])) {
          let t = lines[i++].replace(/^\\s*([-*+]|\\d+[.)])\\s+/, "");
          const task = t.match(/^\\[([ xX])\\]\\s+(.*)$/);
          if (task) t = \`\${task[1] === " " ? "\u2610" : "\u2611"} \${task[2]}\`;
          items += \`<li>\${inline(t)}</li>\`;
        }
        out += ordered ? \`<ol>\${items}</ol>\` : \`<ul>\${items}</ul>\`; continue;
      }
      if (!l.trim()) { flush(); i++; continue; }
      para.push(l); i++;
    }
    flush();
    return out;
  }
  const stripFrontmatter = (t) => t.replace(/^---\\n[\\s\\S]*?\\n---\\n?/, "");

  // ---- rendering ---------------------------------------------------------------
  function render() {
    applyView();
    const seen = new Set();
    doc.nodes.forEach((n, i) => {
      seen.add(n.id);
      let el = els.get(n.id);
      const sig = JSON.stringify([n.type, n.text, n.file, n.subpath, n.url, n.label]);
      if (!el) {
        el = document.createElement("div");
        el.dataset.id = n.id;
        nodesEl.appendChild(el);
        els.set(n.id, el);
      }
      if (el._sig !== sig && !(editing && editing.id === n.id)) { el._sig = sig; fillNode(el, n); }
      el.className = \`node type-\${n.type}\${n.type === "group" ? " group" : ""}\${selN.has(n.id) ? " sel" : ""}\`;
      if (n.color) {
        el.dataset.color = n.color;
        el.style.setProperty("--nc", /^\\d$/.test(n.color) ? \`var(--c-\${n.color})\` : n.color);
      } else { delete el.dataset.color; el.style.removeProperty("--nc"); }
      el.style.left = \`\${n.x}px\`; el.style.top = \`\${n.y}px\`;
      el.style.width = \`\${n.width}px\`; el.style.height = \`\${n.height}px\`;
      el.style.zIndex = String(n.type === "group" ? i : 1000 + i);
    });
    for (const [id, el] of els) if (!seen.has(id)) { el.remove(); els.delete(id); }
    drawEdges();
    updateToolbar();
  }

  function positionOnly(ids) {
    for (const id of ids) {
      const n = byId(id), el = els.get(id);
      if (!n || !el) continue;
      el.style.left = \`\${n.x}px\`; el.style.top = \`\${n.y}px\`;
      el.style.width = \`\${n.width}px\`; el.style.height = \`\${n.height}px\`;
    }
    drawEdges();
  }

  function handlesHtml() {
    return \`<div class="handle top" data-side="top"></div><div class="handle right" data-side="right"></div>\` +
      \`<div class="handle bottom" data-side="bottom"></div><div class="handle left" data-side="left"></div><div class="resize"></div>\`;
  }

  function fillNode(el, n) {
    if (n.type === "text") {
      el.innerHTML = \`<div class="body md">\${md(n.text || "")}</div>\` + handlesHtml();
    } else if (n.type === "group") {
      el.innerHTML = \`<div class="label">\${esc(n.label || "")}</div><div class="body"></div>\` + handlesHtml();
    } else if (n.type === "link") {
      let host = n.url || "";
      try { host = new URL(n.url).hostname; } catch { /* keep */ }
      el.innerHTML = \`<div class="body"><div class="host">\u{1F517} \${esc(host)}</div><div class="url" data-href="\${esc(n.url || "")}">\${esc(n.url || "")}</div></div>\` + handlesHtml();
    } else if (n.type === "file") {
      const f = n.file || "";
      if (IMG_EXT.test(f)) {
        el.innerHTML = \`<div class="body img"><span class="missing">loading \${esc(f)}\u2026</span></div>\` + handlesHtml();
        loadImage(f).then((u) => {
          const b = el.querySelector(".body.img");
          if (!b) return;
          b.innerHTML = u ? \`<img alt="" src="\${u}">\` : \`<span class="missing">missing: \${esc(f)}</span>\`;
        });
      } else if (/\\.md$/i.test(f)) {
        const name = f.replace(/\\.md$/i, "");
        el.innerHTML = \`<div class="body md"><div class="filehead" data-target="\${esc(name)}">\u{1F4C4} \${esc(name)}</div><div class="preview"></div></div>\` + handlesHtml();
        loadPage(f).then((t) => {
          const p = el.querySelector(".preview");
          if (p) p.innerHTML = t == null ? \`<span class="missing">page not found</span>\` : md(stripFrontmatter(t).slice(0, 6000));
        });
      } else {
        el.innerHTML = \`<div class="body md"><div class="filehead" data-target="\${esc(f)}">\u{1F4CE} \${esc(f)}</div></div>\` + handlesHtml();
      }
    } else {
      el.innerHTML = \`<div class="body md"><em>\${esc(n.type)} node</em></div>\` + handlesHtml();
    }
  }

  async function loadImage(f) {
    if (imgUrls.has(f)) return imgUrls.get(f);
    try {
      const data = await sys("space.readDocument", f);
      const type = f.endsWith(".svg") ? "image/svg+xml" : "";
      const u = URL.createObjectURL(new Blob([data], type ? { type } : {}));
      imgUrls.set(f, u);
      return u;
    } catch { return null; }
  }
  async function loadPage(f) {
    if (pageText.has(f)) return pageText.get(f);
    let t = null;
    try { t = await sys("space.readPage", f.replace(/\\.md$/i, "")); } catch { t = null; }
    pageText.set(f, t);
    return t;
  }

  function drawEdges(ghost) {
    let s = "";
    for (const e of doc.edges) {
      const a = byId(e.fromNode), b = byId(e.toNode);
      if (!a || !b) continue;
      const [as, bs] = autoSides(a, b);
      const fs = e.fromSide || as, ts = e.toSide || bs;
      s += edgeSvg(e, sidePoint(a, fs), fs, sidePoint(b, ts), ts);
    }
    if (ghost) s += \`<path class="ghost" d="M\${ghost.a.x},\${ghost.a.y} L\${ghost.b.x},\${ghost.b.y}"/>\`;
    svg.innerHTML = s;
  }
  function edgeSvg(e, p, ps, q, qs) {
    const d = Math.max(40, Math.hypot(q.x - p.x, q.y - p.y) * 0.4);
    const [nx1, ny1] = NORMAL[ps], [nx2, ny2] = NORMAL[qs];
    const c1 = { x: p.x + nx1 * d, y: p.y + ny1 * d }, c2 = { x: q.x + nx2 * d, y: q.y + ny2 * d };
    const path = \`M\${p.x},\${p.y} C\${c1.x},\${c1.y} \${c2.x},\${c2.y} \${q.x},\${q.y}\`;
    const col = e.color ? (/^\\d$/.test(e.color) ? \`var(--c-\${e.color})\` : e.color) : "";
    const st = col ? \` style="stroke:\${col}"\` : "";
    const arrow = (pt, nx, ny) => {
      const ax = -nx, ay = -ny, px = -ay, py = ax, L = 12, W = 6;
      return \`<path class="line" d="M\${pt.x},\${pt.y} L\${pt.x - ax * L + px * W},\${pt.y - ay * L + py * W} L\${pt.x - ax * L - px * W},\${pt.y - ay * L - py * W} Z" style="fill:\${col || "var(--c-muted)"};stroke:\${col || "var(--c-muted)"};stroke-width:1"/>\`;
    };
    let heads = "";
    if ((e.toEnd || "arrow") === "arrow") heads += arrow(q, nx2, ny2);
    if (e.fromEnd === "arrow") heads += arrow(p, nx1, ny1);
    let label = "";
    if (e.label) {
      const t = 0.5, mt = 1 - t;
      const lx = mt ** 3 * p.x + 3 * mt * mt * t * c1.x + 3 * mt * t * t * c2.x + t ** 3 * q.x;
      const ly = mt ** 3 * p.y + 3 * mt * mt * t * c1.y + 3 * mt * t * t * c2.y + t ** 3 * q.y;
      label = \`<text x="\${lx}" y="\${ly}" text-anchor="middle" dominant-baseline="middle">\${esc(e.label)}</text>\`;
    }
    return \`<g data-edge="\${e.id}"\${selE.has(e.id) ? ' class="sel"' : ""}><path class="line" d="\${path}"\${st}/>\${heads}<path class="hit" d="\${path}"/>\${label}</g>\`;
  }

  // ---- toolbar -------------------------------------------------------------------
  function updateToolbar() {
    const any = selN.size + selE.size > 0;
    $("#colors").classList.toggle("on", any && !readOnly);
    $("#del").disabled = !any;
    $("#undo").disabled = !undoStack.length;
    $("#redo").disabled = !redoStack.length;
  }
  function status(msg) { statusEl.textContent = msg || ""; }
  const notify = (msg, type) => sys("editor.flashNotification", msg, type).catch(() => {});

  function center() { const r = stage.getBoundingClientRect(); return toWorld(r.width / 2, r.height / 2); }

  function addNode(n, select = true) {
    snapshot();
    const node = { id: newId(), ...n };
    if (node.type === "group") doc.nodes.unshift(node); else doc.nodes.push(node);
    if (select) { selN.clear(); selE.clear(); selN.add(node.id); }
    render(); changed();
    return node;
  }

  function newText(at, edit = true) {
    if (readOnly) return;
    const n = addNode({ type: "text", text: "", x: at.x - 130, y: at.y - 40, width: 260, height: 80 });
    if (edit) startEditing(n.id);
    return n;
  }

  async function addPage() {
    if (readOnly) return;
    const [pages, docs] = await Promise.all([sys("space.listPages"), sys("space.listDocuments")]);
    const opts = [
      ...pages.filter((p) => !p.name.startsWith("Library/")).map((p) => ({ name: p.name, description: "page" })),
      ...docs.filter((d) => d.name !== path && !d.name.startsWith("Library/")).map((d) => ({ name: d.name, description: "document" })),
    ];
    const pick = await sys("editor.filterBox", "Add to canvas", opts, "A page or document to show on the canvas", "Page or document");
    if (!pick) return;
    const c = center();
    const isDoc = opts.find((o) => o.name === pick.name)?.description === "document";
    const file = isDoc ? pick.name : \`\${pick.name}.md\`;
    if (IMG_EXT.test(file)) {
      const size = await imageSizeFromPath(file);
      addNode({ type: "file", file, x: c.x - size.w / 2, y: c.y - size.h / 2, width: size.w, height: size.h });
    } else {
      addNode({ type: "file", file, x: c.x - 200, y: c.y - 200, width: 400, height: isDoc ? 70 : 400 });
    }
  }

  async function addLink() {
    if (readOnly) return;
    const url = await sys("editor.prompt", "Link URL:", "https://");
    if (!url || !/^https?:\\/\\/\\S+$/.test(url.trim())) return;
    const c = center();
    addNode({ type: "link", url: url.trim(), x: c.x - 200, y: c.y - 50, width: 400, height: 100 });
  }

  async function addGroup() {
    if (readOnly) return;
    const label = await sys("editor.prompt", "Group name:", "Group");
    if (label == null) return;
    const inSel = doc.nodes.filter((n) => selN.has(n.id));
    let box;
    if (inSel.length) {
      const pad = 40;
      const x0 = Math.min(...inSel.map((n) => n.x)) - pad, y0 = Math.min(...inSel.map((n) => n.y)) - pad;
      const x1 = Math.max(...inSel.map((n) => n.x + n.width)) + pad, y1 = Math.max(...inSel.map((n) => n.y + n.height)) + pad;
      box = { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
    } else {
      const c = center();
      box = { x: c.x - 300, y: c.y - 200, width: 600, height: 400 };
    }
    addNode({ type: "group", label, ...box });
  }

  async function imageSize(blob) {
    try {
      const bmp = await createImageBitmap(blob);
      const r = { w: bmp.width, h: bmp.height };
      bmp.close();
      return r;
    } catch { return { w: 400, h: 300 }; }
  }
  async function imageSizeFromPath(f) {
    const u = await loadImage(f);
    if (!u) return { w: 400, h: 300 };
    const s = await imageSize(await (await fetch(u)).blob());
    return scaleDown(s);
  }
  function scaleDown({ w, h }) {
    const max = 480;
    if (w <= max && h <= max) return { w, h };
    const k = max / Math.max(w, h);
    return { w: Math.round(w * k), h: Math.round(h * k) };
  }

  async function uniquePath(dir, name) {
    const dot = name.lastIndexOf(".");
    const base = dot > 0 ? name.slice(0, dot) : name, ext = dot > 0 ? name.slice(dot) : "";
    let p = dir + base + ext, i = 2;
    while (await sys("space.fileExists", p)) p = \`\${dir}\${base}-\${i++}\${ext}\`;
    return p;
  }

  async function addFiles(files, at) {
    if (readOnly || !files.length) return;
    const dir = path.includes("/") ? path.slice(0, path.lastIndexOf("/") + 1) : "";
    let off = 0;
    for (const f of files) {
      let file = f, note = "";
      const press = window.parent && window.parent.__sbCanvasImgpress;
      if (f.type.startsWith("image/") && press && press.canCompress(f)) {
        status("Compressing image\u2026");
        const r = await press.compress(f);
        file = r.file; note = press.describe(r);
      }
      let name = file.name && !/^image\\.(png|webp|jpe?g|gif)$/i.test(file.name) ? file.name : null;
      if (!name) {
        const d = new Date(), p2 = (n) => String(n).padStart(2, "0");
        const ext = (file.type.split("/")[1] || "bin").replace("jpeg", "jpg").replace("svg+xml", "svg");
        name = \`\${d.getFullYear()}-\${p2(d.getMonth() + 1)}-\${p2(d.getDate())}_\${p2(d.getHours())}-\${p2(d.getMinutes())}-\${p2(d.getSeconds())}.\${ext}\`;
      }
      const target = await uniquePath(dir, name.replace(/[\\\\/:]/g, "-"));
      await sys("space.writeDocument", target, new Uint8Array(await file.arrayBuffer()));
      if (file.type.startsWith("image/")) {
        const s = scaleDown(await imageSize(file));
        imgUrls.set(target, URL.createObjectURL(file));
        addNode({ type: "file", file: target, x: at.x - s.w / 2 + off, y: at.y - s.h / 2 + off, width: s.w, height: s.h });
      } else {
        addNode({ type: "file", file: target, x: at.x - 200 + off, y: at.y - 35 + off, width: 400, height: 70 });
      }
      off += 30;
      status(note);
      if (note) notify(note);
    }
  }

  function deleteSelection() {
    if (readOnly || !(selN.size + selE.size)) return;
    snapshot();
    doc.nodes = doc.nodes.filter((n) => !selN.has(n.id));
    doc.edges = doc.edges.filter((e) => !selE.has(e.id) && !selN.has(e.fromNode) && !selN.has(e.toNode));
    selN.clear(); selE.clear();
    render(); changed();
  }

  function setColor(c) {
    if (readOnly) return;
    snapshot();
    for (const n of doc.nodes) if (selN.has(n.id)) { if (c) n.color = c; else delete n.color; }
    for (const e of doc.edges) if (selE.has(e.id)) { if (c) e.color = c; else delete e.color; }
    render(); changed();
  }

  // ---- text editing ------------------------------------------------------------------
  function startEditing(id) {
    const n = byId(id), el = els.get(id);
    if (!n || !el || readOnly || n.type !== "text") return;
    stopEditing(true);
    const ta = document.createElement("textarea");
    ta.value = n.text || "";
    el.appendChild(ta);
    editing = { id, ta, before: serialize(), was: n.text || "" };
    ta.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Escape") { e.preventDefault(); stopEditing(true); }
    });
    ta.addEventListener("input", () => { n.text = ta.value; });
    ta.addEventListener("blur", () => stopEditing(true));
    ta.addEventListener("pointerdown", (e) => e.stopPropagation());
    ta.focus();
  }
  function stopEditing(commit) {
    if (!editing) return;
    const { id, ta, before, was } = editing;
    editing = null;
    const n = byId(id);
    ta.remove();
    if (!n) return;
    if (commit && n.text !== was) {
      undoStack.push(before); redoStack.length = 0;
      if (undoStack.length > 100) undoStack.shift();
      changed();
    }
    const el = els.get(id);
    if (el) el._sig = null;
    render();
  }

  // ---- navigation from cards ---------------------------------------------------------
  function followLink(t) {
    const a = t.closest("[data-href]");
    if (a) { window.open(a.dataset.href, "_blank", "noopener"); return true; }
    const w = t.closest("[data-target]");
    if (w) { sys("editor.navigate", w.dataset.target).catch(() => notify(\`Can't open \${w.dataset.target}\`, "error")); return true; }
    return false;
  }

  // ---- pointer handling ----------------------------------------------------------------
  const pointers = new Map();
  let act = null;          // current drag action
  let lastTap = null;

  stage.addEventListener("pointerdown", (e) => {
    if (e.target.closest("#toolbar, #zoom")) return;
    pointers.set(e.pointerId, stagePoint(e));
    if (pointers.size === 2) {           // pinch
      const [p1, p2] = [...pointers.values()];
      act = { kind: "pinch", d0: Math.hypot(p1.x - p2.x, p1.y - p2.y), m0: { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 }, v0: { ...view } };
      return;
    }
    if (editing && !e.target.closest("textarea")) stopEditing(true);
    const p = stagePoint(e), w = toWorld(p.x, p.y);
    const start = { p, w, moved: false, target: e.target, id: e.pointerId };
    stage.setPointerCapture(e.pointerId);

    const handle = e.target.closest(".handle");
    const resize = e.target.closest(".resize");
    const nodeEl = e.target.closest(".node");
    const edgeEl = e.target.closest("[data-edge]");

    if (e.button === 1 || (e.button === 0 && spaceDown)) { act = { kind: "pan", ...start, v0: { ...view } }; stage.classList.add("panning"); return; }
    if (handle && nodeEl && !readOnly) {
      act = { kind: "connect", ...start, from: nodeEl.dataset.id, side: handle.dataset.side };
      return;
    }
    if (resize && nodeEl && !readOnly) {
      const n = byId(nodeEl.dataset.id);
      act = { kind: "resize", ...start, n, w0: n.width, h0: n.height };
      return;
    }
    if (nodeEl) {
      const id = nodeEl.dataset.id;
      if (e.shiftKey) { selN.has(id) ? selN.delete(id) : selN.add(id); }
      else if (!selN.has(id)) { selN.clear(); selE.clear(); selN.add(id); }
      // what moves: the selection, plus whatever sits inside selected groups
      const moving = new Set(selN);
      for (const id2 of selN) { const g = byId(id2); if (g && g.type === "group") nodesInside(g).forEach((n) => moving.add(n.id)); }
      act = { kind: "move", ...start, start: [...moving].map((i) => { const n = byId(i); return { n, x: n.x, y: n.y }; }) };
      render();
      return;
    }
    if (edgeEl) {
      const id = edgeEl.dataset.edge;
      if (!e.shiftKey) { selN.clear(); selE.clear(); }
      selE.add(id);
      act = { kind: "edge", ...start, edge: id };
      render();
      return;
    }
    if (e.shiftKey && e.pointerType === "mouse") { act = { kind: "marquee", ...start }; return; }
    act = { kind: "pan", ...start, v0: { ...view }, clear: true };
  });

  stage.addEventListener("pointermove", (e) => {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, stagePoint(e));
    if (!act) return;
    if (act.kind === "pinch") {
      if (pointers.size < 2) return;
      const [p1, p2] = [...pointers.values()];
      const d = Math.hypot(p1.x - p2.x, p1.y - p2.y), m = { x: (p1.x + p2.x) / 2, y: (p1.y + p2.y) / 2 };
      const z = Math.min(3, Math.max(0.1, act.v0.z * d / act.d0));
      const wx = (act.m0.x - act.v0.x) / act.v0.z, wy = (act.m0.y - act.v0.y) / act.v0.z;
      view = { z, x: m.x - wx * z, y: m.y - wy * z };
      applyView();
      return;
    }
    const p = stagePoint(e), w = toWorld(p.x, p.y);
    const dx = p.x - act.p.x, dy = p.y - act.p.y;
    if (!act.moved && Math.hypot(dx, dy) < 4) return;
    const first = !act.moved;
    act.moved = true;
    switch (act.kind) {
      case "pan":
        stage.classList.add("panning");
        view.x = act.v0.x + dx; view.y = act.v0.y + dy; applyView(); break;
      case "move":
        if (readOnly) break;
        if (first) snapshot();
        for (const s of act.start) { s.n.x = s.x + dx / view.z; s.n.y = s.y + dy / view.z; }
        positionOnly(act.start.map((s) => s.n.id)); break;
      case "resize":
        if (first) snapshot();
        act.n.width = Math.max(60, act.w0 + dx / view.z); act.n.height = Math.max(40, act.h0 + dy / view.z);
        positionOnly([act.n.id]); break;
      case "connect": {
        const a = byId(act.from);
        drawEdges({ a: sidePoint(a, act.side), b: w }); break;
      }
      case "marquee": {
        const x0 = Math.min(act.p.x, p.x), y0 = Math.min(act.p.y, p.y);
        Object.assign(marquee.style, { display: "block", left: \`\${x0}px\`, top: \`\${y0}px\`, width: \`\${Math.abs(dx)}px\`, height: \`\${Math.abs(dy)}px\` });
        const a = toWorld(x0, y0), b = toWorld(x0 + Math.abs(dx), y0 + Math.abs(dy));
        selN.clear(); selE.clear();
        for (const n of doc.nodes) if (n.x < b.x && n.x + n.width > a.x && n.y < b.y && n.y + n.height > a.y) selN.add(n.id);
        for (const [id, el] of els) el.classList.toggle("sel", selN.has(id));
        break;
      }
    }
  });

  function endPointer(e) {
    pointers.delete(e.pointerId);
    if (!act) return;
    if (act.kind === "pinch") { if (pointers.size === 0) act = null; return; }
    if (act.id !== e.pointerId) return;
    const a = act; act = null;
    stage.classList.remove("panning");
    marquee.style.display = "none";
    const p = stagePoint(e), w = toWorld(p.x, p.y);
    if (a.kind === "connect") {
      drawEdges();
      if (!a.moved) return;
      const hit = document.elementFromPoint(e.clientX, e.clientY);
      const target = hit && hit.closest(".node");
      snapshot();
      let to;
      if (target && target.dataset.id !== a.from) to = byId(target.dataset.id);
      else if (!target) {
        to = { id: newId(), type: "text", text: "", x: w.x - 130, y: w.y - 40, width: 260, height: 80 };
        doc.nodes.push(to);
      }
      if (!to) { undoStack.pop(); return; }
      doc.edges.push({ id: newId(), fromNode: a.from, fromSide: a.side, toNode: to.id, toSide: target ? nearestSide(to, w) : oppositeSide(a.side) });
      render(); changed();
      if (!target) { selN.clear(); selN.add(to.id); render(); startEditing(to.id); }
      return;
    }
    if (a.moved) {
      if (a.kind === "move" || a.kind === "resize") { render(); changed(); }
      if (a.kind === "marquee") render();
      return;
    }
    // a tap / click without movement
    if (followLink(a.target)) return;
    const kind = a.kind, id = kind === "move" ? a.start[0]?.n.id : kind === "edge" ? a.edge : null;
    const now = Date.now();
    const dbl = lastTap && now - lastTap.t < 350 && Math.hypot(lastTap.p.x - p.x, lastTap.p.y - p.y) < 12 && lastTap.kind === kind && lastTap.id === id;
    lastTap = dbl ? null : { t: now, p, kind, id };
    if (a.clear && !dbl) { selN.clear(); selE.clear(); render(); }
    if (!dbl) return;
    if (kind === "pan" && !readOnly && !invalid) newText(w);
    else if (kind === "move") onDoubleNode(byId(a.target.closest(".node").dataset.id));
    else if (kind === "edge") editEdgeLabel(a.edge);
  }
  stage.addEventListener("pointerup", endPointer);
  stage.addEventListener("pointercancel", endPointer);

  const oppositeSide = (s) => ({ top: "bottom", bottom: "top", left: "right", right: "left" }[s]);

  async function onDoubleNode(n) {
    if (!n) return;
    if (n.type === "text") return startEditing(n.id);
    if (readOnly) return;
    if (n.type === "group") {
      const label = await sys("editor.prompt", "Group name:", n.label || "");
      if (label == null) return;
      snapshot(); n.label = label; render(); changed();
    } else if (n.type === "link") {
      const url = await sys("editor.prompt", "Link URL:", n.url || "");
      if (!url) return;
      snapshot(); n.url = url.trim(); render(); changed();
    } else if (n.type === "file") {
      sys("editor.navigate", /\\.md$/i.test(n.file) ? n.file.replace(/\\.md$/i, "") : n.file);
    }
  }
  async function editEdgeLabel(id) {
    const e = doc.edges.find((x) => x.id === id);
    if (!e || readOnly) return;
    const label = await sys("editor.prompt", "Arrow label (empty = none):", e.label || "");
    if (label == null) return;
    snapshot();
    if (label.trim()) e.label = label.trim(); else delete e.label;
    render(); changed();
  }

  stage.addEventListener("wheel", (e) => {
    e.preventDefault();
    const p = stagePoint(e);
    if (e.ctrlKey || e.metaKey) zoomAt(p.x, p.y, Math.exp(-e.deltaY * 0.01));
    else { view.x -= e.deltaX; view.y -= e.deltaY; applyView(); }
  }, { passive: false });

  // ---- keyboard, paste, drop -------------------------------------------------------------
  let spaceDown = false;
  window.addEventListener("keydown", (e) => {
    if (editing || e.defaultPrevented) return;
    const mod = e.ctrlKey || e.metaKey;
    if (e.key === " ") { spaceDown = true; return; }
    if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); deleteSelection(); }
    else if (mod && e.key.toLowerCase() === "z" && !e.shiftKey) { e.preventDefault(); undo(); }
    else if (mod && (e.key.toLowerCase() === "y" || (e.key.toLowerCase() === "z" && e.shiftKey))) { e.preventDefault(); redo(); }
    else if (mod && e.key.toLowerCase() === "a") { e.preventDefault(); doc.nodes.forEach((n) => selN.add(n.id)); render(); }
    else if (e.key === "Escape") { selN.clear(); selE.clear(); render(); }
    else if (e.key === "Enter" && selN.size === 1) { e.preventDefault(); onDoubleNode(byId([...selN][0])); }
  });
  window.addEventListener("keyup", (e) => { if (e.key === " ") spaceDown = false; });

  document.addEventListener("paste", (e) => {
    if (editing || readOnly || invalid) return;
    const files = [...(e.clipboardData?.items || [])].filter((i) => i.kind === "file").map((i) => i.getAsFile()).filter(Boolean);
    const c = center();
    if (files.length) { e.preventDefault(); addFiles(files, c); return; }
    const text = e.clipboardData?.getData("text/plain");
    if (!text || !text.trim()) return;
    e.preventDefault();
    if (/^https?:\\/\\/\\S+$/.test(text.trim())) addNode({ type: "link", url: text.trim(), x: c.x - 200, y: c.y - 50, width: 400, height: 100 });
    else addNode({ type: "text", text, x: c.x - 150, y: c.y - 60, width: 300, height: Math.min(400, 60 + 22 * text.split("\\n").length) });
  });
  stage.addEventListener("dragover", (e) => { e.preventDefault(); });
  stage.addEventListener("drop", (e) => {
    e.preventDefault();
    if (readOnly || invalid) return;
    const files = [...(e.dataTransfer?.files || [])];
    const p = stagePoint(e);
    if (files.length) addFiles(files, toWorld(p.x, p.y));
  });

  // ---- buttons -------------------------------------------------------------------------
  const on = (id, fn) => $(id).addEventListener("click", (e) => { e.stopPropagation(); fn(); });
  on("#b-card", () => newText(center()));
  on("#b-page", addPage);
  on("#b-link", addLink);
  on("#b-group", addGroup);
  on("#b-image", () => $("#file").click());
  $("#file").addEventListener("change", (e) => { const fs = [...e.target.files]; e.target.value = ""; addFiles(fs, center()); });
  on("#del", deleteSelection);
  on("#undo", undo);
  on("#redo", redo);
  on("#z-in", () => { const r = stage.getBoundingClientRect(); zoomAt(r.width / 2, r.height / 2, 1.25); });
  on("#z-out", () => { const r = stage.getBoundingClientRect(); zoomAt(r.width / 2, r.height / 2, 0.8); });
  on("#z-fit", fit);
  const colorsEl = $("#colors");
  [["", "none"], ...COLORS.map((c) => [c, ""])].forEach(([c, cls]) => {
    const b = document.createElement("button");
    b.className = \`sw \${cls}\`;
    b.title = c ? \`Colour \${c}\` : "No colour";
    if (c) b.style.background = \`var(--c-\${c})\`;
    b.addEventListener("click", (e) => { e.stopPropagation(); setColor(c); });
    colorsEl.appendChild(b);
  });
  window.addEventListener("resize", () => applyView());
  applyView();
})();
<\/script>
</body>
</html>
`;var wr=/^(\s*)[*+-]\s+(.*)$/,R=/\s*\[([^[\]:]*):([^[\]]*)\]\s*$/;function D(e){return e.replace(/\r\n?/g,`
`)}function Pr(e){let n=0;for(let r of e)n+=r==="	"?4:1;return n}function C(e,n="/"){let r=e.lastIndexOf(n);return r<0?{folder:"",name:e}:{folder:e.slice(0,r),name:e.slice(r+n.length)}}function E(e,n){return e===""?n:`${e}/${n}`}function z(e){let n=[],r=[],o=-1,i=!1,c=0;for(let s of e.split(`
`)){let p=c;c+=s.length+1;let u=wr.exec(s);if(!u){if(o>=0){if(s.trim()==="")i=!0;else if(i)break}continue}let a=Pr(u[1]);if(o<0){if(a>0)continue;o=p}i=!1;let d=u[2].trim(),l=[],f=R.exec(d);for(;f;)l.unshift([f[1].trim(),f[2].trim()]),d=d.slice(0,f.index),f=R.exec(d);let h={text:d.trim(),attributes:Object.fromEntries(l),children:[]};for(;r.length>0&&r[r.length-1].indent>=a;)r.pop();r.length===0?n.push(h):r[r.length-1].item.children.push(h),r.push({indent:a,item:h})}return o<0?null:{start:o,roots:n}}function N(e){let n=new Map,r=new Map,o=z(D(e));if(!o)return{order:n,attributes:r};let i=(s,p)=>{let u=n.get(s)??[];u.includes(p)||u.push(p),n.set(s,u)},c=(s,p)=>{let u=s.text===""?"":E(p,s.text),{folder:a,name:d}=C(u);if(d===""){for(let h of s.children)c(h,p);return}let{[B]:l,...f}=s.attributes;l!==U&&i(a,d),Object.keys(f).length>0&&r.set(u,{...r.get(u),...f});for(let h of s.children)c(h,u)};for(let s of o.roots)c(s,"");return{order:n,attributes:r}}function F(e){let n=D(e),r=z(n);return r?n.slice(0,r.start):n.trim()===""?"":`${n.trimEnd()}

`}var B="order",U="auto";function I(e,n,r,o=new Map){let i=new Set,c=a=>{for(let d=a;d!==""&&!i.has(d);d=C(d).folder)i.add(d)};for(let[a,d]of n){c(a);for(let l of d)l!==""&&c(E(a,l))}for(let a of o.keys())c(a);let s=new Map;for(let a of i){let{folder:d,name:l}=C(a);n.get(d)?.includes(l)||s.set(d,[...s.get(d)??[],l])}let p=(a,d)=>(d?` [${B}: ${U}]`:"")+Object.entries(o.get(a)??{}).map(([l,f])=>` [${l}: ${f}]`).join(""),u=(a,d)=>{let l=[],f="  ".repeat(d),h=(n.get(a)??[]).filter(b=>b!==""),W=(s.get(a)??[]).sort();for(let[b,Q]of[...h.map(y=>[y,!1]),...W.map(y=>[y,!0])]){let y=E(a,b),$=u(y,d+1);($.length>0||r(y))&&l.push(`${f}* ${b}${p(y,Q)}`,...$)}return l};return`${e}${u("",0).join(`
`)}
`}function j(){return{html:A}}var kr=`{
	"nodes": [],
	"edges": []
}
`;function K(e){let n=e.lastIndexOf("/");return n<0?"":e.slice(0,n+1)}async function Sr(e){let n=e,r=2;for(;await m.fileExists(`${n}.canvas`);)n=`${e} ${r++}`;return n}async function q(e){let n=await Sr(`${e}Canvas`),r=await g.prompt("New canvas (path without .canvas):",n);if(r==null||(r=r.trim().replace(/\.canvas$/i,"").replace(/^\/+/,""),!r||r.endsWith("/")))return;let o=`${r}.canvas`;if(await m.fileExists(o)){await g.flashNotification(`${o} already exists`,"error");return}await m.writeDocument(o,new TextEncoder().encode(kr));let i=await v.get("canvasTreeIcon",null);if(typeof i=="string"&&i.trim())try{await Cr(o,i.trim())}catch(c){console.warn("Canvas created, but its sidebar icon could not be set:",c)}return o}var L="Library/Space Tree Outline";async function Cr(e,n){await g.getCurrentPage()===L&&await g.save();let r="";try{r=await m.readPage(L)}catch{r=""}let[o,i]=await Promise.all([m.listPages(),m.listDocuments()]),c=new Set([e]);for(let a of[...o,...i])c.add(a.name);let s=new Set(c);for(let a of c){let d=a.split("/");for(let l=1;l<d.length;l++)s.add(d.slice(0,l).join("/"))}let{order:p,attributes:u}=N(r);for(let a of u.keys())s.add(a);for(let[a,d]of p){s.add(a);for(let l of d)s.add(a?`${a}/${l}`:l)}u.set(e,{...u.get(e)??{},icon:n}),await m.writePage(L,I(F(r),p,a=>s.has(a),u))}async function G(){let e=await q(K(await g.getCurrentPath()));e&&await g.navigate(e)}async function _(){let e=await q(K(await g.getCurrentPage()));e&&await g.insertAtCursor(`[[${e}]]`)}var V={canvasEditor:j,newCanvasHere:G,newCanvasSlash:_},H={name:"canvas-editor",functions:{canvasEditor:{path:"./canvas.ts:editor",editor:["canvas"]},newCanvasHere:{path:"./canvas.ts:newCanvasHere",command:{name:"Canvas: New canvas here",icon:"layout-dashboard"}},newCanvasSlash:{path:"./canvas.ts:newCanvasSlash",slashCommand:{name:"canvas",description:"Create a canvas next to this page and link it here"}}},assets:{}},go={manifest:H,functionMapping:V};O(V,H,self.postMessage);export{go as plug};
//# sourceMappingURL=canvas-editor.plug.js.map
