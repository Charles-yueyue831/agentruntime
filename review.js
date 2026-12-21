(() => {
  const guide = document.currentScript.dataset.guide
  document.body.classList.add('special',guide)
  const one = selector => document.querySelector(selector)
  const all = selector => [...document.querySelectorAll(selector)]
  function element(tag, text, cls) {
    const node=document.createElement(tag)
    if(text)node.textContent=text
    if(cls)node.className=cls
    return node
  }
  const drawer=element('dialog',null,'review-detail')
  drawer.setAttribute('aria-labelledby','review-title')
  drawer.innerHTML='<div class="detail-head"><strong id="review-title"></strong><button type="button" autofocus>关闭 ×</button></div><div class="detail-content"></div>'
  document.body.append(drawer)
  one('.detail-head button').onclick=()=>drawer.close()
  drawer.onclick=e=>{if(e.target===drawer&&e.clientX<drawer.getBoundingClientRect().left)drawer.close()}
  let origin
  drawer.onclose=()=>origin?.focus({preventScroll:true})
  function details(button,title,items){
    origin=button
    one('#review-title').textContent=title
    const content=one('.detail-content')
    content.replaceChildren()
    items.forEach(([label,text])=>{
      const block=element('div')
      block.append(element('b',label),element('p',text))
      content.append(block)
    })
    drawer.showModal()
    drawer.scrollTop=0
  }
  function choose(container,labels,render){
    const buttons=labels.map(label=>element('button',label))
    function select(index){
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',i===index))
      render(index)
    }
    buttons.forEach((b,i)=>b.onclick=()=>select(i))
    container.append(...buttons)
    select(0)
  }
  function flash(node){
    if(!matchMedia('(prefers-reduced-motion:reduce)').matches)
      node.animate([{opacity:.55,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:180})
  }
  function progress(entries,anchor){
    const key='runtime.review.'+guide+'.1'
    const checked=new Set()
    let local=true
    try{
      const saved=JSON.parse(localStorage.getItem(key)||'[]')
      entries.forEach(([id])=>{if(saved.includes(id))checked.add(id)})
    }catch{local=false}
    const box=element('div',null,'progress-box')
    const status=element('span')
    status.setAttribute('role','status')
    const meter=element('progress')
    meter.max=entries.length
    meter.setAttribute('aria-label','个人核对进度')
    const note=element('small')
    const toggle=element('button','只看未核对')
    let pending=false
    function paint(){
      meter.value=checked.size
      status.textContent='已核对 '+checked.size+' / '+entries.length
      note.textContent=(local?'仅保存在当前浏览器':'无法保存，仅本页有效')+'。勾选表示已核对，不代表测试通过。'
      toggle.textContent=pending?'显示全部':'只看未核对'
      toggle.setAttribute('aria-pressed',pending)
      entries.forEach(([id,row])=>{
        row.hidden=pending&&checked.has(id)
        row.classList.toggle('reviewed',checked.has(id))
      })
    }
    entries.forEach(([id,row,cell,title])=>{
      const input=element('input')
      input.type='checkbox'
      input.checked=checked.has(id)
      input.setAttribute('aria-label','已核对 '+title)
      input.onchange=()=>{
        if(input.checked)checked.add(id);else checked.delete(id)
        try{localStorage.setItem(key,JSON.stringify([...checked]))}catch{local=false}
        paint()
        if(row.hidden)toggle.focus({preventScroll:true})
      }
      cell.prepend(input)
    })
    toggle.onclick=()=>{pending=!pending;paint()}
    box.append(status,meter,toggle,note)
    anchor.before(box)
    paint()
  }
  if(guide==='envd'){
    const checks=all('#debug .check')
    const items=checks.map(row=>[row.querySelector('b').textContent,row.querySelector('small').textContent])
    const options=[
      ['沙箱启动失败','先确认镜像能启动 envd，再检查业务前台进程是否过早退出。',[0,1,10,11]],
      ['业务正常，SDK 不通','业务端口可用，仍需单独检查 envd 进程、49983 监听和 /health 探针。',[2,3,4,5]],
      ['命令执行失败','管理通道可用时，核对用户、工作目录与 PATH。腾讯修改版 v0.5.14 还要检查镜像依赖。',[6,7,8,9]]
    ]
    const panel=one('#diagnosis')
    choose(one('#symptoms'),options.map(item=>item[0]),i=>{
      const [label,message,ids]=options[i]
      const route=element('ol',null,'route')
      ids.forEach(id=>{
        const li=element('li')
        li.append(element('b',items[id][0]),element('span',items[id][1]))
        route.append(li)
      })
      panel.replaceChildren(element('p',message),route)
      checks.forEach((row,j)=>row.classList.toggle('priority',ids.includes(j)))
      one('[data-details]').onclick=e=>details(e.currentTarget,label,ids.map(j=>items[j]))
      flash(panel)
    })
    progress(checks.map((row,i)=>[items[i][0],row,row,items[i][0]]),one('#debug .checklist'))
  }
  if(guide==='mount'){
    const cells=all('.boundary > div').slice(3)
    const rows=[]
    for(let i=0;i<cells.length;i+=3)rows.push(cells.slice(i,i+3))
    const map=[[0,3,4,5],[1,2],[3]]
    const fields=one('[data-details]')
    function sync(i){
      rows.forEach((row,n)=>row.forEach(cell=>cell.classList.toggle('priority',map[i].includes(n))))
      fields.onclick=()=>details(fields,'当前请求涉及的规则',map[i].map(n=>[rows[n][0].textContent,rows[n][1].textContent+'。'+rows[n][2].textContent]))
      flash(one('#mountFlow .card:last-child'))
    }
    all('#mountChoice button').forEach((button,i)=>button.addEventListener('click',()=>sync(i)))
    sync(0)
    const answers=all('#answers button')
    answers.forEach((button,i)=>button.onclick=()=>{
      answers.forEach(b=>b.setAttribute('aria-pressed',b===button))
      one('#feedback').textContent=i?'判断正确。':'请再核对存储来源和只读限制。'
      one('#ans').style.display='block'
    })
  }
  if(guide==='osworld'){
    const paper=one('.paper')
    const headings=all('.paper h2')
    const [risks,targets]=all('.paper table')
    const topics=[...risks.tBodies[0].rows].map(row=>[...row.cells].map(td=>td.textContent))
    const goals=[...targets.tBodies[0].rows]
    const hero=element('header',null,'hero')
    const h1=one('.paper h1')
    const intro=all('.paper>p').slice(0,2)
    paper.prepend(hero)
    const links=element('div',null,'jump')
    headings.forEach((h,i)=>{
      const a=element('a',['九类问题','建设顺序','核对建议目标'][i])
      a.href='#'+encodeURIComponent(h.id)
      links.append(a)
    })
    hero.append(element('span','OSWorld　 /　 桌面任务评审','topic'),h1,intro[1],intro[0],links)
    intro[0].className='scope'
    const box=element('section',null,'workbench')
    box.innerHTML='<div class="rubric">桌面任务如何验收？</div><div class="choice" aria-label="选择任务场景"></div><div id="scenario" aria-live="polite"></div><div class="actionrow"><button>查看验证方法</button></div>'
    hero.after(box)
    const scenarios=[
      ['首次运行','实例已创建，桌面是否真的可操作？',['选择版本和镜像','检查桌面与浏览器','登录并编辑文件'],[0,1,5,6],[0,1]],
      ['暂停后继续','恢复后能否接着编辑，取决于浏览器会话和文件状态是否保留。',['保存会话状态','暂停并恢复','核对页面与文件'],[2,7],[3]],
      ['任务异常退出','业务进程或 GUI 会话退出后，检查控制台是否反映真实状态。',['发现异常','核对进程与状态','判断重试或重建'],[3,8],[4,5]],
      ['批量回归','分开统计冷启动、快照恢复和预创建池命中，不能只看平均等待时间。',['按启动路径分组','记录桌面可操作耗时','对照基准任务完成率'],[4,8],[2,5]]
    ]
    const scenario=one('#scenario')
    choose(box.querySelector('.choice'),scenarios.map(s=>s[0]),i=>{
      const [title,question,steps,refs,indices]=scenarios[i]
      const route=element('ol',null,'route')
      steps.forEach(s=>route.append(element('li',s)))
      const goal=element('div',null,'target')
      goal.append(element('b','建议目标 · 待验证'))
      indices.forEach(n=>goal.append(element('p',goals[n].cells[1].textContent)))
      scenario.replaceChildren(element('p',question),route,goal)
      topics.forEach((_,j)=>risks.tBodies[0].rows[j].classList.toggle('priority',refs.includes(j)))
      box.querySelector('.actionrow button').onclick=e=>details(e.currentTarget,title+' · 建议验证方法',refs.map(n=>[topics[n][0],topics[n][1]+' '+topics[n][2]]))
      flash(scenario)
    })
    targets.before(element('p','待确认：冷启动目标、统计周期与样本量、失去响应的计时起点，以及任务完成率显著回退的判定阈值。','scope'))
    progress(goals.map(row=>[row.cells[0].textContent,row,row.cells[0],row.cells[0].textContent]),targets)
  }
})()
