const media = window.TACWEAVE_MEDIA || [];
const player = document.querySelector('#demo-video');
const taskList = document.querySelector('#task-list');
const videoStatus = document.querySelector('#video-status');

function selectVideo(item, button) {
  player.pause();
  player.poster = item.poster;
  player.src = item.video;
  player.load();
  document.querySelector('#video-title').textContent = item.title;
  document.querySelector('#video-model').textContent = `${item.model} · 2× playback · Trial ${item.trial}`;
  document.querySelector('#video-prompt').textContent = item.prompt;
  document.querySelector('#video-download').href = item.video;
  player.setAttribute('aria-label', `${item.title}, ${item.model}, recorded trial at twice the original speed`);
  videoStatus.textContent = '';
  taskList.querySelectorAll('button').forEach(b => {
    b.classList.toggle('active', b === button);
    b.setAttribute('aria-pressed', String(b === button));
  });
}

media.forEach((item, i) => {
  const button = document.createElement('button');
  button.className = 'task-btn' + (i === 0 ? ' active' : '');
  button.type = 'button';
  button.setAttribute('aria-pressed', String(i === 0));
  const image = document.createElement('img');
  image.src = item.poster;
  image.alt = '';
  image.loading = 'lazy';
  const caption = document.createElement('span');
  const title = document.createElement('strong');
  title.textContent = item.title;
  const meta = document.createElement('small');
  meta.textContent = item.model;
  caption.append(title, meta);
  button.append(image, caption);
  button.addEventListener('click', () => selectVideo(item, button));
  taskList.append(button);
});
if (media[0]) selectVideo(media[0], taskList.firstElementChild);
player.addEventListener('error', () => { videoStatus.textContent = 'This video could not be loaded. You can use Download MP4 to open the file directly.'; });

const results = {
  simulation: {
    protocol: '100 rollouts per task · 800 trials per method', gain: '+22.75',
    explanation: 'Mean simulation success rises from 59.38% to 82.13% with π₀.₅ + TacWeave.',
    names: ['SmolVLA', 'SmolVLA + TacWeave', 'π₀.₅', 'π₀.₅ + TacWeave'],
    rows: [ ['Grasp Classify',62,100,96,100], ['Insert HDMI',8,8,15,28], ['Insert Hole',59,78,72,83], ['Insert Tube',65,66,44,100], ['Lift Can',52,53,50,83], ['Pull Out Key',22,78,73,99], ['Lift Bottle',53,93,99,93], ['Put Bottle in Shelf',53,69,26,71] ],
    means: [46.75,68.13,59.38,82.13]
  },
  real: {
    protocol: '20 trials per task · 120 trials per method', gain: '+35.00',
    explanation: 'Real-robot success improves from 35.00% to 70.00% with π₀.₅ + TacWeave, including 19 of 20 successful trials on Insertion B.',
    names: ['SmolVLA', 'SmolVLA + TacWeave', 'π₀.₅', 'π₀.₅ + TacWeave'],
    rows: [ ['Bottle lifting',55,55,75,95], ['Board wiping',55,60,55,75], ['Bottle sorting',50,80,50,70], ['Insertion A',15,30,15,35], ['Insertion B',10,15,5,95], ['Insertion C',10,25,10,50] ],
    means: [32.50,44.17,35.00,70.00]
  }
};

function showResults(key) {
  const data = results[key];
  document.querySelector('#result-protocol').textContent = data.protocol;
  document.querySelector('#gain-text strong').textContent = data.gain;
  document.querySelector('#result-explanation').textContent = data.explanation;
  document.querySelector('#result-bars').innerHTML = data.names.map((name,i) => `<div class="bar-row ${i%2 ? 'ours' : ''}"><span>${name}</span><div class="bar-track" aria-hidden="true"><div class="bar-fill" style="width:${data.means[i]}%"></div></div><b>${data.means[i].toFixed(2)}%</b></div>`).join('');
  document.querySelector('#result-table').innerHTML = '<caption>Per-task success rate (%)</caption><thead><tr><th scope="col">Task</th>' + data.names.map(n=>`<th scope="col">${n}</th>`).join('') + '</tr></thead><tbody>' + [...data.rows,['Average',...data.means]].map(row=>'<tr>'+row.map((v,i)=>i===0?`<th scope="row">${v}</th>`:`<td>${Number(v).toFixed(row[0]==='Average'?2:0)}%</td>`).join('')+'</tr>').join('')+'</tbody>';
  document.querySelectorAll('[data-result]').forEach(b=>{ b.classList.toggle('active',b.dataset.result===key); b.setAttribute('aria-pressed',String(b.dataset.result===key)); });
}
document.querySelectorAll('[data-result]').forEach(b=>b.addEventListener('click',()=>showResults(b.dataset.result)));
showResults('simulation');

const dialog = document.querySelector('#image-dialog');
document.querySelectorAll('.image-zoom').forEach(button=>button.addEventListener('click',()=>{
  document.querySelector('#dialog-image').src = button.dataset.image;
  document.querySelector('#dialog-image').alt = button.dataset.title;
  document.querySelector('#image-title').textContent = button.dataset.title;
  document.querySelector('#dialog-download').href = button.dataset.image;
  dialog.showModal();
}));
document.querySelector('#close-dialog').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog){const box=dialog.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)dialog.close();}});
