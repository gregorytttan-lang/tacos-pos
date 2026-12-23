// DEMO MODE: a stand-in for Firebase that keeps everything in this browser only.
// Loaded only while config.js has no Firebase apiKey.
(function(){
  const KEY = "demo_taco_db";
  let root = {}; try{ root = JSON.parse(localStorage.getItem(KEY)) || {}; }catch(e){}
  const parts = p => p.split("/").filter(Boolean);
  const get = p => parts(p).reduce((o,k) => (o == null ? null : (o[k] === undefined ? null : o[k])), root);
  const clone = v => v == null ? null : JSON.parse(JSON.stringify(v));
  function put(p, v){
    const ks = parts(p), last = ks.pop(); let o = root;
    ks.forEach(k => { if(o[k] == null || typeof o[k] !== "object") o[k] = {}; o = o[k]; });
    if(v == null) delete o[last]; else o[last] = clone(v);
  }
  let subs = [];
  function save(){ try{ localStorage.setItem(KEY, JSON.stringify(root)); }catch(e){} fire(); }
  function fire(){ subs.slice().forEach(s => s.run()); }
  window.addEventListener("storage", e => { if(e.key === KEY){ try{ root = JSON.parse(e.newValue) || {}; }catch(x){} fire(); } });
  const snap = (v,k) => ({val: () => clone(v), exists: () => v != null, key: k});
  function mk(path, q){
    q = q || {};
    const read = () => {
      if(path === ".info/connected") return true;
      let v = get(path);
      if(q.by && v){
        let e = Object.entries(v).filter(([,x]) => x && (q.from == null || x[q.by] >= q.from) && (q.to == null || x[q.by] <= q.to));
        e.sort((a,b) => a[1][q.by] - b[1][q.by]); if(q.last) e = e.slice(-q.last);
        v = e.length ? Object.fromEntries(e) : null;
      }
      return v;
    };
    const r = {
      child: c => mk(path + "/" + c),
      orderByChild: by => mk(path, {...q, by}), startAt: from => mk(path, {...q, from}),
      endAt: to => mk(path, {...q, to}), limitToLast: last => mk(path, {...q, last}),
      set: v => { put(path, v); save(); return Promise.resolve(); },
      update: o => { Object.entries(o).forEach(([k,v]) => put(path + "/" + k, v)); save(); return Promise.resolve(); },
      remove: () => { put(path, null); save(); return Promise.resolve(); },
      push: v => { put(path + "/m" + Date.now() + Math.random().toString(36).slice(2,6), v); save(); return Promise.resolve(); },
      transaction: (fn, cb) => {
        const n = fn(clone(get(path))); const ok = n !== undefined;
        if(ok){ put(path, n); save(); }
        const s = snap(get(path)); setTimeout(() => cb && cb(null, ok, s), 0);
        return Promise.resolve({committed: ok, snapshot: s});
      },
      once: () => Promise.resolve(snap(read())),
      on: (ev, cb) => {
        const seen = {}; let prev;
        const s = {path, ev, cb, run: () => {
          const v = read();
          if(ev === "child_added") Object.entries(v || {}).forEach(([k,x]) => { if(!seen[k]){ seen[k] = 1; cb(snap(x,k)); } });
          else { const j = JSON.stringify(v); if(j !== prev){ prev = j; cb(snap(v)); } }
        }};
        subs.push(s); setTimeout(s.run, 0); return cb;
      },
      off: (ev, cb) => { subs = subs.filter(s => !(s.path === path && s.ev === ev && (!cb || s.cb === cb))); }
    };
    return r;
  }
  let user = null, watchers = [];
  try{ if(sessionStorage.getItem("demo_taco_staff")) user = {email: CONFIG.staffEmail}; }catch(e){}
  const authObj = {
    get currentUser(){ return user; }, setPersistence: () => Promise.resolve(),
    onAuthStateChanged: f => { watchers.push(f); setTimeout(() => f(user), 0); },
    signInWithEmailAndPassword: (email, pw) => {
      if(pw !== "demo") return Promise.reject({code: "auth/wrong-password"});
      user = {email, getIdToken: () => Promise.resolve("demo")}; sessionStorage.setItem("demo_taco_staff", "1");
      watchers.forEach(f => f(user)); return Promise.resolve();
    },
    signOut: () => { user = null; sessionStorage.removeItem("demo_taco_staff"); watchers.forEach(f => f(null)); return Promise.resolve(); }
  };
  const auth = () => authObj; auth.Auth = {Persistence: {SESSION: "session"}};
  window.firebase = {initializeApp(){}, database: () => ({ref: p => mk(p || "")}), auth};
})();
