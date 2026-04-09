const form = document.getElementById('assignmentForm');
const resultSection = document.getElementById('resultSection');
const assignmentTitle = document.getElementById('assignmentTitle');
const assignmentContent = document.getElementById('assignmentContent');
const statusDiv = document.getElementById('status');
const generateBtn = document.getElementById('generateBtn');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  
  const course = document.getElementById('course').value.trim();
  const topic = document.getElementById('topic').value.trim();
  const level = document.getElementById('level').value;
  const type = document.getElementById('type').value;
  const numQuestions = parseInt(document.getElementById('numQuestions').value, 10);

  if (!course || !topic) {
    statusDiv.textContent = 'Please fill in all required fields.';
    return;
  }

  generateBtn.disabled = true;
  generateBtn.textContent = '⏳ Generating...';
  statusDiv.textContent = 'AI is drafting your assignment...';
  resultSection.classList.add('hidden');

  try {
    const response = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ course, topic, level, numQuestions, type })
    });

    const data = await response.json();

    if (!response.ok) throw new Error(data.error || 'Generation failed');

    renderAssignment(data);
    statusDiv.textContent = '';
  } catch (error) {
    console.error(error);
    statusDiv.textContent = 'Error: ' + error.message;
  } finally {
    generateBtn.disabled = false;
    generateBtn.textContent = '✨ Generate Assignment';
  }
});

function renderAssignment(data) {
  assignmentTitle.textContent = data.title;
  
  let html = `
    <h3>📌 Description</h3>
    <p>${data.description}</p>
    
    <h3>🎯 Learning Objectives</h3>
    <ul>
      ${data.objectives.map(obj => `<li>${obj}</li>`).join('')}
    </ul>
    
    <h3>❓ Questions</h3>
    <ol>
      ${data.questions.map(q => `<li>${q}</li>`).join('')}
    </ol>
    
    <h3>📊 Grading Rubric</h3>
    <pre style="font-family: inherit;">${data.rubric}</pre>
  `;
  
  assignmentContent.innerHTML = html;
  resultSection.classList.remove('hidden');
  resultSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

document.getElementById('copyBtn').addEventListener('click', () => {
  const text = assignmentContent.innerText;
  navigator.clipboard.writeText(text).then(() => {
    alert('Assignment copied to clipboard!');
  }).catch(() => alert('Copy failed'));
});

document.getElementById('downloadBtn').addEventListener('click', () => {
  const title = assignmentTitle.textContent.replace(/[^a-z0-9]/gi, '_').toLowerCase();
  const content = assignmentContent.innerText;
  const blob = new Blob([content], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title}.txt`;
  a.click();
  URL.revokeObjectURL(url);
});