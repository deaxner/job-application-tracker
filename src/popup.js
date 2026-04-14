import { STATUSES, guessJobDetails, upsertJob } from './storage.js';

const form = document.querySelector('#job-form');
const statusSelect = document.querySelector('#status');
const feedback = document.querySelector('#feedback');
const titleInput = document.querySelector('#title');
const companyInput = document.querySelector('#company');
const notesInput = document.querySelector('#notes');
const reminderInput = document.querySelector('#reminderAt');
const openDashboardButton = document.querySelector('#open-dashboard');

function setFeedback(message, tone = '') {
  feedback.textContent = message;
  feedback.dataset.tone = tone;
}

async function getActiveTab() {
  const [tab] = await chrome.tabs.query({
    active: true,
    currentWindow: true
  });

  return tab;
}

function populateStatuses() {
  statusSelect.innerHTML = STATUSES.map((status) => {
    return `<option value="${status.value}">${status.label}</option>`;
  }).join('');
}

async function hydrateFromTab() {
  const tab = await getActiveTab();
  const details = guessJobDetails(tab);

  titleInput.value = details.title;
  companyInput.value = details.company;
  form.dataset.url = details.url;
  form.dataset.source = details.source;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  try {
    const saved = await upsertJob({
      title: titleInput.value,
      company: companyInput.value,
      status: statusSelect.value,
      notes: notesInput.value,
      reminderAt: reminderInput.value,
      url: form.dataset.url ?? '',
      source: form.dataset.source ?? ''
    });

    setFeedback(`Saved ${saved.title} at ${saved.company}.`, 'success');
  } catch (error) {
    setFeedback('Unable to save this job right now.', 'error');
  }
});

openDashboardButton.addEventListener('click', () => {
  chrome.runtime.openOptionsPage();
});

populateStatuses();
hydrateFromTab();

