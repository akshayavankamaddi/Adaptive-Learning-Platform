let currentQuiz = [];

// File upload
document.getElementById('fileInput').addEventListener('change', e=>{
  const file = e.target.files[0];
  if(file){
    const reader = new FileReader();
    reader.onload = ()=> document.getElementById('textInput').value = reader.result;
    reader.readAsText(file);
  }
});

// Process text into quiz
function processText(){
  const text = document.getElementById('textInput').value;
  if(!text.trim()){ alert("Enter text first!"); return; }
  const sentences = text.split(/[.!?]/).filter(s=>s.trim().length>5);
  currentQuiz = sentences.slice(0,3).map((s,i)=>{
    const words = s.split(" ");
    const answer = words[Math.floor(Math.random()*words.length)];
    const question = s.replace(answer,"______");
    return {
      q: question,
      answer: answer,
      options: shuffle([answer,"OptionA","OptionB","OptionC"])
    };
  });
  renderQuiz();
}

// Render quiz
function renderQuiz(){
  const quizDiv = document.getElementById('quizArea');
  quizDiv.innerHTML = "";
  currentQuiz.forEach((q,i)=>{
    const qDiv = document.createElement("div");
    qDiv.className = "question";
    qDiv.style.animationDelay = (i*0.3)+"s";
    qDiv.innerHTML = `<b>Q${i+1}:</b> ${q.q}`;
    q.options.forEach(opt=>{
      qDiv.innerHTML += `<label class='option'><input type='radio' name='q${i}' value='${opt}'> ${opt}</label>`;
    });
    quizDiv.appendChild(qDiv);
  });
}

// Submit quiz
function submitQuiz(){
  if(currentQuiz.length===0){ alert("No quiz generated!"); return; }
  let score = 0;
  currentQuiz.forEach((q,i)=>{
    const selected = document.querySelector(`input[name='q${i}']:checked`);
    if(selected && selected.value===q.answer){ score++; }
  });
  saveResult(score,currentQuiz.length);
  showHistory();

  const scoreDiv = document.getElementById("scoreDisplay");
  scoreDiv.innerHTML = `<div class='scorePopup'>You scored ${score} / ${currentQuiz.length}</div>`;
}

// Save & track progress
function saveResult(score,total){
  let history = JSON.parse(localStorage.getItem("quizHistory")||"[]");
  history.unshift({score,total,date:new Date().toLocaleString()});
  localStorage.setItem("quizHistory",JSON.stringify(history));
}

// Show history & recommendations
function showHistory(){
  let history = JSON.parse(localStorage.getItem("quizHistory")||"[]");
  const histDiv = document.getElementById("history");
  histDiv.innerHTML = history.map(h=>`<p>${h.date}: ${h.score}/${h.total}</p>`).join("");
  if(history.length){
    const avg = Math.round(history.reduce((a,b)=>a+b.score,0)/history.reduce((a,b)=>a+b.total,0)*100);
    document.getElementById("avgScore").textContent = avg+"%";
    document.getElementById("progressFill").style.width = avg+"%";
    document.getElementById("recommendations").textContent = avg<50?"Revise basics":"Keep practicing harder topics!";
  }
}

// Clear all
function clearAll(){
  document.getElementById('textInput').value="";
  document.getElementById('quizArea').innerHTML="No quiz yet.";
  document.getElementById("scoreDisplay").innerHTML="";
  currentQuiz=[];
}

// Flashcards
function addFlashcard(){
  const input = document.getElementById("flashcardInput");
  if(!input.value.trim()) return;
  const card = document.createElement("div");
  card.style.padding="8px"; card.style.margin="5px 0";
  card.style.border="1px solid #ddd"; card.style.borderRadius="6px";
  card.textContent = input.value;
  document.getElementById("flashcards").appendChild(card);
  input.value="";
}

// Notes
function saveNotes(){
  const notes = document.getElementById("notesInput").value;
  if(!notes.trim()) return;
  document.getElementById("notesDisplay").innerHTML = `<p>${notes}</p>`;
}

// Outline
function saveOutline(){
  const outline = document.getElementById("outlineInput").value;
  if(!outline.trim()) return;
  const points = outline.split("\n").map(p=>`<li>${p}</li>`).join("");
  document.getElementById("outlineDisplay").innerHTML = `<ul>${points}</ul>`;
}

// Utility: shuffle array
function shuffle(arr){ return arr.sort(()=>Math.random()-0.5); }

showHistory(); // load on start
