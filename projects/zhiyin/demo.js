const jobs = window.ZHIYIN_JOBS;
const search = document.getElementById('search');
const industry = document.getElementById('industry');
const graphSelect = document.getElementById('graph-job');
const parameters = new URLSearchParams(location.search);
let selected = jobs.find(job => job.id === parameters.get('job')) || jobs[0];
search.value = parameters.get('q') || '';
industry.value = ['人工智能', 'AIGC'].includes(parameters.get('industry')) ? parameters.get('industry') : 'all';
const escapeHTML = value => String(value).replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));

function syncURL() {
  const query = new URLSearchParams({job: selected.id});
  if (search.value.trim()) query.set('q', search.value.trim());
  if (industry.value !== 'all') query.set('industry', industry.value);
  history.replaceState(null, '', location.pathname + '?' + query + location.hash);
}

function renderJobs() {
  const keyword = search.value.trim().toLocaleLowerCase();
  const matches = jobs.filter(job => (industry.value === 'all' || job.industry === industry.value) && [job.name,job.brief,...job.tags,...job.industries].join(' ').toLocaleLowerCase().includes(keyword));
  document.getElementById('result-count').textContent = `找到 ${matches.length} 个岗位样例 / 共 ${jobs.length} 个`;
  document.getElementById('jobs').innerHTML = matches.length ? matches.map(job => `<button type="button" class="job-card ${selected.id === job.id ? 'selected' : ''}" data-job="${escapeHTML(job.id)}" aria-pressed="${selected.id === job.id}"><span class="job-icon" aria-hidden="true">${job.industry === 'AIGC' ? '✳' : '⌘'}</span><span class="job-card-body"><span class="job-card-title">${escapeHTML(job.name)}<span aria-hidden="true">↗</span></span><span class="job-brief">${escapeHTML(job.brief)}</span><span class="job-tags">${job.tags.slice(0, 3).map(tag => `<span>${escapeHTML(tag)}</span>`).join('')}</span></span></button>`).join('') : '<p class="empty-result">没有匹配的岗位，试试“RAG”“医疗”或重置筛选。</p>';
  const detail = document.getElementById('job-detail');
  if (!matches.length) { detail.innerHTML = '<p class="empty-result">筛选结果为空</p>'; return; }
  if (!matches.some(job => job.id === selected.id)) selected = matches[0];
  document.querySelectorAll('.job-card').forEach(card => {
    const active = card.dataset.job === selected.id;
    card.classList.toggle('selected', active);
    card.setAttribute('aria-pressed', String(active));
  });
  detail.innerHTML = `<span class="overline">POSITION PROFILE</span><span class="detail-industry">${escapeHTML(selected.industry)}</span><h3>${escapeHTML(selected.name)}</h3><p>${escapeHTML(selected.brief)}</p><h4>关键能力</h4><div class="job-tags">${selected.tags.map(tag => `<span>${escapeHTML(tag)}</span>`).join('')}</div><h4>主要职责</h4><ul>${selected.responsibilities.map(item => `<li>${escapeHTML(item)}</li>`).join('')}</ul><h4>应用行业</h4><div class="industry-tags">${selected.industries.map(item=>`<span>${escapeHTML(item)}</span>`).join('')}</div><a class="graph-link" href="#graph">展开能力关系图 <span aria-hidden="true">↗</span></a>`;
}

function renderGraph() {
  graphSelect.value = selected.id;
  document.getElementById('graph-name').textContent = selected.name;
  document.getElementById('graph-brief').textContent = selected.brief;
  document.getElementById('graph-skills').innerHTML = selected.tags.map(tag=>`<button type="button" data-skill="${escapeHTML(tag)}">${escapeHTML(tag)} <span aria-hidden="true">↗</span></button>`).join('');
  const positions = [[180,105],[560,105],[155,240],[585,240],[180,375],[560,375]];
  const title = `<title id="graph-svg-title">${escapeHTML(selected.name)}的技能关系图</title><desc id="graph-svg-description">${escapeHTML(selected.tags.join('、'))}。连接来自公开岗位样例，节点位置不代表权重。</desc>`;
  const lines = positions.map(([x,y])=>`<path d="M370 240 Q370 ${y} ${x} ${y}"/>`).join('');
  const nodes = selected.tags.map((tag,index)=>{const [x,y]=positions[index];const fontSize=tag.length>17?11:14;return `<g class="skill-node" data-skill="${escapeHTML(tag)}" role="link" tabindex="0" aria-label="检索技能 ${escapeHTML(tag)}"><circle cx="${x}" cy="${y}" r="43"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="${fontSize}">${escapeHTML(tag)}</text></g>`;}).join('');
  document.getElementById('skill-graph').innerHTML = `${title}<defs><pattern id="dot-grid" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#dddcee"/></pattern><radialGradient id="node-fill"><stop offset="0" stop-color="#8273e0"/><stop offset="1" stop-color="#6754c0"/></radialGradient></defs><rect width="740" height="480" fill="url(#dot-grid)"/><g class="graph-lines">${lines}</g><circle cx="370" cy="240" r="86" fill="#ece9fa"/><circle cx="370" cy="240" r="69" fill="url(#node-fill)"/><text x="370" y="233" text-anchor="middle" fill="white" font-size="12">${escapeHTML(selected.name.replace(/工程师|架构师/g,''))}</text><text x="370" y="254" text-anchor="middle" fill="#e3dcfc" font-size="10">岗位能力</text>${nodes}`;
}

function activatePage() {
  const id = ['positions','graph','architecture'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'positions';
  document.querySelectorAll('.demo-page').forEach(page => {page.hidden = page.id !== id;});
  document.querySelectorAll('.sidebar nav a').forEach(link => {
    if (link.dataset.page === id) link.setAttribute('aria-current','page');
    else link.removeAttribute('aria-current');
  });
  document.title = `${id === 'positions' ? '岗位发现' : id === 'graph' ? '能力图谱' : '项目全景'} · 职引未来演示`;
  renderGraph();
  syncURL();
}

function navigate(id) {
  history.pushState(null, '', location.pathname + location.search + '#' + id);
  activatePage();
  window.scrollTo(0, 0);
}

graphSelect.innerHTML = jobs.map(job => `<option value="${escapeHTML(job.id)}">${escapeHTML(job.name)}</option>`).join('');
document.getElementById('jobs').addEventListener('click', event => {
  const card = event.target.closest('[data-job]');
  if (!card) return;
  selected = jobs.find(job => job.id === card.dataset.job);
  renderJobs();renderGraph();syncURL();
});
for (const control of [search,industry]) control.addEventListener(control === search ? 'input' : 'change', () => {renderJobs();renderGraph();syncURL();});
document.getElementById('clear').addEventListener('click', () => {search.value='';industry.value='all';renderJobs();renderGraph();syncURL();});
graphSelect.addEventListener('change', () => {selected=jobs.find(job=>job.id===graphSelect.value);renderGraph();syncURL();});
function followSkill(event) {
  const node = event.target.closest('[data-skill]');
  if (!node) return;
  if (event.type === 'keydown' && !['Enter',' '].includes(event.key)) return;
  event.preventDefault();search.value=node.dataset.skill;industry.value='all';renderJobs();navigate('positions');
}
document.getElementById('skill-graph').addEventListener('click',followSkill);
document.getElementById('skill-graph').addEventListener('keydown',followSkill);
document.getElementById('graph-skills').addEventListener('click',followSkill);
window.addEventListener('hashchange',activatePage);
window.addEventListener('popstate',activatePage);
document.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (!link || !['#positions','#graph','#architecture'].includes(link.hash)) return;
  event.preventDefault();navigate(link.hash.slice(1));
});
renderJobs();activatePage();
