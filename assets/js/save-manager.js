(() => {
"use strict";

const DB_NAME="fronteira-linguagens-backups";
const DB_VERSION=1;
const STORE="snapshots";
const LEGACY_KEY="fronteira-linguagens-save-v1";
const STATUS_ID="saveBackupStatus";
let dbPromise=null;
let writeQueue=Promise.resolve();

function status(message){
  const el=document.getElementById(STATUS_ID);
  if(el)el.textContent=message;
}
function openDB(){
  if(!("indexedDB" in window))return Promise.reject(new Error("IndexedDB não é suportado neste navegador."));
  if(dbPromise)return dbPromise;
  dbPromise=new Promise((resolve,reject)=>{
    const request=indexedDB.open(DB_NAME,DB_VERSION);
    request.onupgradeneeded=()=>{
      const db=request.result;
      if(!db.objectStoreNames.contains(STORE))db.createObjectStore(STORE);
    };
    request.onsuccess=()=>resolve(request.result);
    request.onerror=()=>reject(request.error||new Error("Não foi possível abrir o banco de backups."));
    request.onblocked=()=>reject(new Error("O banco de backups está bloqueado por outra aba."));
  });
  return dbPromise;
}
function transaction(mode,operation){
  return openDB().then(db=>new Promise((resolve,reject)=>{
    const tx=db.transaction(STORE,mode);
    const store=tx.objectStore(STORE);
    let result;
    try{result=operation(store)}catch(error){reject(error);return}
    tx.oncomplete=()=>resolve(result&&result.result!==undefined?result.result:result);
    tx.onerror=()=>reject(tx.error||new Error("Falha na transação de backup."));
    tx.onabort=()=>reject(tx.error||new Error("Transação de backup cancelada."));
  }));
}
function readSnapshot(key){
  return openDB().then(db=>new Promise((resolve,reject)=>{
    const request=db.transaction(STORE,"readonly").objectStore(STORE).get(key);
    request.onsuccess=()=>resolve(request.result||null);
    request.onerror=()=>reject(request.error||new Error("Falha ao ler backup."));
  }));
}
function validSave(data){
  const tiles=new Set(["grass","flower","sand","water","tree","rock","path","wall"]);
  return !!data&&typeof data==="object"&&[1,2,3,4].includes(data.schemaVersion)&&
    Array.isArray(data.world)&&data.world.length===32&&
    data.world.every(row=>Array.isArray(row)&&row.length===48&&row.every(tile=>tiles.has(tile)))&&
    Array.isArray(data.props)&&data.props.every(p=>p&&Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=0&&p.x<48&&p.y>=0&&p.y<32&&["tree","rock"].includes(p.k))&&
    data.player&&Number.isFinite(data.player.x)&&Number.isFinite(data.player.y)&&data.player.x>=0&&data.player.y>=0&&data.player.x<1536&&data.player.y<1024;
}
async function mirror(data){
  if(!validSave(data))throw new Error("O jogo tentou criar um backup de dados inválidos.");
  const stableCopy=JSON.parse(JSON.stringify(data));
  const snapshot={format:"fronteira-backup",formatVersion:1,savedAt:new Date().toISOString(),save:stableCopy};
  writeQueue=writeQueue.then(async()=>{
    const db=await openDB();
    await new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,"readwrite");
      const store=tx.objectStore(STORE);
      const get=store.get("latest");
      get.onsuccess=()=>{
        if(get.result)store.put(get.result,"previous");
        store.put(snapshot,"latest");
      };
      tx.oncomplete=resolve;
      tx.onerror=()=>reject(tx.error||new Error("Não foi possível gravar o backup."));
      tx.onabort=()=>reject(tx.error||new Error("Backup cancelado."));
    });
  });
  await writeQueue;
  status("BACKUP LOCAL ATUALIZADO");
  return true;
}
async function requestPersistence(){
  if(navigator.storage&&navigator.storage.persist){
    try{
      const granted=await navigator.storage.persist();
      status(granted?"ARMAZENAMENTO PERSISTENTE AUTORIZADO":"ARMAZENAMENTO LOCAL · BACKUP ATIVO");
      return granted;
    }catch(error){status("BACKUP ATIVO · PERMISSÃO NÃO CONFIRMADA");return false}
  }
  status("BACKUP ATIVO · PERSISTÊNCIA NÃO SUPORTADA");
  return false;
}
function download(data){
  const blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
  const url=URL.createObjectURL(blob);
  const link=document.createElement("a");
  link.href=url;
  link.download="a-fronteira-save-"+new Date().toISOString().replace(/[:.]/g,"-")+".json";
  document.body.appendChild(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function exportSave(){
  let raw;
  try{raw=localStorage.getItem(LEGACY_KEY)}catch(error){status("NÃO FOI POSSÍVEL LER O SAVE");return}
  if(!raw){status("NENHUM SAVE PARA EXPORTAR");return}
  try{
    const save=JSON.parse(raw);
    if(!validSave(save))throw new Error("O salvamento atual não passou na validação.");
    download({format:"fronteira-save",formatVersion:1,game:"A Fronteira das Linguagens",exportedAt:new Date().toISOString(),save});
    status("ARQUIVO JSON EXPORTADO");
  }catch(error){status("EXPORTAÇÃO FALHOU: "+error.message)}
}
async function importFile(file){
  if(!file)return;
  try{
    const parsed=JSON.parse(await file.text());
    const save=parsed&&parsed.format==="fronteira-save"?parsed.save:
      parsed&&parsed.format==="fronteira-backup"?parsed.save:parsed;
    if(!validSave(save))throw new Error("Arquivo inválido ou incompatível. Nenhum dado foi alterado.");
    const raw=JSON.stringify(save);
    localStorage.setItem(LEGACY_KEY,raw);
    await mirror(save);
    status("SAVE IMPORTADO · RECARREGANDO");
    location.reload();
  }catch(error){status("IMPORTAÇÃO RECUSADA: "+error.message)}
}
async function restoreLatest(){
  try{
    let snapshot=await readSnapshot("latest");
    if(!snapshot)snapshot=await readSnapshot("previous");
    if(!snapshot||!validSave(snapshot.save))throw new Error("Nenhum backup íntegro foi encontrado.");
    localStorage.setItem(LEGACY_KEY,JSON.stringify(snapshot.save));
    status("BACKUP RESTAURADO · RECARREGANDO");
    location.reload();
  }catch(error){status("RESTAURAÇÃO FALHOU: "+error.message)}
}
async function clear(){
  try{
    const db=await openDB();
    await new Promise((resolve,reject)=>{
      const tx=db.transaction(STORE,"readwrite");
      tx.objectStore(STORE).clear();
      tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
    });
  }catch(error){status("SAVE PRINCIPAL APAGADO · BACKUP NÃO LIMPO")}
}
function bindUI(){
  const exportBtn=document.getElementById("saveExportBtn");
  const importBtn=document.getElementById("saveImportBtn");
  const restoreBtn=document.getElementById("saveRestoreBtn");
  const input=document.getElementById("saveImportFile");
  if(exportBtn)exportBtn.addEventListener("click",exportSave);
  if(importBtn&&input)importBtn.addEventListener("click",()=>input.click());
  if(input)input.addEventListener("change",()=>{const file=input.files&&input.files[0];importFile(file);input.value=""});
  if(restoreBtn)restoreBtn.addEventListener("click",restoreLatest);
}
window.DurableSave={mirror,exportSave,importFile,restoreLatest,clear,requestPersistence,validSave};
bindUI();
requestPersistence();
})();
