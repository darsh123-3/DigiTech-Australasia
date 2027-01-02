/**
 * If one of the page's own code files does not arrive, the page looks right but nothing on it works, and a refresh
 * does not help when the browser has kept the bad copy. This happened on Vercel to people who opened the site in the
 * seconds a new version went live. So: fetch the files again, past the browser's memory, and load the page once more
 * as soon as all of them are good. At most twice a minute, and never once the page works (root.tsx sets dtLive), so
 * a short loss of internet cannot wipe a half-written enquiry. Kept tiny: it sits in the head of every page.
 */
export const mendBoot = `(()=>{var busy,n=0;addEventListener("error",function(e){var t=e.target;if(busy||window.dtLive||!t||!t.tagName||!(t.rel==="modulepreload"||t.rel==="stylesheet"||t.tagName==="SCRIPT"))return;
var s=history.state||{},m=(s.mended||[]).filter(function(x){return Date.now()-x<6e4});if(m.length>1)return;busy=1;
function go(){n++;var f=[].map.call(document.querySelectorAll('link[rel="modulepreload"],link[rel="stylesheet"]'),function(l){return l.href});
Promise.all(f.map(function(u){return fetch(u,{cache:"reload"}).then(function(r){if(!r.ok||!/javascript|css/.test(r.headers.get("content-type")))throw 0;return r.blob()})}))
.then(function(){if(window.dtLive)return;m.push(Date.now());history.replaceState(Object.assign({},history.state,{mended:m}),"");location.reload()},function(){if(n<8)setTimeout(go,n*1500)})}
setTimeout(go,800)},true)})()`;
