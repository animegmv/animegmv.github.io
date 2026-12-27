let proxy = 0;
const proxyUrls = ['https://api.fsh.plus/file?url=', 'https://proxy.nkm1703.workers.dev?url=', 'https://proxy.uneti-it.workers.dev?url=', 'https://proxy.manhnguyenict.workers.dev?url=', 'https://proxy.cskh-zm.workers.dev?url=', 'https://proxy.manhict.workers.dev?url=', 'https://cors.luckydesigner.workers.dev?'];
const defaultProvider = 3;
const standardHeaders = {
  'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36',
  accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,image/jxl,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7',
  'accept-language': 'en-US,en;q=0.9',
  'sec-ch-ua': '"Google Chrome";v="159", "Not/A)Brand";v="8", "Chromium";v="159"',
  'sec-ch-ua-mobile': '?0',
  'sec-ch-ua-platform': '"Windows"',
  'sec-fetch-mode': 'cors',
  'sec-fetch-site': 'same-origin'
};
const con = document.getElementById('con');
const searchInput = document.getElementById('buswa');
const providerInput = document.getElementById('provider');
let fetchCache = {};
function geturl(url) {
  return new Promise((resolve, reject) => {
    if (fetchCache[url]) {
      resolve(fetchCache[url]);
      return;
    }
    fetch(proxy===proxyUrls.length?url:`${proxyUrls[proxy]}${proxy===0?encodeURIComponent(url):url}`)
      .then(res=>res.text())
      .then(res=>{
        fetchCache[url] = res;
        resolve(res);
      });
  });
}
function getadvancedurl(url, opts, parse=true) {
  return new Promise((resolve, reject) => {
    let k = url+'-'+JSON.stringify(opts);
    if (fetchCache[k]) {
      resolve(fetchCache[k]);
      return;
    }
    fetch(`https://api.fsh.plus/request?url=${encodeURIComponent(url)}`, {
      method: 'POST',
      body: JSON.stringify(opts)
    })
      .then(dat=>dat.json())
      .then(res=>{
        if (parse) res = JSON.parse(res.content);
        fetchCache[k] = res;
        resolve(res);
      });
  });
}
function getImgUrl(url) {
  if (url.includes('.wp.com')) url = url.replace(/i[0-9].wp.com\//, '');
  if (url.includes('/wp-content/')) url = url.split('?')[0].replace(/-[0-9]+x[0-9]+\./, '.');
  if (['animeflv.net','vww.animeflv.one','cdn.jkdesa.com','cdn.anipixcdn.co','image.tmdb.org','s4.anilist.co','cdn.animeav1.com','veranime.ninja','animeflv.ar','hianimeee.buzz','aniwaves.pro'].includes(new URL(url).hostname)) return url;
  return proxy===proxyUrls.length?url:`${proxyUrls[proxy]}${proxy===0?encodeURIComponent(url):url}`;
}
function download(url, name, id) {
  let a = document.createElement('a');
  a.style.display = 'none';
  a.href = url;
  a.download = `${name} - ${id}.mp4`;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function showSearch(con, next_page=false) {
  document.getElementById('results').innerHTML = `<p>${con.length} results</p>
${state[si].n>1?`<button onclick="si=state.length;state[si]=state[si-1];state[si].n=${state[si].n-1};setTop();">Prev</button>`:''}
${state[si].n>1?state[si].n:''}
${next_page?`<button onclick="si=state.length;state[si]=state[si-1];state[si].n=${state[si].n+1};setTop();">Next</button>`:''}
<div class="wrap">
  ${con.map(m=>`<div onclick="state[state.length]={page:'ep',id:'${m.id}',t:\`${m.title.replaceAll('"','”')}\`,img:'${m.img}',provider:state[si].provider};si=state.length-1;setTop();" class="clicky">
  <img src="${m.img}" loading="lazy" referrerpolicy="no-referrer">
  <div class="shadow"></div>
  <span title="${m.title}">${m.title}</span>
</div>`).join('')}
</div>`;
}
function search() {
  if (state[si].q==='doom') location.href='/doom';
  let page = state[si].n;
  let quer = state[si].q;
  let provider = state[si].provider??defaultProvider;
  switch (provider) {
    case 0:
      geturl(`https://reanime.to/api/v1/search?limit=30&q=${quer}&offset=${(page-1)*30}`)
        .then(res=>{
          let con = JSON.parse(res).results
            .map(m => {
              return {
                id: m.anime_id,
                title: m.title.english||m.title.romaji||m.title.native,
                img: m.cover_image.extra_large
              };
            });
          showSearch(con, con.length>29);
        });
      break;
    case 1:
      geturl(`https://animeflv.one/animes?buscar=${quer}&pag=${page}`)
        .then(res=>{
          let con = Array.from(res
            .match(/<div class="ul x6">(?:[^¬]|¬)*?<\/div>/g)[0]
            .match(/<article class="li">(?:[^¬]|¬)*?<\/article>/g) ?? [])
            .map(m => {
              return {
                id: m.match(/<a href="(.*?)".*?>/)[1].split('/').slice(-1)[0],
                title: m.match(/<h3 class="h"><a.*?>(.*?)<\/a><\/h3>/)[1].replaceAll("'","&#39;"),
                img: getImgUrl(m.match(/<img.*? data-src="(.*?)" .*?>/)[1])
              };
            });
          showSearch(con, con.length>23);
        })
      break;
    case 2:
      geturl(`https://animeflv.ar/page/${page}/?s=${quer}`)
        .then(res=>{
          let con = Array.from(res
            .match(/<div class="listupd">(?:[^¬]|¬)*?<\/div>\s*<div class="pagination">/g)[0]
            .match(/<article class="bs" itemscope="itemscope" itemtype=".*?">(?:[^¬]|¬)*?<\/article>/g) ?? [])
            .map(m => {
              return {
                id: m.match(/<a href="(.*?)".*?>/)[1].split('/').slice(-2)[0],
                title: m.match(/<img.*?title="(.*?)".*?>/)[1].replaceAll("'","&#39;"),
                img: getImgUrl(m.match(/<img.*?src="(.*?)".*?>/)[1])
              };
            });
          showSearch(con, con.length>19);
        })
      break;
    case 3:
      geturl(`https://anikototv.bz/filter?keyword=${quer}&page=${page}`)
        .then(res=>{
          const parser = new DOMParser();
          const doc = parser.parseFromString(res, 'text/html');
          let con = Array.from(doc.getElementById('list-items').querySelectorAll('.item'))
            .map(m => {
              return {
                id: m.querySelector('.name').href.split('watch/')[1].split('/')[0],
                title: m.querySelector('.name').innerText.replaceAll("'","&#39;"),
                img: getImgUrl(m.querySelector('img').src)
              };
            });
          showSearch(con, con.length>29);
        })
      break;
    case 4:
      geturl(`https://aniwaves.pro/search?keyword=${quer}&page=${page}`)
        .then(res=>{
          const parser = new DOMParser();
          const doc = parser.parseFromString(res, 'text/html');
          let con = Array.from(doc.querySelector('#app-wrapper section > div:nth-child(3)').querySelectorAll('div.group'))
            .map(m => {
              return {
                id: m.querySelector('a').href.split('watch/')[1].split('/')[0],
                title: m.querySelector('a.font-medium').innerText.replaceAll("'","&#39;"),
                img: getImgUrl('https://aniwaves.pro/'+m.querySelector('img').getAttribute('src'))
              };
            });
          showSearch(con, con.length>23);
        })
      break;
    case 5:
      geturl(`https://api.themoviedb.org/3/${quer===''?'movie/now_playing':'search/multi'}?api_key=abbf502ad7ef5458bf0b91e09d5043c0&include_adult=true${quer?'&query='+quer:''}&page=${page}`)
        .then(res=>{
          res = JSON.parse(res);
          let con = res.results
            .filter(m=>m.media_type!=='person')
            .map(m => {
              return {
                id: (quer===''?'movie':m.media_type)+'-'+m.id,
                title: m.title??m.name,
                img: getImgUrl('https://image.tmdb.org/t/p/w500/'+m.poster_path)
              };
            });
          showSearch(con, page<res.total_pages);
        })
      break;
    case 6:
      geturl(`https://veranime.ninja/page/${page}?s=${quer}`)
        .then(res=>{
          const parser = new DOMParser();
          const doc = parser.parseFromString(res, 'text/html');
          let con = Array.from(doc.querySelector('div.search-page').querySelectorAll('div.result-item'))
            .map(m=>{
              return {
                id: m.querySelector('.details a').href.slice(0,-1).split('/').slice(-2).join('/'),
                title: m.querySelector('.details a').innerText.replaceAll("'","&#39;"),
                img: getImgUrl(m.querySelector('.thumbnail img').src.replace('w92','original'))
              };
            });
          showSearch(con, con.length>29);
        });
      break;
    case 7:
      if (quer==='') {
        geturl(`https://jkanime.net/directorio?p=${page}`)
          .then(res=>{
            res = JSON.parse(res.match(/var animes = ([^☺]+?);\n/)[1]);
            let con = res.data
              .filter(m=>m.estado!=='Por estrenar')
              .map(m => {
                return {
                  id: m.slug,
                  title: m.title.replaceAll("'","&#39;"),
                  img: getImgUrl(m.image)
                };
              });
            showSearch(con, !!res.next_page_url);
          });
        return;
      }
      geturl(`https://jkanime.net/buscar/${quer}?page=${page}`)
        .then(res=>{
          const parser = new DOMParser();
          const doc = parser.parseFromString(res, 'text/html');
          let con = Array.from(doc.querySelectorAll('.page_directorio > div'))
            .map(m => {
              return {
                id: m.querySelector('a').href.split('/')[3],
                title: m.querySelector('h5 a, h5.card-title').innerText.replaceAll("'","&#39;"),
                img: m.querySelector('div.anime__item__pic.set-bg')?getImgUrl(m.querySelector('div.anime__item__pic.set-bg').getAttribute('data-setbg')):getImgUrl(m.querySelector('img.card-img-top').src)
              };
            });
          showSearch(con, false);
        });
      break;
    case 8:
    case 9:
    case 10:
    case 11:
      geturl(`https://www.miruro.${['to','bz','ru','tv'][provider-8]}/env2.js`)
        .then(env=>{
          let pipe = env.match(/VITE_PROXY_OBF_KEY":"([0-9a-f]+)"/)[1];
          pipe = pipe ? new Uint8Array(pipe.match(/.{2}/g).map(e=>parseInt(e, 16))) : null;

          let obj = {path:'search',method:'GET',query: {q:quer,limit:15,offset:(page-1)*15,sort:'POPULARITY_DESC',type:'ANIME'},body:null,version:'0.2.0'};
          getadvancedurl(`https://www.miruro.${['to','bz','ru','tv'][provider-8]}/api/secure/pipe?e=${window.btoa(JSON.stringify(obj)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/g,'')}`, {
            headers: {
              ...standardHeaders,
              referer: `https://www.miruro.${['to','bz','ru','tv'][provider-8]}/search`
            }
          })
            .then(res=>{
              let obfuscated = res.headers['x-obfuscated'];
              let content = res.content;
              if (obfuscated) {
                content = content.replaceAll('-','+').replaceAll('_','/');
                let buff = Uint8Array.from(atob(content+(content.length%4?'='.repeat(4-content.length%4):'')), e=>e.charCodeAt(0));
                if (obfuscated === '2' && pipe) {
                  let decode = new Uint8Array(buff.length);
                  for (let t = 0; t < a.length; t++) decode[t] = buff[t] ^ pipe[t % pipe.length];
                  buff = decode;
                }
                qr = (r)=>r;
                content = new TextDecoder().decode(qr(buff))
              }
              console.log(JSON.parse(content));
              showSearch([], false/*con.length>29*/);

/*              let con = Array.from(doc.querySelector('div.search-page').querySelectorAll('div.result-item'))
                .map(m=>{
                  return {
                    id: m.querySelector('.details a').href.split('/').slice(-2)[0],
                    title: m.querySelector('.details a').innerText.replaceAll("'","&#39;"),
                    img: getImgUrl(m.querySelector('.thumbnail img').getAttribute('data-src'))
                  };
                });
              showSearch(con, con.length>29);*/
            });
        });
      break;
    case 12:
      geturl(`https://animeav1.com/catalogo?search=${quer}&page=${page}`)
        .then(res=>{
          const parser = new DOMParser();
          const doc = parser.parseFromString(res, 'text/html');
          let con = Array.from(doc.querySelector('main>section>div.grid').querySelectorAll('article'))
            .map(m=>{
              return {
                id: m.querySelector('a').href.split('/')[4],
                title: m.querySelector('h3').innerText.replaceAll("'","&#39;"),
                img: getImgUrl(m.querySelector('img').src)
              };
            });
          showSearch(con, false);
        });
      break;
    case 13:
      geturl(`https://hianimeb.de/?s=${quer}&page=${page}`)
        .then(res=>{
          const parser = new DOMParser();
          const doc = parser.parseFromString(res, 'text/html');
          let con = Array.from(doc.querySelector('.film_list-wrap').querySelectorAll('.flw-item'))
            .map(m => {
              return {
                id: m.querySelector('a').href.split('/')[3],
                title: m.querySelector('h3 a').innerText.replaceAll("'","&#39;"),
                img: getImgUrl(m.querySelector('img').getAttribute('data-src'))
              };
            });
          showSearch(con, false);
        });
      break;
  }
}
function showEpisodes(res) {
  document.getElementById('results').innerHTML = `<div class="anime">
  <div>
    ${res.finished===null?'':`<div class="stat">${res.finished?'Finished':'Ongoing'}</div>`}
    <img src="${state[si].img}" referrerpolicy="no-referrer">
  </div>
  <div style="flex:1">
    <b>Episodes</b>
    <br>
    ${res.next ? 'Next episode: '+new Date(res.next).toLocaleString(navigator, { dateStyle: 'short' }) : ''}
    ${res.eps.map(e=>`<li onclick="state[state.length]={page:'vid',id:'${state[si].id}',t:\`${state[si].t}\`,es:'${e.s}',e:'${e.n}',eid:'${e.id}',provider:state[si].provider};si=state.length-1;setTop();" class="clicky">${e.s?`S ${e.s} `:''}EP ${e.n}</li>`).join('')}
  </div>
</div>`;
}
function episodes() {
  let provider = state[si].provider??defaultProvider;
  switch(provider) {
    case 0:
      geturl(`https://reanime.to/watch/${state[si].id}?ep=1`)
        .then(res=>{
          showEpisodes({
            finished: res.includes(',status:"Finished",'),
            next: res.includes('next_airing_episode:null')?null:res.match(/,next_airing_episode:\{airing_at:"([0-9TZ:\-]+)"/)[1],
            eps: JSON.parse(res.replaceAll(/,titles:\["[^\"]+"\]/g,'').match(/,episodes:(\[[^\]]+\])/)[1].replaceAll(/([{,]\s*)(\w+)\s*:/g, '$1"$2":')).map(ep=>{return { id: ep.episodeId, n: ep.number }}).toReversed()
          });
        });
      break;
    case 1:
    case 2:
      geturl(`https://${['animeflv.one','animeflv.ar'][provider-1]}/anime/${state[si].id}`)
        .then(res=>{
          let data = {};
          switch(provider) {
            case 0:
              data = {
                finished: res.match(/<p class="AnmStts A">/),
                next: JSON.parse(res.match(/var anime_info = \[.*?\];/)[0].split('];')[0].split(' = ')[1]+']')[3],
                eps: JSON.parse(res.match(/var episodes = (\[.*?\]);/)[1]).map(e=>{return { id: e[0], n: e[0] }})
              };
              break;
            case 1:
              data = {
                finished: res.includes('<div class="st c-f"><span>Finalizado</span></div>'),
                next: res.includes('<ul class="ep prox">')?res.match(/Episodio<\/b><strong>(.*?) <i/)[1]:'',
                eps: JSON.parse(res.match(/var eps = (\[.*?\]);/)[1]).map(e=>{return { id: state[si].id+'-'+e[0], n: e[0] }})
              };
              break;
            case 2:
              data = {
                finished: res.match(/<span><b>Status:<\/b> Completed<\/span>/),
                next: '',
                eps: Array.from(res.match(/<div class="ephead">.*?<\/div><ul>(.*?)<\/ul>/)[1].matchAll(/<li.*?>.*?<\/li>/g)).map(e=>{
                  e = e[0];
                  return {
                    id: e.match(/<a href="(.*?)">/)[1].split('/').slice(-2)[0],
                    n: e.match(/<div class="epl-num">(.*?)<\/div>/)[1]
                  }
                })
              };
              break;
          }
          showEpisodes(data);
        });
      break;
    case 3:
      geturl(`https://anikototv.bz/watch/${state[si].id}/ep-1`)
        .then(res=>{
          let id = provider===3?res.match(/const\smangaId\s=\s([0-9]+);/)[1]:state[si].id.split('-').slice(-1)[0];
          getadvancedurl(`https://anikototv.bz/ajax/episode/list/${id}`, {
            method: 'GET',
            headers: {
              ...standardHeaders,
              referer: `https://anikototv.bz/watch/${state[si].id}/ep-1`,
              'x-requested-with': 'XMLHttpRequest'
            }
          })
            .then(res2=>{
              const parser = new DOMParser();
              let doc = parser.parseFromString(res2.result, 'text/html');
              showEpisodes({
                finished: res.includes(`<a href="https://anikototv.bz/status/finished-airing"> Finished Airing </a>`),
                next: res.includes('<div class="alert next-episode">')?res.match(/ \(<span class="count-down" data-target="([0-9]+)"/)[1]*1000:'',
                eps: Array.from(doc.querySelectorAll('li a')).map(e=>{return { id, n: e.getAttribute('data-num') }}).reverse()
              });
            });
        });
      break;
    case 4:
      break
    case 5:
      if (state[si].id.startsWith('movie-')) {
        showEpisodes({
          finished: true,
          next: '',
          eps: [{ id: state[si].id, n: 1 }]
        });
        return;
      }
      geturl(`https://api.themoviedb.org/3/${state[si].id.replace('-','/')}?api_key=abbf502ad7ef5458bf0b91e09d5043c0`)
        .then(async(res)=>{
          res = JSON.parse(res);
          let episodes = [];
          for (let i = 0; i<res.number_of_seasons; i++) {
            let season = await geturl(`https://api.themoviedb.org/3/${state[si].id.replace('-','/')}/season/${i+1}?api_key=abbf502ad7ef5458bf0b91e09d5043c0`);
            season = JSON.parse(season);
            episodes = episodes.concat(season.episodes
              .filter(ep=>new Date(ep.air_date)<Date.now())
              .map(ep=>{return { id: ep.id, n: ep.episode_number, s: i+1 }}));
          }
          showEpisodes({
            finished: res.status==='Ended',
            next: res.next_episode_to_air?res.next_episode_to_air.air_date:'',
            eps: episodes.toReversed()
          });
        });
      break;
    case 6:
      if (state[si].id.startsWith('pelicula/')) {
        showEpisodes({
          finished: true,
          next: null,
          eps: [{ id: state[si].id, n: 1 }]
        });
        return;
      }
      geturl(`https://veranime.ninja/${state[si].id}/`)
        .then(res=>{
          const parser = new DOMParser();
          let doc = parser.parseFromString(res, 'text/html');
          showEpisodes({
            finished: null,
            next: null,
            eps: Array.from(doc.querySelectorAll('#seasons .episodios li'))
              .map(ep=>{return { id: ep.querySelector('a').href.split('/').slice(-2)[0], n: ep.querySelector('.numerando').innerText.split(' - ')[1], s: ep.querySelector('.numerando').innerText.split(' - ')[0] }})
              .toReversed()
          });
        });
      break;
    case 7:
      fetch(`https://api.fsh.plus/file?url=${encodeURIComponent(`https://jkanime.net/${state[si].id}`)}`)
        .then(res=>res.text())
        .then(res=>{
          let csrf = res.match(/<meta name="csrf-token" content="([^"]+?)">/)[1];
          fetch('https://api.fsh.plus/request?url='+encodeURIComponent(res.match(/url: '(https:\/\/jkanime.net\/ajax\/episodes\/[0-9]+\/)'\+/)[1]+'1'), {
            method: 'POST',
            body: JSON.stringify({
              method: 'POST',
              body: '{"_token":"'+csrf+'"}',
              headers: {
                ...standardHeaders,
                referer: `https://jkanime.net/${state[si].id}`
              }
            })
          })
            .then(dat=>dat.json())
            .then(dat=>{
              let data = { data: [] };
              try {
                data = JSON.parse(dat.content);
              } catch(err) {}
              showEpisodes({
                finished: res.includes('<div class="enemision finished">Concluido</div>'),
                next: '',
                eps: data.data.map(ep=>{return { id: ep.id, n: ep.number }})
              });
            });
        });
      break;
    case 12:
      geturl(`https://animeav1.com/media/${state[si].id}/`)
        .then(res=>{
          const parser = new DOMParser();
          let doc = parser.parseFromString(res, 'text/html');
          showEpisodes({
            finished: null,
            next: null,
            eps: Array.from(doc.querySelectorAll('main section.grid article'))
              .map(ep=>{return { id: ep.querySelector('a').href.split('/').slice(-1)[0], n: ep.querySelector('a').href.split('/').slice(-1)[0] }})
              .toReversed()
          });
        });
      break;
  }
}

const dontLikeTheSandbox = 'SW,Netu,Stape'.split(',');
const unsandboxed = ['vidtube.site','vidwish.live','vidsrcme.su','myvidplay.com','megaplay.buzz','vidup.to','vidsrc.su','vidnest.fun','vaplayer.ru','vidfast.vc','playmogo.com','darkanimes.com'];
function updateVid(code, provider, extra='') {
  let iframe = document.querySelector('iframe');
  if (extra) iframe[dontLikeTheSandbox.includes(extra)?'removeAttribute':'setAttribute']('sandbox', 'allow-downloads allow-modals allow-orientation-lock allow-presentation allow-scripts allow-same-origin');
  function setUrl(url) {
    iframe[unsandboxed.includes(new URL(url).hostname)?'removeAttribute':'setAttribute']('sandbox', 'allow-downloads allow-modals allow-orientation-lock allow-presentation allow-scripts allow-same-origin');
    iframe.src = url;
  }
  switch(provider) {
    case 1:
    case 2:
      iframe.src = code;
      break;
    case 3:
      getadvancedurl(`https://anikototv.bz/ajax/server?get=${code}`, {
        method: 'GET',
        headers: {
          ...standardHeaders,
          referer: `https://anikototv.bz/watch/${state[si].id}/ep-1`,
          'x-requested-with': 'XMLHttpRequest'
        }
      })
        .then(res=>setUrl(res.result.url));
      break;
    case 4:
      break
    default:
      setUrl(code);
      break;
  }
}

function showVideo(videos, provider) {
  document.getElementById('results').innerHTML = `${videos.map(s=>`<button onclick="updateVid('${s.code}', ${provider}, '${s.title}')">${s.title}${s.ads?' (ADS)':''}</button>`).join('')}
<br>
<div>
  <iframe allowfullscreen referrerpolicy="no-referrer" sandbox="allow-downloads allow-modals allow-orientation-lock allow-presentation allow-scripts allow-same-origin" allow="autoplay; compute-pressure; cross-origin-isolated; encrypted-media; fullscreen; gamepad; local-fonts; midi; picture-in-picture; screen-wake-lock; speaker-selection; storage-access; web-share"></iframe>
</div>
<span style="display:flex">
  <button onclick="si=state.length;state[si]=state[si-1];state[si].e='${Number(state[si].e)-1}';setTop();"${state[si].e<2?' style="display:none"':''}>Prev</button>
  <span style="flex:1"></span>
  <button onclick="download('${videos[0]?.url}', '${state[si].t}', '${state[si].id}')" style="display:none">Download</button>
  <span style="flex:1"></span>
  <button onclick="si=state.length;state[si]=state[si-1];state[si].e='${Number(state[si].e)+1}';setTop();">Next</button>
</span>`;
}
function video() {
  let provider = state[si].provider??defaultProvider;
  switch (provider) {
    case 0:
      geturl(`https://reanime.to/watch/${state[si].id}?ep=1`)
        .then(res=>{
          geturl(`https://reanime.to/api/flix/${res.match(/,anilist_id:([0-9]+)/)[1]}/${state[si].e}?mal=${res.match(/,mal_id:([0-9]+)/)[1]}`)
            .then(res2=>{
              res2 = JSON.parse(res2).servers
                .map(v => {
                  return {
                    title: v.serverName+(v.dataType?` (${v.dataType})`:''),
                    ads: false,
                    code: v.dataLink
                  }
                });
              showVideo(res2, provider);
              updateVid(res2[0].code, provider, res2[0].title);
            });
        });
      break;
    case 1:
    case 2:
      geturl(`https://www3.animeflv.${['one','ar'][provider-1]}/ver/${state[si].id}-${state[si].e}`)
        .then(res=>{
          let videos = JSON.parse(res.match(/var videos = {[^¬].*?};/)[0].split(';')[0].split(' = ')[1]);
          showVideo(videos.SUB, provider);
          updateVid(videos.SUB[0].code, provider, videos.SUB[0].title);
        });
      break;
    case 3:
    case 4:
      getadvancedurl(`https://anikototv.bz/ajax/episode/list/${state[si].eid}`, {
        method: 'GET',
        headers: {
          ...standardHeaders,
          referer: `https://anikototv.bz/watch/${state[si].id}/ep-1`,
          'x-requested-with': 'XMLHttpRequest'
        }
      })
        .then(res=>{
          const parser = new DOMParser();
          let doc = parser.parseFromString(res.result, 'text/html');
          let dat = doc.querySelector('li a[data-num="'+state[si].e+'"]');
          getadvancedurl(`https://anikototv.bz/ajax/server/list?servers=${dat.getAttribute('data-ids')}`, {
            method: 'GET',
            headers: {
              ...standardHeaders,
              referer: `https://anikototv.bz/watch/${state[si].id}/ep-1`,
              'x-requested-with': 'XMLHttpRequest'
            }
          })
            .then(res2=>{
              let serdoc = parser.parseFromString(res2.result, 'text/html');
              let videos = Array.from(serdoc.querySelectorAll('li'))
                .map(v => {
                  return {
                    title: v.innerText,
                    ads: false,
                    code: v.getAttribute('data-link-id')
                  }
                });
              showVideo(videos, provider);
              updateVid(videos[0].code, provider);
            })
        });
      break;
    case 5:
      geturl(`https://api.themoviedb.org/3/${state[si].id.replace('-','/')}?api_key=abbf502ad7ef5458bf0b91e09d5043c0`)
        .then(res=>{
          res = JSON.parse(res);
          geturl(`https://123moviesgot.pages.dev/main.bundle.js`)
            .then(srvs=>{
              srvs = srvs.match(/const srvs = (\[.+?\]);/gi);
              let videos = JSON.parse(srvs[state[si].id.startsWith('movie-')?0:1]
                .split(' = ')[1]
                .replaceAll(/\$\{(tmId|t)\}/gi, res.imdb_id)
                .replaceAll('${tm}', res.id)
                .replaceAll('${sN}', state[si].es)
                .replaceAll('${ep}', state[si].e)
                .replaceAll('{n:', '{"n":')
                .replaceAll(',u:', ',"u":')
                .replaceAll('`', '"')
                .replace('];',']'))
                .map(srv=>({ title: srv.n, ads: false, code: srv.u }));
              showVideo(videos, provider);
              updateVid(videos[0].code, provider);
            });
        });
      break;
    case 6:
      geturl(`https://veranime.ninja/${state[si].eid.startsWith('pelicula/')?state[si].eid:`ver/${state[si].eid}`}/`)
        .then(res=>{
          getadvancedurl(`https://veranime.ninja/wp-admin/admin-ajax.php`, {
            method: 'POST',
            headers: { 'content-type': 'application/x-www-form-urlencoded; charset=UTF-8' },
            body: `action=doo_player_ajax&post=${res.match(/postid-([0-9]+?) /)[1]}&nume=1&type=${state[si].eid.startsWith('pelicula/')?'movie':'tv'}`
          }, true)
            .then(src=>{
              let videos = [{ title: 'Server', ads: true, code: src.embed_url }];
              showVideo(videos, provider);
              updateVid(videos[0].code, provider);
            });
        });
      break;
    case 12:
      geturl(`https://animeav1.com/media/${state[si].id}/${state[si].eid}`)
        .then(res=>{
          const parser = new DOMParser();
          let doc = parser.parseFromString(res, 'text/html');
          let videos = [{ title: 'Server', ads: false, code: doc.querySelector('iframe').src }];
          showVideo(videos, provider);
          updateVid(videos[0].code, provider);
        });
      break;
  }
}

var state = [{ page: 'search', q: '', n: 1, provider: defaultProvider }];
var si = 0;
if (location.hash) {
  state.push(JSON.parse(decodeURIComponent(location.hash.slice(1))));
  state[0].provider = state[1].provider??defaultProvider;
  si += 1;
}

function setTop() {
  if (si>0) history.pushState({}, null, '#'+JSON.stringify(state.slice(-1)[0]));
  let prov = document.getElementById('provider')?.value??(state[si].provider??defaultProvider);
  let top = document.getElementById('top');
  top.innerHTML = (state.length>1?((si<1?'':'<button onclick="si--;setTop()">Back</button>')+(state.length-1===si?'':'<button onclick="si++;setTop()">Next</button>')):'');
  providerInput.querySelector('[selected]')?.removeAttribute?.('selected');
  searchInput.classList[state[si].page==='search'?'remove':'add']('closed');
  if (state[si].page!=='search') {
    searchInput.value = '';
    providerInput.querySelector(`option[value="${state[si].provider}"]`).setAttribute('selected', true);
  }
  switch (state[si].page) {
    case 'search':
      search();
      break;
    case 'ep':
      top.innerHTML += state[si].t;
      episodes();
      break;
    case 'vid':
      top.innerHTML += `${state[si].t} - ${state[si].es&&state[si].es!=='undefined'?`S ${state[si].es} `:''}EP ${state[si].e}`;
      video();
      break;
    default:
      alert(state[si].page);
      throw new Error('unknown '+state[si].page);
  }
}

searchInput.onkeyup = (evt)=>{
  if (evt.key!=='Enter') return;
  state[state.length] = { page: 'search', q: searchInput.value.trim(), n: 1, provider: state[si].provider };
  si = state.length-1;
  setTop();
};
searchInput.onblur = ()=>{
  if (state[si].page==='search') return;
  if (searchInput.value.length<1) searchInput.classList.add('closed');
};
document.querySelector('.search button').onclick = ()=>{
  if (matchMedia('(max-width: 500px)').matches&&searchInput.classList.contains('closed')) {
    searchInput.classList.remove('closed');
    searchInput.focus();
    return;
  }
  searchInput.onkeyup({ key: 'Enter' });
};
document.getElementById('provider-btn').onclick = ()=>{
  providerInput.showPicker();
}
providerInput.value = state[si].provider;
providerInput.onchange = (evt)=>{
  if (state[si].page!=='search') return;
  state[state.length] = state[si];
  si = state.length-1;
  state[si].n = 1;
  state[si].provider = Number(evt.target.value);
  setTop();
};

(async()=>{
  for (let i=0; i<proxyUrls.length; i++) {
    con.innerText = `Connecting... (${proxy+1}/${proxyUrls.length})`
    try {
      let check = await fetch(`${proxyUrls[proxy]}https://api.fsh.plus/time`, { signal: AbortSignal.timeout(2000) });
      check = await check.json();
      break;
    } catch(err) {
      // Ignore, try next
    }
    proxy++;
  }
  con.innerText = proxy===proxyUrls.length?'Extremly limited access':(proxy!==0?'Limited access':'');
  setTop();
})();