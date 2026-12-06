var C='mlm-v190';
var SHELL=['./','./index.html','./manifest.webmanifest','./icon.svg'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(C).then(function(c){return Promise.all(SHELL.map(function(u){return fetch(new Request(u,{cache:'reload'})).then(function(r){if(r&&r.ok)return c.put(u,r)}).catch(function(){})}))}).then(function(){return self.skipWaiting()}));
});
self.addEventListener('activate',function(e){
  e.waitUntil(caches.keys().then(function(ks){
    return Promise.all(ks.filter(function(k){return k!==C}).map(function(k){return caches.delete(k)}));
  }).then(function(){return self.clients.claim()}));
});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request.mode==='navigate'||e.request.destination==='document'?new Request(e.request.url,{cache:'no-store'}):e.request).then(function(r){
    var cp=r.clone();
    caches.open(C).then(function(c){c.put(e.request,cp)});
    return r;
  }).catch(function(){
    return caches.match(e.request).then(function(r){return r||caches.match('./index.html')});
  }));
});
self.addEventListener('notificationclick',function(e){
  e.notification.close();
  var id=e.notification.data&&e.notification.data.task;
  var u='./'+(id?'?task='+encodeURIComponent(id):'');
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(function(l){
    if(l.length&&l[0].navigate&&id)return l[0].navigate(u).then(function(c){return c&&c.focus&&c.focus()});
    if(l.length&&l[0].focus)return l[0].focus();
    return self.clients.openWindow(u);
  }));
});
