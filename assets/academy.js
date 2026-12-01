/* AquaTrack Hydration Academy: independent learning/reward layer. */
(() => {
  const KEY = 'aquatrack_academy_v1';
  const $ = id => document.getElementById(id);
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  let state = { xp:0, completedLessons:[], completedScenarios:[], quizBest:0, quizDate:'', quizScore:0, avatar:'🧑‍🎓', avatarColor:'mint', ...read() };
  const save = () => localStorage.setItem(KEY, JSON.stringify(state));
  const today = () => new Date().toLocaleDateString('en-CA');
  const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const lessons = [
    {id:'body',icon:'💧',title:'Why water matters',minutes:'2 min',body:'Water is part of every cell and helps the body regulate temperature, move nutrients, and remove waste. It also supports normal digestion and other everyday body functions.',fact:'Hydration needs vary with age, activity, weather, food, and health. There is no single glass-count target that fits everyone.'},
    {id:'brain',icon:'🧠',title:'Water and concentration',minutes:'2 min',body:'Being thirsty or not getting enough fluids can make it harder to feel comfortable and focus. Drinking water supports normal body function, but it is not a magic study booster.',fact:'Take breaks, get enough sleep, eat regular meals, and drink when thirsty as part of a balanced school routine.'},
    {id:'activity',icon:'🏃',title:'Water during activity',minutes:'2 min',body:'You may need more fluids when you are active or in hot weather because you lose water through sweat. Take breaks and drink comfortably.',fact:'Do not force large amounts quickly. Follow guidance from a trusted adult or health professional for sports, illness, or special health needs.'},
    {id:'habits',icon:'⏰',title:'Build a steady routine',minutes:'2 min',body:'Keeping a clean water bottle nearby, drinking with meals, and taking comfortable breaks can make water easier to remember.',fact:'A reminder is only a nudge. It is okay to pause reminders and listen to your body.'},
    {id:'safe',icon:'🚰',title:'Choose safe drinking water',minutes:'2 min',body:'Use drinking water from a safe, trusted source. Keep bottles clean, do not share drinking containers, and follow school or local water-safety guidance.',fact:'If water safety is uncertain, ask a teacher, parent, or local health authority what source is safe.'},
    {id:'myths',icon:'🔎',title:'Hydration myths and facts',minutes:'2 min',body:'Myth: everyone must drink exactly eight glasses every day. Fact: fluid needs differ. Water from foods and other drinks can also contribute to daily fluids.',fact:'AquaTrack uses eight 250 ml glasses as an optional visual challenge only—not a universal medical rule.'}
  ];
  const facts = [
    ['Water supports temperature control','Your body uses water to help regulate its temperature, including when you sweat.'],
    ['Food can contribute to fluids','Many foods, such as fruits and vegetables, contain water and contribute to hydration.'],
    ['Needs can change','Hot weather and physical activity can change how much fluid your body needs.'],
    ['A reusable bottle can help','Keeping a clean bottle nearby can make it easier to remember to drink when you are thirsty.'],
    ['Eight glasses is not a rule for everyone','The eight-glass display is a simple tracker challenge. Individual needs vary.'],
    ['Safe water matters','Use a trusted drinking-water source and keep your bottle clean.'],
    ['Listen to your body','Thirst, activity, weather, and health guidance can help inform your drinking routine.']
  ];
  const ranks = [
    {name:'Bronze Learner',min:0,frame:'bronze',icon:'🥉',color:'Bronze'},
    {name:'Silver Scholar',min:60,frame:'silver',icon:'🥈',color:'Silver'},
    {name:'Gold Explorer',min:150,frame:'gold',icon:'🥇',color:'Gold'},
    {name:'Platinum Expert',min:300,frame:'platinum',icon:'💎',color:'Platinum'},
    {name:'Aqua Champion',min:500,frame:'champion',icon:'🏆',color:'Champion'}
  ];
  const rank = () => ranks.slice().reverse().find(r => state.xp >= r.min) || ranks[0];
  const toast = msg => { const el=$('toast'); if(el){el.textContent=msg;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2200);} };
  function renderAvatar(){
    const r=rank(), avatar=$('profileAvatar'); if(!avatar)return;
    avatar.textContent=state.avatar; avatar.className=`profile-avatar frame-${r.frame} avatar-${state.avatarColor}`;
    $('avatarPlayerName').textContent=(document.getElementById('fullName')?.value || '').trim() || 'AquaTrack Explorer';
    $('avatarRankLabel').textContent=`${r.name} · ${state.xp} XP`;
    $('avatarChoice').value=state.avatar; $('avatarColor').value=state.avatarColor;
  }
  function renderRankGrid(){ $('rankGrid').innerHTML=ranks.map(r=>`<div class="rank-card ${state.xp>=r.min?'unlocked':'locked'} ${rank().frame===r.frame?'current':''}"><div class="rank-sample frame-${r.frame}">${r.icon}</div><b>${r.name}</b><small>${r.min} XP required</small>${state.xp>=r.min?'<em>Unlocked</em>':'<em>Locked</em>'}</div>`).join(''); }
  function renderLessons(){ $('lessonGrid').innerHTML=lessons.map(l=>{const done=state.completedLessons.includes(l.id);return `<article class="lesson-card"><div class="lesson-icon">${l.icon}</div><span class="eyebrow">${l.minutes} READ</span><h3>${l.title}</h3><p class="muted">${l.body}</p><div class="lesson-fact">${l.fact}</div><button class="${done?'secondary-btn':'primary-btn'}" data-lesson="${l.id}" ${done?'disabled':''}>${done?'✓ Completed':'Complete lesson · +20 XP'}</button></article>`}).join('');
    document.querySelectorAll('[data-lesson]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.lesson;if(state.completedLessons.includes(id))return;state.completedLessons.push(id);state.xp+=20;save();render();toast('Lesson completed! +20 learning XP');}));
  }
  const questions=[
    {q:'Which is one important job water does in the body?',a:['Helps regulate body temperature','Replaces the need for sleep','Makes everyone the same height'],correct:0,why:'Water helps the body regulate temperature and supports many normal functions.'},
    {q:'What is true about daily fluid needs?',a:['They are exactly the same for everyone','They can vary with activity, weather, and health','Everyone must follow the same eight-glass rule'],correct:1,why:'Fluid needs vary from person to person and across situations.'},
    {q:'What is a sensible way to build a water habit?',a:['Force yourself to drink quickly','Ignore thirst','Keep safe water nearby and drink comfortably'],correct:2,why:'A clean bottle nearby and comfortable drinking routine can help.'}
  ];
  function renderQuiz(){const area=$('quizArea');if(state.quizDate===today()){area.innerHTML=`<div class="quiz-result"><div class="big-emoji">${state.quizScore===3?'🏆':'📘'}</div><h3>Today's quiz completed</h3><p>You scored ${state.quizScore}/${questions.length}. Your best score is ${state.quizBest}%.</p><p class="muted">Come back tomorrow for a fresh attempt.</p></div>`;return;}
    area.innerHTML=`<form id="academyQuiz">${questions.map((q,i)=>`<fieldset class="quiz-question"><legend>${i+1}. ${q.q}</legend>${q.a.map((a,j)=>`<label class="quiz-option"><input type="radio" name="q${i}" value="${j}" required><span>${a}</span></label>`).join('')}</fieldset>`).join('')}<button class="primary-btn" type="submit">Submit answers</button></form><div id="quizFeedback" class="quiz-feedback"></div>`;
    $('academyQuiz').addEventListener('submit',e=>{e.preventDefault();let score=0;questions.forEach((q,i)=>{const v=Number(new FormData(e.currentTarget).get(`q${i}`));if(v===q.correct)score++;});state.quizDate=today();state.quizScore=score;state.quizBest=Math.max(state.quizBest,Math.round(score/3*100));const points=score*10;state.xp+=points;save();$('quizFeedback').innerHTML=`<h3>Score: ${score}/3 · +${points} XP</h3>${questions.map((q,i)=>`<p><b>${i+1}. ${q.why}</b></p>`).join('')}`;renderTop();renderRankGrid();renderAvatar();toast(`Quiz complete! You earned ${points} XP.`);});
  }
  const scenarios=[
    {id:'bottle',q:'You are heading to class on a warm day. What is a helpful choice?',a:['Bring a clean bottle of safe drinking water','Avoid drinking all day','Drink a very large amount all at once'],correct:0,why:'Having safe water available makes it easier to drink comfortably when you need it.'},
    {id:'thirst',q:'You feel thirsty during a study break. What should you do?',a:['Ignore it until the end of the day','Take a comfortable drink and continue your break','Compete with a friend to drink fastest'],correct:1,why:'A comfortable drink and a relaxed break are sensible choices. No competition is needed.'},
    {id:'bottlecare',q:'Your reusable bottle has not been cleaned for several days. What is best?',a:['Share it with classmates','Keep using it without washing','Wash it properly before refilling'],correct:2,why:'Cleaning your bottle regularly helps keep it hygienic.'}
  ];
  function renderScenario(){const area=$('scenarioArea'),item=scenarios.find(s=>!state.completedScenarios.includes(s.id));if(!item){area.innerHTML='<h3>All scenarios completed!</h3><p class="muted">Great work making thoughtful everyday choices.</p>';return;}
    area.innerHTML=`<p class="muted">${item.q}</p><div class="scenario-options">${item.a.map((a,i)=>`<button class="scenario-choice" data-choice="${i}">${a}</button>`).join('')}</div><div id="scenarioFeedback"></div>`;
    area.querySelectorAll('[data-choice]').forEach(b=>b.addEventListener('click',()=>{const ok=Number(b.dataset.choice)===item.correct;const f=$('scenarioFeedback');if(!ok){f.innerHTML=`<p class="wrong-answer">Not quite. Try another choice.</p>`;return;}state.completedScenarios.push(item.id);state.xp+=15;save();f.innerHTML=`<p class="right-answer">✓ Good choice! ${item.why} (+15 XP)</p>`;renderTop();renderRankGrid();renderAvatar();setTimeout(renderScenario,1300);}));
  }
  function renderTop(){$('academyXP').textContent=`${state.xp} XP`;$('academyRank').textContent=rank().name;$('lessonsDone').textContent=state.completedLessons.length;$('quizBest').textContent=`${state.quizBest}%`;}
  function render(){const f=facts[new Date().getDay()];$('dailyFactTitle').textContent=f[0];$('dailyFactText').textContent=f[1];$('dailyFactSource').textContent='Learning note: general hydration education. Follow qualified health guidance for personal needs.';renderTop();renderLessons();renderQuiz();renderScenario();renderRankGrid();renderAvatar();}
  $('avatarChoice').addEventListener('change',e=>{state.avatar=e.target.value;save();renderAvatar();});
  $('avatarColor').addEventListener('change',e=>{state.avatarColor=e.target.value;save();renderAvatar();});
  document.getElementById('fullName')?.addEventListener('input',renderAvatar);
  document.querySelector('[data-view="academy"]')?.addEventListener('click',render);
  document.querySelector('[data-view="profile"]')?.addEventListener('click',renderAvatar);
  window.addEventListener('storage',e=>{if(e.key===KEY){state={...state,...read()};render();}});
  render();
})();
