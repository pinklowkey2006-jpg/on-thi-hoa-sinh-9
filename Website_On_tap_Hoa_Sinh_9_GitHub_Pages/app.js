"use strict";
(() => {
  const DB = window.KHTN_DATA;
  if (!DB) { document.body.innerHTML = '<p style="padding:2rem">Không tải được dữ liệu câu hỏi. Kiểm tra file data.js.</p>'; return; }

  const LS_KEY = 'khtn9-practice-v3';
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(LS_KEY) || '{}') || {}; } catch (_) { saved = {}; }
  let attempts = saved.attempts && typeof saved.attempts === 'object' ? saved.attempts : {};
  let mastered = new Set(Array.isArray(saved.mastered) ? saved.mastered : []);
  let drafts = saved.drafts && typeof saved.drafts === 'object' ? saved.drafts : {};
  let retries = {};
  let reviewSnapshot = new Set();
  let ui = { subject: 'chemical', mode: 'mc', filter: 'all', page: 0 };
  const el = id => document.getElementById(id);
  const esc = v => String(v ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const stripAccents = v => String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D');
  const standard = v => stripAccents(v).toLowerCase().replace(/[^a-z0-9]+/g,' ').trim().replace(/\s+/g,' ');
  const compact = v => String(v ?? '').replace(/[₀-₉]/g,c=>'₀₁₂₃₄₅₆₇₈₉'.indexOf(c)).replace(/[\s.]/g,'').toUpperCase();
  const getItemSet = (subject, mode) => {
    const cat = DB[subject];
    return mode === 'short' ? cat.exercises : cat[mode];
  };
  const getModes = sub => sub === 'chemical' ? [{key:'mc',name:'Trắc nghiệm ABCD',count:20},{key:'short',name:'10 bài vận dụng gốc',count:10}] : [{key:'mc',name:'Trắc nghiệm ABCD',count:12},{key:'tf',name:'Nhận định Đúng / Sai',count:8},{key:'short',name:'Trả lời ngắn',count:6}];
  const keysOfSet = (subject,mode) => mode === 'short' ? getItemSet(subject,mode).flatMap(e=>e.parts.map(p=>`${e.id}-${p.id}`)) : getItemSet(subject,mode).map(q=>q.id);
  const keysForSubject = subject => getModes(subject).flatMap(m=>keysOfSet(subject,m.key));
  function save() {
    try { localStorage.setItem(LS_KEY,JSON.stringify({attempts,mastered:[...mastered],drafts})); }
    catch (_) { toast('Thiết bị không cho lưu tiến độ; bài vẫn làm được trong phiên này.'); }
  }
  function getStored(id) { return attempts[id] || null; }
  function viewRecord(id) { return ui.filter === 'wrong' ? (retries[id] || null) : getStored(id); }
  function actualCorrect(id) { return getStored(id)?.status === 'correct' || mastered.has(id); }
  function actualWrong(id) { return getStored(id)?.status === 'wrong' && !mastered.has(id); }
  function hasAnswered(id) { return !!getStored(id); }
  function subjectStats(subject) {
    const ids = keysForSubject(subject);
    return { total:ids.length,done:ids.filter(hasAnswered).length,correct:ids.filter(actualCorrect).length,wrong:ids.filter(actualWrong).length };
  }
  function sectionStats() {
    const ids=keysOfSet(ui.subject,ui.mode);
    const actual = ids.filter(hasAnswered).length;
    const right = ids.filter(actualCorrect).length;
    const wrong = ids.filter(actualWrong).length;
    const disputed = ids.filter(id=>getStored(id)?.status==='review').length;
    const scoreDenom=ids.length - (ui.subject==='biology' && ui.mode==='tf' ? 2:0);
    return {total:ids.length,actual,right,wrong,disputed,scoreDenom};
  }
  function changeSubject(sub) {ui.subject=sub;ui.mode='mc';ui.filter='all';ui.page=0;render();}
  function changeMode(mode) {ui.mode=mode;ui.filter='all';ui.page=0;render();}
  function setFilter(filter) {
    ui.filter=filter;ui.page=0;
    if (filter==='wrong') {reviewSnapshot=new Set(keysOfSet(ui.subject,ui.mode).filter(actualWrong));retries={};}
    render();
  }
  function allVisibleItems() {
    const entries = getItemSet(ui.subject,ui.mode);
    if (ui.mode==='short') {
      return entries.map(ex=>{
        const parts=ex.parts.filter(p=>{
          const key=`${ex.id}-${p.id}`;
          return ui.filter==='all'||ui.filter==='wrong'&&reviewSnapshot.has(key)||ui.filter==='unanswered'&&!hasAnswered(key);
        });
        return {...ex,parts};
      }).filter(ex=>ex.parts.length);
    }
    return entries.filter(q=>ui.filter==='all'||ui.filter==='wrong'&&reviewSnapshot.has(q.id)||ui.filter==='unanswered'&&!hasAnswered(q.id));
  }
  function renderSubjects(){
    el('subject-cards').innerHTML=[['chemical','Hóa học','Bài 22–26 · 20 trắc nghiệm + 10 bài gốc','H'],['biology','Sinh học','Bài 37–41 · 3 dạng câu hỏi','S']].map(([key,name,sub,symbol])=>
       `<button type="button" class="subject-card ${key==='biology'?'bio':''} ${ui.subject===key?'active':''}" data-action="subject" data-value="${key}" aria-pressed="${ui.subject===key}"><span class="subject-symbol">${symbol}</span><span class="subject-info"><strong>${name}</strong><small>${sub}</small></span><span class="subject-arrow">↗</span></button>`).join('');
    const s=subjectStats(ui.subject);
    el('stats-row').innerHTML=[['Đã trả lời',s.done,`/ ${s.total} ý`],['Làm đúng',s.correct,'đã hoàn thành đúng'],['Cần ôn lại',s.wrong,'câu đã làm sai']].map(([label,note,desc])=>`<div class="stat"><div><div class="stat-label">${label}</div><div class="stat-num">${desc}</div></div><div class="stat-val">${note}</div></div>`).join('');
  }
  function renderModes(){
    el('mode-list').innerHTML=getModes(ui.subject).map(m=>`<button type="button" data-action="mode" data-value="${m.key}" aria-pressed="${ui.mode===m.key}" class="mode-button ${ui.mode===m.key?'active':''}"><span>${m.name}</span><span class="mode-count">${m.count}</span></button>`).join('');
    const data = ui.subject==='chemical' ? [
      ['Đổi thể tích khí ở đkc','n = V / 24,79'],['Khối lượng và số mol','n = m / M ; m = nM'],['Độ cồn','X° = V(ethanol) / V(dd) × 100'],['Dung dịch % khối lượng','m(chất tan) = m(dd) × C% / 100'],['Nhiệt lượng tỏa ra','Q = n × q']
    ] : [
      ['Số loại giao tử (gene độc lập)','2ᵏ (k cặp dị hợp)'],['Liên kết hydrogen','A–T: 2 ; G–C: 3'],['Quy tắc phiên mã','A→U ; T→A ; G→C ; C→G'],['Codon kết thúc','UAA · UAG · UGA'],['Số codon có thể có','4³ = 64 (61 mã hóa)']
    ];
    el('formula-list').innerHTML=data.map(([label,formula])=>`<div class="formula-line"><span class="label">${label}</span><strong>${formula}</strong></div>`).join('');
    const name=ui.subject==='chemical'?'HÓA HỌC':'SINH HỌC';
    el('exam-eyebrow').textContent=name+' · '+(ui.mode==='short'?'TRẢ LỜI NGẮN':ui.mode==='tf'?'ĐÚNG / SAI':'TRẮC NGHIỆM');
    el('practice-title').textContent=ui.mode==='short'?(ui.subject==='chemical'?'10 bài vận dụng trong đề gốc':'6 nhóm câu trả lời ngắn'):ui.mode==='tf'?'8 nhận định Đúng / Sai':'Trắc nghiệm '+(ui.subject==='chemical'?'Hóa học':'Sinh học');
    el('exam-subtitle').textContent=ui.mode==='short'?'Nhập đáp án từng ý → Kiểm tra → Xem giải thích. Riêng bài Hóa, gợi ý được đặt ngay phía trên đề bài.':ui.mode==='tf'?'Giữ nguyên các phát biểu của đề cương; những câu thiếu chặt chẽ được chú thích riêng.':ui.subject==='chemical'?'20 câu tự biên soạn theo phạm vi đề cương (tài liệu Hóa gốc không có ABCD).':'12 ý trắc nghiệm từ đề cương Sinh học gốc.';
    el('exam-origin').textContent=ui.subject==='chemical'&&ui.mode==='mc'?'CÂU BỔ SUNG':'ĐỀ CƯƠNG GỐC';
  }
  function renderProgress(){
    const s=sectionStats();
    el('progress-label').textContent=`${s.actual}/${s.total} ý đã làm`;
    el('progress-description').textContent=`Đúng: ${s.right} · Cần ôn lại: ${s.wrong}${s.disputed?' · Chờ làm rõ: '+s.disputed:''}`;
    el('score-counter').textContent=`${Math.round(100*s.actual/s.total)}%`;
    el('progress-fill').style.width=(100*s.actual/s.total)+'%';
    el('wrong-count').textContent=s.wrong;
    for(const f of ['all','wrong','unanswered']) {const b=el('filter-'+f); b.classList.toggle('active',ui.filter===f);b.setAttribute('aria-pressed',String(ui.filter===f));}
  }
  function fmtAns(q){ return q.correct.map(n=>q.options.length===2?(n===0?'Đúng':'Sai'):'ABCD'[n]).join(' hoặc '); }
  function status(result){return result==='correct'?'good':result==='wrong'?'bad':'review';}
  function renderFeedback(q,record){
    if(!record)return '';
    const type=status(record.status);
    const icon=type==='good'?'✓':type==='bad'?'✕':'!';
    const head=type==='good'?'Chính xác!':type==='bad'?'Chưa chính xác':'Đề cần làm rõ';
    const fix=type==='bad'?`<p class="correct-answer">Đáp án đúng: ${esc(fmtAns(q))}.</p>`:'';
    const note=q.issue?`<p><strong>Lưu ý:</strong> ${esc(q.issue)}</p>`:'';
    const redoButton=record.status==='wrong'?`<button class="inline-btn" data-action="retry" data-id="${q.id}" type="button">↻ Trả lời lại câu này</button>`:'';
    return `<div class="feedback ${type}" role="status"><div class="feedback-heading">${icon} ${head}</div>${fix}<p>${esc(q.explanation)}</p>${note}${redoButton}</div>`;
  }
  function rnaSVG(){return `<figure class="rna-panel"><svg viewBox="0 0 450 166" role="img" aria-labelledby="rnatitle"><title id="rnatitle">Ba hình minh họa: mRNA dạng mạch đơn, tRNA dạng gấp cuộn và ribosome có rRNA</title><g transform="translate(62 12)"><path d="M0 0 V124" stroke="#3b9a88" stroke-width="5" stroke-linecap="round"/>${Array.from({length:13},(_,i)=>`<line x1="-7" x2="7" y1="${i*9+5}" y2="${i*9+5}" stroke="${i%2?'#d2ae5c':'#6bb7df'}" stroke-width="2.5"/>`).join('')}<text x="0" y="145" text-anchor="middle" font-size="13" fill="#234d55">Hình 1</text></g><g transform="translate(208 12)" fill="none" stroke="#7189b5" stroke-width="4"><path d="M0 11 V70 Q-24 66 -24 46 Q-24 35 -12 34 Q0 34 0 47 Q0 34 12 34 Q24 35 24 46 Q24 66 0 70 V108 Q-19 109 -19 91 Q-19 80 0 80 Q19 80 19 91 Q19 109 0 108"/><circle cx="0" cy="8" r="7" fill="#e1ae44" stroke="none"/><text x="0" y="145" text-anchor="middle" stroke="none" fill="#234d55" font-size="13">Hình 2</text></g><g transform="translate(353 60)"><path d="M-54 18 Q-48 -20 0 -24 Q44 -20 53 14 Q19 47 -27 36 Q-55 39 -54 18" fill="#aec2d4"/><path d="M-55 33 Q-17 13 47 38 Q49 73 -18 75 Q-55 67 -55 33" fill="#7297b2"/><path d="M-43 28 Q1 17 42 43" stroke="#dcebf4" stroke-width="3" fill="none"/><text x="0" y="97" text-anchor="middle" font-size="13" fill="#234d55">Hình 3</text></g></svg><figcaption>Hình minh họa dựng lại theo đề gốc (không có sẵn nhãn tên RNA).</figcaption></figure>`;}
  function renderMC(q){
    const r=viewRecord(q.id);
    const isReview=ui.filter==='wrong';
    const ambiguous=q.correct.length===0;
    const warn=q.issue?'<span class="q-tag warning">Đề cần chú thích</span>':'';
    const source=q.source==='Đề cương gốc'?'Gốc':'Bổ sung';
    return `<article class="question" id="question-${q.id}"><div class="question-top"><span class="question-index">${q.id.startsWith('H-')?'CÂU '+q.id.replace('H-M','') : esc(q.id.replace('S-M','CÂU ').replace('S-T','Ý '))}</span><div class="q-badges"><span class="q-tag source">${source}</span>${warn}</div></div>${q.context?`<div class="context">${esc(q.context)}</div>`:''}<h3>${esc(q.stem)}</h3>${q.image?rnaSVG():''}<div class="options" role="group" aria-label="Phương án trả lời">${q.options.map((opt,i)=>{const correct=r&&q.correct.includes(i);const chosen=r&&r.value===i;const cls=correct?'is-correct':chosen&&!ambiguous?'is-wrong':chosen?'is-review':'';return `<button type="button" class="option ${cls}" data-action="mc-answer" data-id="${q.id}" data-answer="${i}" ${r?'disabled':''} aria-pressed="${Boolean(chosen)}"><span class="letter">${q.options.length===2?(i===0?'Đ':'S'):'ABCD'[i]}</span><span class="option-text">${esc(opt)}</span>${correct?'<span class="option-indicator">✓</span>':chosen?(ambiguous?'<span class="option-indicator">!</span>':'<span class="option-indicator">✕</span>'):''}</button>`;}).join('')}</div>${r?renderFeedback(q,r):'<div class="no-answer-note" style="font-size:11px;color:#829699;margin-top:11px">Chọn một phương án để hiện đúng/sai và giải thích.</div>'}${isReview&&!r?'<p style="font-size:11px;color:#527f79;margin:11px 0 0">Bạn đang luyện lại câu đã sai. Hãy chọn đáp án mới.</p>':''}</article>`;
  }
  function renderShort(ex){
    const isChem=ui.subject==='chemical';
    const caution=ex.issue?`<div class="warn-note"><strong>Lưu ý:</strong> ${esc(ex.issue)}</div>`:'';
    let h=`<article class="question" id="question-${ex.id}"><div class="question-top"><span class="question-index">${esc(ex.title.toUpperCase())}</span><span class="q-tag source">Đề cương gốc</span></div>`;
    // Cực kỳ quan trọng: gợi ý HÓA được hiển thị TRƯỚC đề bài, theo yêu cầu người dùng.
    if(isChem)h+=`<div class="hint-box"><div class="hint-title">✦ Gợi ý trước khi làm bài</div><p>${esc(ex.hint)}</p></div>`;
    h+=`<h3>${esc(ex.prompt)}</h3>${caution}`;
    for(const p of ex.parts){
      const id=`${ex.id}-${p.id}`,record=viewRecord(id),draft=drafts[id]||'',placeholder=p.type==='equation'?'Ví dụ: CH₄ + ... → ...':p.type==='formula'?'Nhập công thức phân tử':p.type==='gametes'?'Ví dụ: 2 loại: AB, aB':p.type==='number'||p.type==='ambiguous_num'?'Nhập kết quả (có thể kèm đơn vị)':'Nhập câu trả lời ngắn';
      const explain=record?`<div class="feedback ${status(record.status)}" role="status"><div class="feedback-heading">${record.status==='correct'?'✓ Chính xác!':record.status==='wrong'?'✕ Chưa chính xác':'! Cần làm rõ'}</div>${record.status==='wrong'?`<p class="correct-answer">Đáp án: ${esc(showExpected(p))}</p>`:''}<p>${esc(p.explanation)}</p>${record.status==='wrong'?`<button class="inline-btn" type="button" data-action="retry" data-id="${id}">↻ Làm lại ý này</button>`:''}</div>`:'';
      h+=`<div class="subpart"><div class="subpart-head"><span class="subpart-number">${esc(p.id.toUpperCase())})</span><span class="subpart-stem">${esc(p.stem)}</span></div><div class="answer-row"><input type="text" class="answer-input" data-draft="${id}" aria-label="Đáp án ${ex.title} ý ${p.id}" placeholder="${esc(placeholder)}" value="${esc(record?.value??draft)}" ${record?'disabled':''} autocomplete="off"><button type="button" class="check-btn" data-action="short-check" data-id="${id}" ${record?'disabled':''}>Kiểm tra</button></div>${explain}</div>`;
    }
    return h+'</article>';
  }
  function showExpected(p){
    if(p.type==='gametes')return '2 loại: '+p.expected.join(', ');
    if(p.type==='equation')return p.expected.replaceAll('->',' → ').replaceAll('+',' + ');
    if(p.type==='ambiguous_num')return 'Chưa đủ dữ kiện; nếu Ca(OH)₂ dư: 40 g';
    return String(p.expected).replaceAll('.',',');
  }
  function getPart(id){
    for(const sub of ['chemical','biology'])for(const ex of DB[sub].exercises)for(const p of ex.parts)if(`${ex.id}-${p.id}`===id)return p;
    return null;
  }
  function getMC(id){
    for(const sub of ['chemical','biology'])for(const type of ['mc','tf'])for(const q of DB[sub][type]||[])if(q.id===id)return q;
    return null;
  }
  function normFormula(raw){ return compact(raw).replace(/^(?:X|CTPT|CONGTHUC|CÔNGTHỨC)[=:]/,'').replace(/[=:]/g,''); }
  function canonEquation(text){
    let s=compact(text).replace(/[→⇒⟶⟹]/g,'->').replace(/=/g,'->').replace(/[\u00B0\^]/g,'').replace(/\((T|T0|T°)\)/g,'');
    let halves=s.split('->');if(halves.length!==2)return null;
    const normSide=x=>x.split('+').filter(Boolean).sort().join('+');
    return normSide(halves[0])+'->'+normSide(halves[1]);
  }
  function lastNumber(text){
    const all=String(text).match(/-?\d+(?:[.,]\d+)?/g);return all?Number(all[all.length-1].replace(',','.')):NaN;
  }
  function gradeShort(p,raw){
    const s=String(raw).trim();if(!s)return null;
    if(p.type==='number')return Math.abs(lastNumber(s)-p.expected)<=p.tolerance?'correct':'wrong';
    if(p.type==='ambiguous_num')return Math.abs(lastNumber(s)-p.expected)<=p.tolerance||(p.variants||[]).some(v=>standard(s).includes(standard(v)))?'correct':'wrong';
    if(p.type==='formula')return normFormula(s)===normFormula(p.expected)?'correct':'wrong';
    if(p.type==='equation')return canonEquation(s)===canonEquation(p.expected)?'correct':'wrong';
    if(p.type==='gametes'){
      const matches=[...s.matchAll(/(?:^|[^A-Za-z])([Aa][Bb])(?=$|[^A-Za-z])/g)].map(m=>m[1]);
      const good=matches.length===2 && new Set(matches).size===2 && p.expected.every(v=>matches.includes(v));
      return good&&/(^|\D)2(\D|$)/.test(s)?'correct':'wrong';
    }
    const variants=[p.expected,...(p.variants||[])];
    return variants.some(v=>standard(s)===standard(v)||standard(s).includes(standard(v))&&standard(v).length>=5)?'correct':'wrong';
  }
  function toast(t){const node=el('toast');node.textContent=t;node.classList.add('show');clearTimeout(toast._timer);toast._timer=setTimeout(()=>node.classList.remove('show'),2800);}
  function chooseMC(id,i){
    if(viewRecord(id))return;
    const q=getMC(id);if(!q)return;
    const status=q.correct.length===0?'review':q.correct.includes(i)?'correct':'wrong';
    const record={value:i,status};
    if(ui.filter==='wrong'){
      retries[id]=record;
      if(status==='correct')mastered.add(id);
    } else {attempts[id]=record;mastered.delete(id);}
    save();refreshKeepScroll();
  }
  function submitShort(id){
    if(viewRecord(id))return;
    const p=getPart(id);if(!p)return;
    const input=document.querySelector(`[data-draft="${CSS.escape(id)}"]`);
    const raw=input?.value??drafts[id]??'';
    const status=gradeShort(p,raw);
    if(!status){toast('Bạn hãy nhập đáp án trước khi kiểm tra.');input?.focus();return;}
    const record={value:raw,status};
    if(ui.filter==='wrong'){retries[id]=record;if(status==='correct')mastered.add(id);}
    else {attempts[id]=record;mastered.delete(id);}
    drafts[id]=raw;save();refreshKeepScroll();
  }
  function retryItem(id){
    if(ui.filter==='wrong'){delete retries[id];mastered.delete(id);}
    else {delete attempts[id];mastered.delete(id);}
    if(getPart(id))delete drafts[id];save();refreshKeepScroll();
    document.querySelector(`[data-draft="${CSS.escape(id)}"]`)?.focus();
  }
  function refreshKeepScroll(){renderSubjects();renderProgress();renderQuestions();}
  function renderQuestions(){
    const entries=allVisibleItems();const size=ui.mode==='short'?1:5;const pages=Math.max(1,Math.ceil(entries.length/size));ui.page=Math.max(0,Math.min(ui.page,pages-1));
    const items=entries.slice(ui.page*size,(ui.page+1)*size);
    el('question-list').innerHTML=items.length?items.map(item=>ui.mode==='short'?renderShort(item):renderMC(item)).join(''):`<div class="empty-state"><div class="empty-icon">${ui.filter==='wrong'?'✓':'○'}</div><h3>${ui.filter==='wrong'?'Không còn câu nào cần luyện lại':'Không có câu hỏi nào trong nhóm này'}</h3><p>${ui.filter==='wrong'?'Các câu sai sẽ xuất hiện tại đây sau khi bạn luyện tập.':'Bạn đã trả lời hết các câu trong nhóm hoặc chưa có dữ liệu phù hợp.'}</p></div>`;
    el('page-count').textContent=`Trang ${ui.page+1}/${pages}`;
    el('prev-page').disabled=ui.page===0;
    el('next-page').disabled=ui.page>=pages-1;
    el('prev-page').hidden=entries.length===0;
    el('next-page').hidden=entries.length===0;
    const b=el('review-banner');b.hidden=ui.filter!=='wrong';
    if(ui.filter==='wrong'){b.className='review-banner';b.innerHTML=`<strong>Luyện lại câu sai</strong> · ${reviewSnapshot.size} câu được lấy từ lượt làm trước. Chọn đáp án mới để củng cố kiến thức. Trả lời đúng sẽ được đánh dấu đã khắc phục.`;}
    const section=sectionStats();const complete=section.actual===section.total;
    el('completion').hidden=!complete||ui.filter!=='all';
    if(complete&&ui.filter==='all'){
      const note=section.disputed?` · ${section.disputed} ý chưa chấm do câu hỏi thiếu chặt chẽ`:'';
      el('completion').className='completion';
      el('completion').innerHTML=`<h3>Đã hoàn thành phần này</h3><div class="completion-score">${section.right} câu đúng</div><p>Đã làm ${section.actual}/${section.total} ý · Sai chưa khắc phục: ${section.wrong}${note}.</p>`;
    }
  }
  function render(){renderSubjects();renderModes();renderProgress();renderQuestions();}
  document.addEventListener('click',ev=>{
    const btn=ev.target.closest('[data-action]');if(!btn)return;
    const a=btn.dataset.action;
    if(a==='subject')return changeSubject(btn.dataset.value);
    if(a==='mode')return changeMode(btn.dataset.value);
    if(a==='mc-answer')return chooseMC(btn.dataset.id,Number(btn.dataset.answer));
    if(a==='short-check')return submitShort(btn.dataset.id);
    if(a==='retry')return retryItem(btn.dataset.id);
  });
  document.addEventListener('input',ev=>{
    if(!ev.target.matches('[data-draft]'))return;
    drafts[ev.target.dataset.draft]=ev.target.value;save();
  });
  document.addEventListener('keydown',ev=>{
    if(ev.key==='Enter'&&ev.target.matches('input[data-draft]')){ev.preventDefault();submitShort(ev.target.dataset.draft);}
  });
  el('filter-all').addEventListener('click',()=>setFilter('all'));
  el('filter-wrong').addEventListener('click',()=>setFilter('wrong'));
  el('filter-unanswered').addEventListener('click',()=>setFilter('unanswered'));
  const goPage=delta=>{const n=allVisibleItems().length;const pageSize=ui.mode==='short'?1:5;ui.page=Math.max(0,Math.min(Math.ceil(n/pageSize)-1,ui.page+delta));renderQuestions();el('practice-title').scrollIntoView({behavior:'smooth',block:'start'});};
  el('prev-page').addEventListener('click',()=>goPage(-1));
  el('next-page').addEventListener('click',()=>goPage(1));
  el('reset-section').addEventListener('click',()=>{
    if(!confirm('Làm lại toàn bộ phần này? Đáp án đã chọn và điểm phần này sẽ bị xóa.'))return;
    const keys=keysOfSet(ui.subject,ui.mode);
    keys.forEach(id=>{delete attempts[id];delete drafts[id];mastered.delete(id);delete retries[id];});reviewSnapshot.clear();ui.filter='all';ui.page=0;save();render();toast('Đã đặt lại phần luyện tập.');
  });
  el('clear-all').addEventListener('click',()=>{
    if(!confirm('Xóa tất cả đáp án và tiến độ Hóa + Sinh đã lưu trên thiết bị này?'))return;
    attempts={};drafts={};mastered.clear();retries={};reviewSnapshot.clear();ui.filter='all';ui.page=0;save();render();toast('Đã xóa dữ liệu luyện tập trên trình duyệt.');
  });
  el('home-link').addEventListener('click',e=>{e.preventDefault();window.scrollTo({top:0,behavior:'smooth'});});
  render();
})();
