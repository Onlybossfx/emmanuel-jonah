const activityForm = document.getElementById('activity-form');
const activityList = document.getElementById('activity-list');
const adviceBox = document.getElementById('advice-box');
const financeForm = document.getElementById('finance-form');
const financeOutput = document.getElementById('finance-output');

const tips = {
  Crop: [
    'Inspect for pest pressure twice weekly and act early with integrated pest management.',
    'Track rainfall and schedule irrigation by growth stage, not by fixed habit.',
    'Take soil tests every season to reduce wasted fertilizer cost.'
  ],
  Livestock: [
    'Use consistent feeding times to reduce stress and improve conversion ratio.',
    'Isolate sick animals quickly and consult a vet before mortality spreads.',
    'Keep daily health and vaccination records for each batch/herd.'
  ]
};

let activities = JSON.parse(localStorage.getItem('farmActivities') || '[]');
renderActivities();

activityForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const record = {
    type: farmType.value,
    name: itemName.value.trim(),
    stage: stage.value.trim(),
    date: activityDate.value,
    notes: notes.value.trim()
  };
  activities.unshift(record);
  localStorage.setItem('farmActivities', JSON.stringify(activities));
  renderActivities();
  showAdvice(record.type);
  activityForm.reset();
});

financeForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const capital = Number(document.getElementById('capital').value);
  const sales = Number(document.getElementById('sales').value);
  const profit = sales - capital;
  const roi = capital > 0 ? (profit / capital) * 100 : 0;

  if (profit >= 0) {
    financeOutput.className = 'finance-output gain';
    financeOutput.innerHTML = `<strong>✅ You are gaining.</strong><br>
    Profit: <b>$${profit.toFixed(2)}</b><br>
    ROI: <b>${roi.toFixed(1)}%</b><br><br>
    Suggestion: Scale the most profitable crop/animal unit and reduce high-cost inputs.`;
  } else {
    financeOutput.className = 'finance-output loss';
    financeOutput.innerHTML = `<strong>⚠️ You are losing.</strong><br>
    Loss: <b>$${Math.abs(profit).toFixed(2)}</b><br>
    ROI: <b>${roi.toFixed(1)}%</b><br><br>
    Suggestion: Cut avoidable costs, review feed/fertilizer quality, improve disease/pest prevention, and target better-paying markets.`;
  }
});

function renderActivities() {
  activityList.innerHTML = activities.length
    ? activities.slice(0, 8).map(a => `<li><b>${a.type}</b> • ${a.name}<br>${a.stage} (${a.date})<br><small>${a.notes || 'No notes'}</small></li>`).join('')
    : '<li>No activity yet. Add your first farm record.</li>';
}

function showAdvice(type) {
  const typeTips = tips[type] || [];
  adviceBox.innerHTML = `<strong>Advice for ${type}:</strong><ul>${typeTips.map(t => `<li>${t}</li>`).join('')}</ul>`;
}

showAdvice('Crop');
