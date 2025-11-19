/* ---------- CONFIG (ubah sesuai kebutuhan) ---------- */
// default semua team codes (saya ambil dari file Anda)
const initialTeamCodes = ["IDA.1","SIT.2","FER.1","RZA.2","DEA.1","AZI.2","FRI.2","IRA.2","APR.1"];
const linesCount = 9;
const startWeek = 46;

/* ---------- STATE ---------- */
// setiap member: { code, active:bool, leaveWeeks:Set<number> }
let members = initialTeamCodes.map(c => ({ code: c, active: true, leaveWeeks: new Set() }));

/* ---------- WHEEL DRAWING ---------- */
const canvas = document.getElementById('wheel');
const ctx = canvas.getContext('2d');
const cx = canvas.width/2;
const cy = canvas.height/2;
const radius = Math.min(cx,cy) - 6;
let segments = members.filter(m=>m.active).map(m=>m.code);
let segCount = Math.max(1, Math.min(linesCount, segments.length));
const colors = [
  "#ffb3ba","#ffdfba","#ffffba","#baffc9","#bae1ff",
  "#d6c6ff","#ffd6e0","#e2f0cb","#c7f0ff","#e8eaff"
];

function refreshSegmentsFromMembers(){
  segments = members.filter(m=>m.active).map(m=>m.code);
  if(segments.length === 0){
    // keep a placeholder so wheel doesn't break
    segments = ["(no member)"];
  }
  segCount = Math.max(1, Math.min(linesCount, segments.length));
}

function drawWheel(rotation=0){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  // shadow
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx,cy,radius+4,0,Math.PI*2);
  ctx.fillStyle = "rgba(10,20,40,0.02)";
  ctx.fill();
  ctx.restore();

  const anglePer = (Math.PI*2)/segCount;
  for(let i=0;i<segCount;i++){
    const start = rotation + i*anglePer;
    const end = start + anglePer;
    // fill
    ctx.beginPath();
    ctx.moveTo(cx,cy);
    ctx.arc(cx,cy,radius,start,end);
    ctx.closePath();
    ctx.fillStyle = colors[i % colors.length];
    ctx.fill();

    // stroke
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#fff";
    ctx.stroke();

    // text
    ctx.save();
    const theta = start + anglePer/2;
    ctx.translate(cx + Math.cos(theta)*(radius*0.62), cy + Math.sin(theta)*(radius*0.62));
    ctx.rotate(theta + Math.PI/2);
    ctx.fillStyle = "#07304a";
    ctx.font = "bold 14px Arial";
    ctx.textAlign = "center";
    const text = segments[i];
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  // outer dots (decor)
  for(let i=0;i<segCount;i++){
    const a = rotation + i*anglePer;
    const x = cx + Math.cos(a)*(radius+10);
    const y = cy + Math.sin(a)*(radius+10);
    ctx.beginPath();
    ctx.arc(x,y,3,0,Math.PI*2);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = "#cde4ff";
    ctx.stroke();
  }
}

/* initial draw */
refreshSegmentsFromMembers();
drawWheel(0);

/* ---------- SPIN LOGIC ---------- */
let isSpinning = false;
let currentRotation = 0; // radians

function easeOutCubic(t){ return 1 - Math.pow(1-t,3); }

function spin(duration = 2000){
  if(isSpinning) return;
  isSpinning = true;
  const start = performance.now();
  const initial = currentRotation % (Math.PI*2);

  const fullTurns = 3 + Math.floor(Math.random()*3);
  const randomIndex = Math.floor(Math.random()*segCount);
  const anglePer = (Math.PI*2)/segCount;
  const segmentCenterAngle = randomIndex*anglePer + anglePer/2;
  const targetDelta = (-Math.PI/2) - initial - segmentCenterAngle + fullTurns*(Math.PI*2);
  const finalRotation = initial + targetDelta;

  function frame(now){
    const elapsed = now - start;
    const t = Math.min(1, elapsed / duration);
    const eased = easeOutCubic(t);
    currentRotation = initial + (finalRotation - initial) * eased;
    drawWheel(currentRotation);
    if(t < 1){
      requestAnimationFrame(frame);
    } else {
      isSpinning = false;
      // determine selected index
      const anglePer = (Math.PI*2)/segCount;
      const pointerAngle = (-Math.PI/2 - currentRotation) % (Math.PI*2);
      const pointerNormalized = ((pointerAngle + Math.PI*2) % (Math.PI*2));
      let idx = Math.floor(pointerNormalized / anglePer);
      idx = (idx + segCount) % segCount;
      showSelected(idx);
    }
  }
  requestAnimationFrame(frame);
}

/* ---------- UI & events ---------- */
const spinBtn = document.getElementById('spinBtn');
const quickSpin = document.getElementById('quickSpinBtn');
const resetBtn = document.getElementById('resetBtn');
const selectedLabel = document.getElementById('selectedLabel');
const selectedRaw = document.getElementById('selectedRaw');
const useSelBtn = document.getElementById('useSelectionBtn');
const previewArea = document.getElementById('previewArea');
const weeksInput = document.getElementById('weeksInput');
const teamControlsDiv = document.getElementById('teamControls');
const selectAllBtn = document.getElementById('selectAllBtn');
const clearAllBtn = document.getElementById('clearAllBtn');

function showSelected(i){
  const label = segments[i];
  selectedLabel.textContent = label;
  selectedRaw.textContent = `Index: ${i} — Segment ${i+1} / ${segCount}`;
  highlightSegment(i);
  window.lastSelection = i;
}

function highlightSegment(i){
  drawWheel(currentRotation);
  const anglePer = (Math.PI*2)/segCount;
  const start = currentRotation + i*anglePer;
  const end = start + anglePer;

  ctx.beginPath();
  ctx.moveTo(cx,cy);
  ctx.arc(cx,cy,radius,start,end);
  ctx.closePath();
  ctx.lineWidth = 6;
  ctx.strokeStyle = "#ff3b30aa";
  ctx.stroke();
}

/* spin handlers */
spinBtn.addEventListener('click', ()=> spin(2000));
quickSpin.addEventListener('click', ()=> spin(900));
resetBtn.addEventListener('click', ()=> {
  currentRotation = 0;
  drawWheel(currentRotation);
  selectedLabel.textContent = "— belum diputar —";
  selectedRaw.textContent = "";
  window.lastSelection = undefined;
  previewArea.innerHTML = "";
});

/* click on wheel to quick spin */
canvas.addEventListener('click', ()=> spin(1500));

/* ---------- TEAM CONTROLS UI ---------- */
function renderTeamControls(){
  teamControlsDiv.innerHTML = '';
  members.forEach((m, idx) => {
    const row = document.createElement('div');
    row.className = 'member-row';
    row.innerHTML = `
      <input type="checkbox" id="chk_${idx}" ${m.active ? 'checked' : ''}/>
      <label for="chk_${idx}">${m.code}</label>
      <div style="flex:1"></div>
      <input type="text" id="leave_${idx}" placeholder="Cuti minggu (mis. 47,49)" value="${[...m.leaveWeeks].join(',')}" />
    `;
    teamControlsDiv.appendChild(row);

    // handlers
    const chk = row.querySelector(`#chk_${idx}`);
    const leaveInput = row.querySelector(`#leave_${idx}`);

    chk.addEventListener('change', ()=>{
      members[idx].active = chk.checked;
      onMembersChanged();
    });
    leaveInput.addEventListener('change', ()=>{
      const raw = leaveInput.value.trim();
      const set = new Set();
      if(raw.length){
        raw.split(',').map(s => s.trim()).filter(Boolean).forEach(tok=>{
          const n = parseInt(tok);
          if(!isNaN(n)) set.add(n);
        });
      }
      members[idx].leaveWeeks = set;
    });
  });
}

selectAllBtn.addEventListener('click', ()=>{
  members.forEach(m=>m.active = true);
  renderTeamControls();
  onMembersChanged();
});
clearAllBtn.addEventListener('click', ()=>{
  members.forEach(m=>m.active = false);
  renderTeamControls();
  onMembersChanged();
});

/* when members change, update segments and wheel */
function onMembersChanged(){
  refreshSegmentsFromMembers();
  // adjust segCount if segments less than linesCount, but wheel uses segCount
  drawWheel(currentRotation);
}

renderTeamControls();

/* ---------- GENERATE SCHEDULE (memperhitungkan cuti) ---------- */
/*
  Algoritma:
  - Ambil anggota yang aktif sebagai list dasar (in rotational order sesuai members array)
  - Buat array 'rotated' mulai dari lastSelection (jika ada) OR 0.
  - Untuk tiap minggu w:
      - availableMembersForWeek = activeMembers.filter(member => not on leave this week)
      - Untuk tiap line l:
          - coba ambil kandidat dari rotated[(l + w) % rotated.length]
          - jika kandidat cuti pada minggu itu, cari kandidat pengganti terdekat di availableMembersForWeek yang belum dipakai di minggu itu
          - jika tidak ada pengganti, isi "VACANT"
  - Output tabel per minggu
*/
function generateScheduleFromSelection(){
  const sel = window.lastSelection || 0;
  const numWeeks = Math.max(1, parseInt(weeksInput.value) || 4);

  // Build active members array in the same order as members[]
  const activeMembers = members.filter(m => m.active).map(m => m.code);
  if(activeMembers.length === 0){
    alert("Tidak ada member aktif — centang minimal 1 member.");
    return;
  }

  // Build map code -> leaveWeeks set
  const leaveMap = {};
  members.forEach(m => leaveMap[m.code] = new Set([...m.leaveWeeks]));

  // Build rotated start offset: need to map selection index (on wheel) back to code index.
  // If lastSelection points to segment i, that segment corresponds to segments[i] (a code)
  // Find position of that code in activeMembers to rotate start there
  const selCode = segments[sel] || activeMembers[0];
  let startIdx = activeMembers.indexOf(selCode);
  if(startIdx === -1) startIdx = 0;

  // rotated array length = activeMembers.length or at least 1
  const rotated = [];
  for(let i=0;i<activeMembers.length;i++){
    rotated.push(activeMembers[(startIdx + i) % activeMembers.length]);
  }

  // Build table
  const table = [];
  for(let w=0; w<numWeeks; w++){
    const weekNum = startWeek + w;
    const row = [weekNum];

    // available members this week (not on leave)
    const availableThisWeek = activeMembers.filter(code => !leaveMap[code].has(weekNum));

    // we'll keep assigned set to avoid assigning same person twice in same week
    const assigned = new Set();

    for(let l=0; l<linesCount; l++){
      // preferred candidate (base rotation)
      if(rotated.length === 0){
        row.push("VACANT");
        continue;
      }
      const preferred = rotated[(l + w) % rotated.length];

      if(!leaveMap[preferred].has(weekNum) && !assigned.has(preferred)){
        row.push(preferred);
        assigned.add(preferred);
        continue;
      }

      // preferred is unavailable -> find replacement from availableThisWeek not assigned yet
      const repl = availableThisWeek.find(c => !assigned.has(c));
      if(repl){
        row.push(repl);
        assigned.add(repl);
      } else {
        // no replacement available
        row.push("VACANT");
      }
    }
    table.push(row);
  }

  renderPreviewTable(table);
  showDownloadButton(table);
}

/* render preview table */
function renderPreviewTable(tableData){
  const headers = ["Minggu"];
  for(let i=1;i<=linesCount;i++) headers.push('Line'+i);
  let html = '<div style="overflow:auto"><table><thead><tr>';
  for(const h of headers) html += `<th>${h}</th>`;
  html += '</tr></thead><tbody>';
  for(const r of tableData){
    html += '<tr>';
    for(const c of r) html += `<td>${c}</td>`;
    html += '</tr>';
  }
  html += '</tbody></table></div>';
  previewArea.innerHTML = html;
}

/* show download button and hook it */
function showDownloadButton(tableData){
  let btn = document.getElementById('downloadExcelBtn');
  if(!btn){
    btn = document.createElement('button');
    btn.id = 'downloadExcelBtn';
    btn.textContent = '⬇️ Download Excel';
    btn.className = 'btn-generate';
    btn.style.marginTop = '10px';
    btn.onclick = ()=> downloadTableExcel(tableData);
    previewArea.appendChild(btn);
  } else {
    btn.onclick = ()=> downloadTableExcel(tableData);
  }
}

function downloadTableExcel(tableData){
  const wb = XLSX.utils.book_new();
  const headers = ["Minggu"];
  for(let i=1;i<=linesCount;i++) headers.push('Line'+i);
  const aoa = [headers, ...tableData];
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  XLSX.utils.book_append_sheet(wb, ws, 'Jadwal');
  XLSX.writeFile(wb, 'jadwal_mingguan_wheel.xlsx');
}

/* hook generate button */
useSelBtn.addEventListener('click', generateScheduleFromSelection);

/* update wheel when members change or page loads */
(function initialLabel(){
  refreshSegmentsFromMembers();
  renderTeamControls();
  drawWheel(currentRotation);
})();
