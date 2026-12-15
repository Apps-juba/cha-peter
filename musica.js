// ===== MÚSICA DE FUNDO COMPARTILHADA (index.html + sorteio.html) =====
// Salva o ponto da música e o estado (ligada/desligada) para continuar de onde parou ao trocar de página.
function iniciarMusica(){
  const SRC='audio/musica.mp3', VOLUME=0.4;
  let musica=document.getElementById('musicaFundo');
  if(!musica){
    musica=document.createElement('audio');
    musica.id='musicaFundo';musica.src=SRC;musica.loop=true;musica.preload='auto';
    document.body.appendChild(musica);
  }
  musica.volume=VOLUME;

  // Botão: usa o #toggleMusica se a página já tiver; senão cria um flutuante.
  let botao=document.getElementById('toggleMusica');
  if(!botao){
    botao=document.createElement('a');
    botao.id='toggleMusica';botao.setAttribute('role','button');botao.tabIndex=0;
    botao.setAttribute('aria-label','Ligar ou desligar a música de fundo');
    botao.style.cssText='position:fixed;right:14px;bottom:14px;z-index:9999;padding:9px 14px;border-radius:999px;background:rgba(9,15,48,.82);border:1px solid rgba(98,231,255,.4);color:#eaf8ff;font:600 .78rem Poppins,sans-serif;cursor:pointer;text-decoration:none;backdrop-filter:blur(6px)';
    document.body.appendChild(botao);
  }

  let desligada=false;
  try{desligada=localStorage.getItem('musicaDesligada')==='1';}catch(e){}

  // Retoma do ponto salvo.
  function restaurar(){
    try{
      const t=parseFloat(sessionStorage.getItem('musicaTempo')||'0');
      if(t>0&&isFinite(t)){
        if(musica.readyState>=1)musica.currentTime=t;
        else musica.addEventListener('loadedmetadata',()=>{try{musica.currentTime=t;}catch(e){}},{once:true});
      }
    }catch(e){}
  }
  function salvar(){try{sessionStorage.setItem('musicaTempo',String(musica.currentTime||0));}catch(e){}}
  restaurar();
  setInterval(()=>{if(!musica.paused)salvar();},500);
  window.addEventListener('pagehide',salvar);
  window.addEventListener('beforeunload',salvar);
  document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(a)salvar();},true);

  const gatilhos=['pointerup','touchend','click','keydown'];
  function rotulo(){botao.textContent=(desligada||musica.paused)?'🔇 Ligar música':'🔊 Desligar música';}
  function removerGatilhos(){gatilhos.forEach(t=>document.removeEventListener(t,gatilho,true));}
  function tocar(){
    if(desligada)return;
    const p=musica.play();
    if(p&&p.then)p.then(removerGatilhos).catch(()=>{});
  }
  // Se o navegador bloquear o autoplay, começa no primeiro toque/clique.
  function gatilho(e){if(e.target.closest&&e.target.closest('#toggleMusica'))return;tocar();}
  function alternar(){
    if(musica.paused||desligada){desligada=false;removerGatilhos();musica.play().catch(()=>{});}
    else{desligada=true;musica.pause();}
    try{localStorage.setItem('musicaDesligada',desligada?'1':'0');}catch(e){}
    rotulo();
  }
  botao.addEventListener('click',e=>{e.preventDefault();alternar();});
  botao.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();alternar();}});
  musica.addEventListener('play',rotulo);musica.addEventListener('pause',rotulo);
  document.addEventListener('visibilitychange',()=>{if(document.hidden){salvar();musica.pause();}else tocar();});

  if(desligada){rotulo();return;}
  gatilhos.forEach(t=>document.addEventListener(t,gatilho,true));
  tocar();rotulo();
}
// Espera o <body> existir (funciona com o script no <head> ou no fim da página).
if(document.body)iniciarMusica();
else document.addEventListener('DOMContentLoaded',iniciarMusica);
