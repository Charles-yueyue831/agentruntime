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
  .bar{height:54px;display:grid;grid-template-columns:188px minmax(0,1fr) auto minmax(0,220px) 94px;align-items:center;gap:14px;padding:0 24px}
  .bar button{height:38px;line-height:22px;padding:8px;white-space:nowrap}
  .bar .print{grid-column:3;grid-row:1}
  .bar .toc{grid-column:4;grid-row:1;max-width:none;text-align:right}
  .bar .menu{grid-column:5;grid-row:1;width:100%;margin:0}
  .bar .here{grid-column:2;grid-row:1}
  .grid a{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;scroll-margin-top:68px}
  .grid a[aria-current]::after{content:" · 当前";font-size:12px;opacity:.87}
  #all{overflow-anchor:none;scroll-behavior:auto;scrollbar-gutter:stable}
  .panel{scroll-behavior:auto}
  .grid a:active,.chapters a:active{background:#dceaff}
  .bar .menu[aria-expanded=false]::after{content:" ☰";font-size:12px}
  .bar .menu[aria-expanded=true]::after{content:" ‹";font-size:14px}
  a,button,input{font:inherit;color:inherit;text-decoration:none;border:0;background:none;border-radius:6px;padding:8px 10px}
  button,a{cursor:pointer;transition:background .16s,color .16s}
  a:hover,button:hover,.active{background:#edf4ff;color:#164dae}
  :focus-visible{outline:3px solid #60a5fa;outline-offset:-2px}
  .logo{display:flex;align-items:center;gap:10px;color:#10264a;font-size:17px;font-weight:750;padding-left:0;white-space:nowrap;min-width:188px}
  .here{font-weight:600;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;min-width:0;border-left:1px solid #cfdbec;padding-left:18px}
  .menu{color:#174ca4;font-weight:600;white-space:nowrap;background:#eff6ff}
  .toc{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:28%;color:#345079}
  .panel{position:fixed;background:white;border:1px solid #d7e4f7;box-shadow:0 14px 32px #0e33621c;overflow:auto;overscroll-behavior:contain}
  #all{inset:54px auto 0 0;width:min(326px,90vw);padding:0 14px 16px}
  .dock #all{width:232px;box-shadow:none;border-width:1px 1px 0 0}
  nav:not(.dock):has(#all:not([hidden])):before{content:"";position:fixed;inset:54px 0 0;background:#10264a42;pointer-events:auto}
  #sections{inset:56px 16px auto auto;border-radius:10px;width:min(380px,calc(100vw - 32px));max-height:74dvh}
  .search{position:sticky;top:0;padding:16px 0 10px;background:#fff;z-index:1}
  input{width:100%;border:1px solid #c9d9ec;background:#f7faff}
  .grid a,.chapters a{display:block;margin:2px 0;line-height:1.5}
  .grid [hidden]{display:none}
  .grid div+div{border-top:1px solid #e4ecf7;margin-top:12px;padding-top:6px}
  strong{display:block;color:#526b8d;font-size:13px;padding:10px 10px 5px}
  [aria-current=page]{background:#163c79!important;color:white!important}
  .chapters{padding:12px}
  .active{box-shadow:inset 3px 0 #2469db}
  i{position:absolute;bottom:0;left:0;width:100%;height:2px;background:#2469db;transform:scaleX(0);transform-origin:left}
  @media(max-width:760px){.bar{grid-template-columns:30px minmax(0,1fr) auto 86px 82px;gap:3px;padding:0 8px}.bar button{padding:6px 3px;font-size:13px}.bar .toc{text-align:center}.bar .here{padding-left:6px;font-size:13px}.logo{min-width:0}.logo span{display:none}.here{padding-left:10px}.toc{max-width:26%}a,button{padding:9px 6px}}
  @media(prefers-reduced-motion:no-preference){
    .overlay #all:not([hidden]){animation:appear .14s ease-out}
    #sections:not([hidden]){animation:drop .16s ease-out}
    @keyframes appear{from{opacity:.45}}
    @keyframes drop{from{opacity:.4;transform:translateY(-8px)}}
  }
  @media(prefers-reduced-motion:reduce){*{transition:none!important}}
  </style><nav aria-label="学习资料"><div class="bar"><a class="logo" aria-label="README 首页"><svg width="26" height="28" viewBox="0 0 26 28" fill="none" stroke="#1e40af" stroke-width="2" stroke-linejoin="round"><path d="M13 2 24 8v12l-11 6-11-6V8Z" fill="#eff6ff"/><path d="m2 8 11 6 11-6M13 14v12M8 5l11 6v6"/></svg><span>Agent Runtime</span></a><span class="here"></span><button class="menu" aria-controls="all" aria-expanded="false">全部资料 ⌄</button><button hidden class="toc" aria-controls="sections" aria-expanded="false" aria-label="本页章节">本页章节 ⌄</button></div><div class="panel" id="all" hidden><div class="search"><input type="search" placeholder="查找页面" aria-label="查找页面"></div><div class="grid"></div><p role="status" hidden>没有匹配的页面</p></div><div class="panel" id="sections" hidden><div class="chapters"></div></div><i></i></nav>`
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
      if(item===current)a.setAttribute('aria-current','page')
      col.append(a)
    }
    get('.grid').append(col)
  }
  const all=get('#all'),menu=get('.menu'),search=get('input')
  const wide=matchMedia('(min-width:1280px)')
  // Preserve a clicked row's position across full document navigations.
  const key='runtime.nav.v1:'+base.pathname
  let expanded=true, restored=null
  try{
    expanded=sessionStorage.getItem(key+'.dock')!=='closed'
    const navType=performance.getEntriesByType('navigation')[0]?.type
    const savedKey=['back_forward','reload'].includes(navType)?key+'.page:'+location.pathname:key+'.link'
    const last=JSON.parse(sessionStorage.getItem(savedKey))
    sessionStorage.removeItem(key+'.link')
    if(last?.path===location.pathname&&last.wide===wide.matches)restored=last
  }catch{}
  let offset=restored?.top??null
  function remember(a,storageKey=key+'.link'){
    const target=new URL(a.href)
    if(target.origin!==location.origin||!target.pathname.startsWith(base.pathname))return
    try{
      sessionStorage.setItem(storageKey,JSON.stringify({
        path:target.pathname,top:all.hidden?offset:all.scrollTop,wide:wide.matches,query:search.value
      }))
    }catch{}
  }
  let opened,docked=false

  function filter(){
    const term=search.value.toLowerCase().trim()
    for(const group of get('.grid').children){
      for(const a of group.querySelectorAll('a')){
        const text=group.firstChild.textContent+a.textContent+decodeURI(a.pathname)
        a.hidden=!text.toLowerCase().includes(term)
      }
      group.hidden=!group.querySelector('a:not([hidden])')
    }
    get('[role=status]').hidden=!!get('.grid div:not([hidden])')
    offset=0
    all.scrollTop=0
  }
  if(restored?.query){
    search.value=restored.query
    filter()
    offset=restored.top
  }
  search.oninput=filter
  search.onkeydown=e=>{
    if(e.key==='Enter'&&!e.isComposing)get('.grid a:not([hidden])')?.click()
  }
  function reveal(panel){
    const selected=panel.querySelector('.active,a[aria-current]')
    if(panel===all&&offset!==null){
      panel.scrollTop=offset
      return
    }
    if(!selected)return
    const top=selected.offsetTop
    const inset=panel===all?get('.search').offsetHeight:0
    if(top<panel.scrollTop+inset)panel.scrollTop=top-inset
    else if(top+selected.offsetHeight>panel.scrollTop+panel.clientHeight)
      panel.scrollTop=top+selected.offsetHeight-panel.clientHeight+8
  }
  function close(){
    if(!opened)return
    if(opened===menu)offset=all.scrollTop
    get('#'+opened.getAttribute('aria-controls')).hidden=true
    opened.setAttribute('aria-expanded','false')
    opened=null
    get('nav').classList.remove('overlay')
  }
  function dock(show){
    close()
    if(docked)offset=all.scrollTop
    docked=show
    document.body.classList.toggle('review-rail',show)
    get('nav').classList.toggle('dock',show)
    menu.textContent=show?'收起目录':'全部资料'
    menu.setAttribute('aria-expanded',String(show))
    all.hidden=!show
    if(show)reveal(all)
  }
  wide.onchange=()=>dock(wide.matches&&expanded)
  dock(wide.matches&&expanded)
  root.querySelectorAll('button').forEach(btn=>btn.onclick=()=>{
    if(btn===menu&&wide.matches){
      expanded=!docked
      try{sessionStorage.setItem(key+'.dock',expanded?'open':'closed')}catch{}
      dock(expanded)
      return
    }
    const toggle=opened!==btn
    close()
    if(!toggle)return
    opened=btn
    btn.setAttribute('aria-expanded','true')
    const panel=get('#'+btn.getAttribute('aria-controls'))
    panel.hidden=false
    if(panel===all)get('nav').classList.add('overlay')
    reveal(panel)
    if(btn.matches(':focus-visible'))(panel===all?search:panel.querySelector('.active,a'))?.focus({preventScroll:true})
  })
  root.addEventListener('click',e=>{
    const link=e.target.closest('a')
    if(link&&all.contains(link)&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){
      if(link.getAttribute('aria-current')==='page'&&(!link.search||link.search===location.search)){
        e.preventDefault()
        if(!docked){close();menu.focus({preventScroll:true})}
        return
      }
      remember(link)
    }
    if(link||e.target===get('nav'))close()
  })
  addEventListener('pagehide',()=>remember(location,key+'.page:'+location.pathname))
  addEventListener('pageshow',e=>{
    if(e.persisted){
      try{expanded=sessionStorage.getItem(key+'.dock')!=='closed'}catch{}
      if(docked!==(wide.matches&&expanded))dock(wide.matches&&expanded)
    }
  })
  for(const type of ['pointerdown','focusin'])document.addEventListener(type,e=>{
    if(e.target!==host)close()
  })
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&opened){e.stopImmediatePropagation();opened.focus();close()}
  },true)
  document.addEventListener('DOMContentLoaded',()=>{
    if(!rel) setupIndex()
    setupZoom()
    const pulse=new MutationObserver(records=>{
      if(matchMedia('(prefers-reduced-motion:reduce)').matches)return
      for(const {target} of records){
        target.classList.remove('rv-flash')
        requestAnimationFrame(()=>requestAnimationFrame(()=>target.classList.add('rv-flash')))
      }
    })
    document.querySelectorAll('.rv-response').forEach(el=>pulse.observe(el,{childList:true}))

    if(rel==='dns.html'){
      const printBtn=document.createElement('button')
      printBtn.className='print'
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
      drawer.setAttribute('role','dialog')
      drawer.setAttribute('aria-modal','true')
      drawer.setAttribute('aria-label','查看判断依据')
      drawer.addEventListener('keydown',e=>{
        if(e.key==='Tab'){e.preventDefault();drawer.querySelector('button').focus()}
      })
      drawer.inert=true
      new MutationObserver(()=>{
        const open=drawer.classList.contains('open')
        drawer.inert=!open
        document.body.classList.toggle('review-modal',open)
        if(open){
          origin=document.activeElement
          drawer.scrollTop=0
          drawer.querySelector('button').focus({preventScroll:true})
        }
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
    if(!rel){
      const shortcuts=document.createElement('div')
      shortcuts.className='review-shortcuts'
      for(const [label,key] of [['查询资料','内容结构'],['沙箱实践','沙箱实践指南'],['操作录像','GPU 沙箱用户体验'],['K8s 实验','K8s 交互学习原型']]){
        const h=heads.find(h=>h.textContent.includes(key))
        if(!h)continue
        const jump=document.createElement('a')
        jump.textContent=label
        jump.href='#'+encodeURIComponent(h.id)
        shortcuts.append(jump)
      }
      document.querySelector('.paper h1')?.after(shortcuts)
    }
    let previous=-2,waiting=false
    function update(){
      waiting=false
      const distance=document.documentElement.scrollHeight-innerHeight
      line.style.transform='scaleX('+(distance>0?Math.max(0,Math.min(1,scrollY/distance)):0)+')'
      const index=heads.findLastIndex(h=>h.offsetWidth&&(h.getBoundingClientRect().top<150||scrollY>=distance-2))
      if(index===previous)return
      links[previous]?.removeAttribute('aria-current')
      links[previous]?.classList.remove('active')
      links[index]?.setAttribute('aria-current','location')
      links[index]?.classList.add('active')
      previous=index
      const label=links[index]?.textContent||'本页章节'
      toc.title=label
      toc.textContent=(innerWidth<=760?'本页章节':label)+' ⌄'
    }
    function schedule(){if(!waiting){waiting=true;requestAnimationFrame(update)}}
    addEventListener('resize',()=>{previous=-2;schedule()})
    addEventListener('scroll',schedule,{passive:true})
    new ResizeObserver(schedule).observe(document.body)
    update()
  })
  function setupZoom(){
    const visuals=document.querySelectorAll('.journal .block svg[viewBox],.reader .paper img,.reader .paper td a[href$=".png"]')
    if(!visuals.length)return
    const dialog=document.createElement('dialog')
    dialog.className='rv-zoom'
    dialog.setAttribute('aria-labelledby','zoom-title')
    dialog.innerHTML='<div class="rv-tools"><strong id="zoom-title"></strong><button aria-label="缩小">−</button><button aria-label="适应窗口">适应窗口</button><button aria-label="放大">＋</button><button>关闭</button></div><div class="viewport" tabindex="0"></div>'
    document.body.append(dialog)
    const box=dialog.querySelector('.viewport')
    const [minus,reset,plus,exit]=dialog.querySelectorAll('button')
    let trigger,size
    function scale(pixels){
      const min=box.clientWidth-28
      size=Math.max(min,Math.min(3*Math.max(min,600),pixels))
      box.firstChild.style.width=size+'px'
      minus.disabled=size<=min
      plus.disabled=size>=3*Math.max(min,600)
    }
    minus.onclick=()=>scale(size/1.3)
    reset.onclick=()=>scale(0)
    plus.onclick=()=>scale(size*1.3)
    exit.onclick=()=>dialog.close()
    dialog.onclose=()=>{box.replaceChildren();trigger.focus({preventScroll:true})}
    dialog.onclick=e=>{
      const r=dialog.getBoundingClientRect()
      if(e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close()
    }
    for(const visual of visuals){
      const file=visual.matches('a')
      const name=visual.closest('tr')?.cells[1]?.textContent||visual.getAttribute('alt')||visual.parentElement.querySelector('h2,h3')?.textContent||'查看图表'
      const button=document.createElement('button')
      button.className='zoom-chart'
      button.textContent=file?'预览':visual.matches('img')?'放大图片':'放大图表'
      button.setAttribute('aria-label',button.textContent+' · '+name)
      if(visual.matches('svg')){
        visual.setAttribute('aria-label',name)
        visual.setAttribute('role','img')
      }
      const anchor=visual.closest('a')||visual
      anchor.after(button)
      button.onclick=()=>{
        trigger=button
        dialog.querySelector('strong').textContent=name
        const preview=file?new Image():visual.cloneNode(true)
        if(file){
          preview.alt=name
          preview.onerror=()=>{if(box.contains(preview))box.textContent='图片加载失败，请关闭预览后使用原图链接。'}
          preview.src=visual.href
        }
        box.replaceChildren(preview)
        dialog.showModal()
        scale(0)
        box.scrollTo(0,0)
      }
    }
  }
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
