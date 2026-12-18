// Liga o Alvora ao Firebase: login com Google e dados em users/<uid>/...
{
const V = 'https://www.gstatic.com/firebasejs/10.12.2/';
const tela = document.createElement('div');
tela.id = 'login';
tela.hidden = true;
tela.innerHTML = '<h1>Entre no Alvora</h1><p>Seus dados ficam na sua conta e aparecem em qualquer aparelho.</p><button class="cheio">Entrar com Google</button><p role="status"></p>';
document.body.append(tela);
const aviso = t => { tela.lastElementChild.textContent = t; };

const conecta = (async () => {
  const cfg = window.ALVORA_FIREBASE;
  if (!cfg || !cfg.apiKey) {
    tela.hidden = false;
    tela.querySelector('button').hidden = true;
    aviso('Falta ligar a nuvem no arquivo config.js.');
    return null;
  }
  const [A, U, F] = await Promise.all(['app', 'auth', 'firestore'].map(m => import(V + 'firebase-' + m + '.js')));
  const app = A.initializeApp(cfg), auth = U.getAuth(app);
  const fs = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) });
  const pessoa = await new Promise(ok => {
    U.onAuthStateChanged(auth, u => { tela.hidden = !!u; if (u) ok(u); });
    tela.querySelector('button').onclick = async () => {
      aviso('');
      try { await U.signInWithPopup(auth, new U.GoogleAuthProvider()); }
      catch (e) { aviso('Não deu para entrar. Tente de novo.'); }
    };
  });
  const ref = p => F.doc(fs, 'users/' + pessoa.uid + '/' + p);
  const snap = d => ({ id: d.id, exists: d.exists(), data: () => d.data(), metadata: d.metadata });
  const meta = { includeMetadataChanges: true };
  const db = {
    doc: p => ({
      // Sem internet, o Firestore guarda no aparelho e envia depois.
      set: d => {
        const envio = F.setDoc(ref(p), d);
        envio.catch(() => {});
        return Promise.race([envio.then(() => ({ local: false })), new Promise(r => setTimeout(r, 5000, { local: true }))]);
      },
      delete: () => F.deleteDoc(ref(p)),
      onSnapshot: (f, erro) => F.onSnapshot(ref(p), meta, d => f(snap(d)), erro)
    }),
    collection: c => ({
      onSnapshot: (f, erro) => F.onSnapshot(F.collection(fs, 'users/' + pessoa.uid + '/' + c), meta, s => f({ docs: s.docs.map(snap), metadata: s.metadata }), erro)
    })
  };
  const sair = document.getElementById('sair');
  sair.hidden = false;
  sair.onclick = async () => {
    const enviado = await Promise.race([F.waitForPendingWrites(fs).then(() => true), new Promise(r => setTimeout(r, 4000, false))]);
    if (!enviado) { document.getElementById('bstatus').textContent = 'Ainda há dados para enviar. Conecte à internet antes de sair.'; return; }
    await U.signOut(auth);
    await F.terminate(fs);
    await F.clearIndexedDbPersistence(fs).catch(() => {});
    location.reload();
  };
  return { db, user: { id: async () => pessoa.uid, profiles: async () => ({ [pessoa.uid]: { name: pessoa.displayName || '' } }) } };
})().catch(() => { tela.hidden = false; aviso('Não consegui conectar à nuvem. Verifique a internet e recarregue.'); return null; });

const downloads = {
  save: async ({ filename, data }) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' }));
    a.download = filename;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }
};
window.claude = { use: async n => n === 'downloads' ? downloads : ((await conecta) || {})[n] || null };
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js');
}
