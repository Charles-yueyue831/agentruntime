(() => {
  const script = document.currentScript
  const base = new URL('.',script.src)
  const rel = decodeURI(location.pathname.slice(base.pathname.length)).replace(/index\.html$/,'').replace('体验录像.html','')
  if (window !== top && rel.endsWith('preheat.html')) return
  const groups = {
    '沙箱实践':[
      ['README 首页',''],['DNS 日志与网络访问','dns.html'],['envd 使用指南','Agent 沙箱/计算与执行/envd 使用指南.html'],
      ['挂载路径覆盖','Agent 沙箱/存储/挂载路径覆盖.html'],['E2B 模板脚本','Agent 沙箱/模板快照/E2B/e2b_template.py'],
      ['OSWorld 产品化','Agent 沙箱/治理专项/OSWorld/OSWorld产品化问题梳理.html']],
    '原型与录像':[
      ['GPU 沙箱体验','prototype/gpu/'],['GPU 体验报告','prototype/gpu/体验报告.html'],
      ['镜像预热演示','prototype/preheat/'],['镜像预热原型','prototype/snapshot/src/cases/template-snapshot/image-center/preheat.html'],
      ['模板快照原型','prototype/snapshot/?tab=template'],['模板快照录像','prototype/snapshot/demo.mp4'],['K8s 交互学习','prototype/k8s/']],
    '产品方法':[['产品概念词典','产品经理/产品经理黑话.html'],['用户旅程图','产品经理/用户旅程图.html'],['问题性质判断','产品能力/问题性质.html'],['仓库说明','AGENTS.html']],
    'AI 前沿周刊':[['全部周刊','ai-news/'],...['1114-1120','1109-1113','1102-1106','1026-1030','1019-1023','1012-1016'].map(date=>[date.replace(/(\d\d)(\d\d)/g,(_,m,d)=>m+' 月 '+Number(d)+' 日').replace('-',' – '),'ai-news/'+date+'/dashboard.html'])]
  }
  const entries=Object.values(groups).flat()
  const current=entries.find(([,url])=>url.split('?')[0]===rel)
  const host=document.createElement('div')
  host.id='runtime-bar'
  script.before(host)
  const root=host.attachShadow({mode:'open'})
  root.innerHTML=`<style>
  *{box-sizing:border-box}nav{font:14px/1.55 system-ui,"PingFang SC","Microsoft YaHei",sans-serif;color:#334155;text-align:left;letter-spacing:normal}
  .bar{height:52px;max-width:1180px;margin:auto;display:flex;align-items:center;gap:16px;padding:0 20px}
  a,button{font:inherit;color:inherit;text-decoration:none;border:0;background:none;cursor:pointer;border-radius:7px;padding:8px 10px;transition:background .16s,color .16s}
  a:hover,button:hover,button[aria-expanded=true],.active{background:#eff6ff;color:#1e40af}
  :focus-visible{outline:3px solid #60a5fa}
  .logo{display:flex;align-items:center;gap:9px;color:#0f172a;font-size:16px;font-weight:750;padding-left:0;white-space:nowrap}
  .here{font-weight:600;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;min-width:0;border-left:1px solid #cbd5e1;padding-left:16px}
  .menu{margin-left:auto;color:#1e40af;font-weight:650;white-space:nowrap}
  .toc{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:32%}
  .panel{position:absolute;inset:52px 0 auto;background:white;border-block:1px solid #e2e8f0;box-shadow:0 15px 28px #0f172a12;max-height:calc(90dvh - 52px);overflow:auto;overscroll-behavior:contain}
  .panel:not([hidden]){animation:open .18s ease-out}
  @keyframes open{from{opacity:0;transform:translateY(-6px)}}
  .grid{display:grid;grid-template-columns:repeat(4,1fr);max-width:1180px;margin:auto;padding:18px 10px 24px;gap:14px}
  .grid a,.chapters a{display:block}
  strong{display:block;color:#64748b;font-size:13px;padding:7px 10px;margin-bottom:6px;border-bottom:1px solid #e2e8f0}
  [aria-current=page]{background:#172554!important;color:white!important}
  .chapters{max-width:800px;margin:auto;padding:12px}
  i{position:absolute;bottom:0;left:0;width:100%;height:2px;background:#1e40af;transform:scaleX(0);transform-origin:left}
  @media(max-width:760px){.grid{grid-template-columns:1fr 1fr;gap:8px}.bar{gap:4px;padding:0 10px}.logo span{display:none}.here{padding-left:10px}.toc{max-width:26%}a,button{padding:9px 6px}}
  @media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
  </style><nav aria-label="学习资料"><div class="bar"><a class="logo" aria-label="README 首页"><svg width="26" height="28" viewBox="0 0 26 28" fill="none" stroke="#1e40af" stroke-width="2" stroke-linejoin="round"><path d="M13 2 24 8v12l-11 6-11-6V8Z" fill="#eff6ff"/><path d="m2 8 11 6 11-6M13 14v12M8 5l11 6v6"/></svg><span>Agent Runtime</span></a><span class="here"></span><button class="menu" aria-controls="all" aria-expanded="false">全部资料 ⌄</button><button hidden class="toc" aria-controls="sections" aria-expanded="false" aria-label="本页章节">本页章节 ⌄</button></div><div class="panel" id="all" hidden><div class="grid"></div></div><div class="panel" id="sections" hidden><div class="chapters"></div></div><i></i></nav>`
  const get=s=>root.querySelector(s)
  if(!document.querySelector('link[rel~="icon"]')){
    const icon=document.createElement('link')
    icon.rel='icon'
    const svg=new XMLSerializer().serializeToString(get('.logo svg'))
    icon.href='data:image/svg+xml,'+encodeURIComponent(svg)
    document.head.append(icon)
  }
  get('.logo').href=base
  get('.here').textContent=current?.[0]||document.title.split(' · ')[0]
  for(const [name,links] of Object.entries(groups)){
    const col=document.createElement('div')
    col.append(document.createElement('strong'))
    col.firstChild.textContent=name
    for(const item of links){
      const a=document.createElement('a')
      a.href=new URL(item[1],base)
      a.textContent=item[0]
      if(item===current){a.setAttribute('aria-current','page');a.textContent+=' · 当前'}
      col.append(a)
    }
    get('.grid').append(col)
  }
  let opened
  function close(){
    if(!opened)return
    get('#'+opened.getAttribute('aria-controls')).hidden=true
    opened.setAttribute('aria-expanded','false')
    opened=null
  }
  root.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{
    const toggle=opened!==btn
    close()
    if(toggle){
      opened=btn
      btn.setAttribute('aria-expanded','true')
      const panel=get('#'+btn.getAttribute('aria-controls'))
      panel.hidden=false
      const selected=panel.querySelector('.active,a[aria-current]')
      if(btn.matches(':focus-visible'))(selected||panel.querySelector('a'))?.focus({preventScroll:true})
      panel.scrollTop=selected?Math.max(0,selected.offsetTop-panel.clientHeight/2):0
    }
  })
  root.addEventListener('click',e=>{if(e.target.closest('a'))close()})
  for(const type of ['pointerdown','focusin'])document.addEventListener(type,e=>{if(e.target!==host)close()})
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&opened){opened.focus();close()}})
  document.addEventListener('DOMContentLoaded',()=>{
    if(!rel) setupIndex()
    if(rel==='prototype/gpu/')get('.here').textContent='GPU 沙箱录像'
    if(rel==='dns.html'){
      const printBtn=document.createElement('button')
      printBtn.textContent='打印'
      printBtn.onclick=()=>window.print()
      get('.bar').append(printBtn)
    }
    const video=document.querySelector('.movie video')
    if(video){
      const steps=[...document.querySelectorAll('.movie button[onclick]')]
      const times=steps.map(step=>Number(step.getAttribute('onclick').match(/currentTime=(\d+)/)?.[1]))
      video.addEventListener('timeupdate',()=>{
        const active=times.findLastIndex(time=>time<=video.currentTime)
        steps.forEach((step,i)=>i===active?step.setAttribute('aria-current','step'):step.removeAttribute('aria-current'))
      })
    }
    const drawer=document.querySelector('body.notes .drawer')
    if(drawer){
      const interactive='.stage,.step:not(.no-p),.posture,.gate,.exit,.sc'
      const enhance=()=>document.querySelectorAll(interactive).forEach(el=>{
        if(el.matches('button,a,[tabindex]'))return
        el.tabIndex=0
        el.setAttribute('role','button')
        el.onkeydown=e=>{
          if(e.key==='Enter'||e.key===' '){
            e.preventDefault()
            const idx=[...document.querySelectorAll(interactive)].indexOf(el)
            el.click()
            if(!drawer.classList.contains('open'))document.querySelectorAll(interactive)[idx]?.focus({preventScroll:true})
          }
        }
      })
      enhance()
      const watcher=new MutationObserver(enhance)
      document.querySelectorAll('#stepRow,#stageRow,#postureRow').forEach(row=>watcher.observe(row,{childList:true}))
      let origin
      drawer.inert=true
      new MutationObserver(()=>{
        const open=drawer.classList.contains('open')
        drawer.inert=!open
        if(open){origin=document.activeElement;drawer.querySelector('button').focus({preventScroll:true})}
        else origin?.focus({preventScroll:true})
      }).observe(drawer,{attributes:true,attributeFilter:['class']})
    }
    const toc=get('.toc')
    const heads=rel.startsWith('prototype/snapshot/')||rel==='prototype/k8s/'?[]:
      [...document.querySelectorAll('h2,.sec-title')].filter(h=>h.offsetWidth&&!h.closest('dialog,.backdrop,.drawer')&&!h.parentElement.closest('.sec-title'))
    const links=heads.map((h,i)=>{
      if(!h.id)h.id='reading-part-'+i
      const a=document.createElement('a')
      a.href='#'+encodeURIComponent(h.id)
      a.addEventListener('click',()=>{h.tabIndex=-1;h.focus({preventScroll:true})})
      a.textContent=h.innerText.trim().replace(/\s+/g,' ')
      get('.chapters').append(a)
      return a
    })
    toc.hidden=links.length<2
    const line=get('i')
    let previous=-2,waiting=false
    function update(){
      waiting=false
      const distance=document.documentElement.scrollHeight-innerHeight
      line.style.transform='scaleX('+(distance>0?Math.max(0,Math.min(1,scrollY/distance)):0)+')'
      const index=heads.findLastIndex(h=>h.offsetWidth&&(h.getBoundingClientRect().top<150||scrollY>=distance-2))
      if(index===previous)return
      links[previous]?.classList.remove('active')
      links[index]?.classList.add('active')
      previous=index
      toc.textContent=(links[index]?.textContent||'本页章节')+' ⌄'
    }
    function schedule(){if(!waiting){waiting=true;requestAnimationFrame(update)}}
    addEventListener('scroll',schedule,{passive:true})
    new ResizeObserver(schedule).observe(document.body)
    update()
  })
  function setupIndex(){
    const table=document.querySelector('.paper table')
    if(!table)return
    const labels=['README 首页','DNS 日志与网络访问','E2B 模板脚本','OSWorld 产品化','AI 前沿周刊','K8s Atlas','envd 使用指南','挂载路径覆盖','产品概念词典','用户旅程图','问题性质判断','GPU 沙箱体验','镜像预热演示','模板快照']
    const paths=["README.md", "dns.html", "Agent 沙箱/模板快照/E2B/e2b_template.py", "Agent 沙箱/治理专项/OSWorld/OSWorld产品化问题梳理.md", "ai-news/", "prototype/k8s/index.html", "Agent 沙箱/计算与执行/envd 使用指南.html", "Agent 沙箱/存储/挂载路径覆盖.html", "产品经理/产品经理黑话.html", "产品经理/用户旅程图.html", "产品能力/问题性质.html", "prototype/gpu/", "prototype/preheat/", "prototype/snapshot/"]
    const labelsByPath=new Map(paths.map((path,i)=>[path,labels[i]]))
    const rows=[...table.tBodies[0].rows]
    table.className='library'
    table.rows[0].cells[0].textContent='资料与路径'
    rows.forEach(row=>{
      const cell=row.cells[0],path=cell.textContent.trim()
      const title=document.createElement('a')
      title.className='resource'
      title.href=row.cells[2].querySelector('a')?.href||base
      title.textContent=labelsByPath.get(path)||path
      cell.prepend(title)
    })
    const tools=document.createElement('div')
    tools.className='lookup'
    tools.innerHTML='<input type="search" aria-label="搜索资料" placeholder="搜索资料、说明或文件路径"><span role="status"></span>'
    table.before(tools)
    const input=tools.firstChild
    input.oninput=()=>{
      const term=input.value.trim().toLowerCase()
      let n=0
      for(const row of rows){
        row.hidden=!row.textContent.toLowerCase().includes(term)
        if(!row.hidden)n++
      }
      tools.lastChild.textContent=n?n+' 项资料':'未找到，试试其他关键词'
    }
    input.oninput()
  }
})()
