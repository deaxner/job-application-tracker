import { STATUSES, deleteJob, getJobs, updateJob } from './storage.js';

const statsRoot = document.querySelector('#stats');
const jobsRoot = document.querySelector('#jobs');
const statusFilter = document.querySelector('#status-filter');
const searchInput = document.querySelector('#search');
const emptyState = document.querySelector('#empty-state');
const template = document.querySelector('#job-card-template');
const refreshButton = document.querySelector('#refresh');

function formatDate(value) {
  if (!value) {
    return 'No reminder';
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return 'Invalid date';
  }

  return date.toLocaleString();
}

function renderStatusOptions(selectedValue) {
  return STATUSES.map((status) => {
    const selected = status.value === selectedValue ? 'selected' : '';
    return `<option value="${status.value}" ${selected}>${status.label}</option>`;
  }).join('');
}

function renderStats(jobs) {
  const counts = {
    total: jobs.length,
    saved: jobs.filter((job) => job.status === 'saved').length,
    applied: jobs.filter((job) => job.status === 'applied').length,
    interview: jobs.filter((job) => job.status === 'interview').length,
    rejected: jobs.filter((job) => job.status === 'rejected').length
  };

  statsRoot.innerHTML = [
    ['Tracked jobs', counts.total],
    ['Saved', counts.saved],
    ['Applied', counts.applied],
    ['Interview', counts.interview],
    ['Rejected', counts.rejected]
  ].map(([label, value]) => {
    return `
      <article class="stat-card">
        <span>${label}</span>
        <strong>${value}</strong>
      </article>
    `;
  }).join('');
}

function applyFilters(jobs) {
  const statusValue = statusFilter.value;
  const searchValue = searchInput.value.trim().toLowerCase();

  return jobs.filter((job) => {
    if (statusValue !== 'all' && job.status !== statusValue) {
      return false;
    }

    if (!searchValue) {
      return true;
    }

    const haystack = [job.title, job.company, job.notes, job.source]
      .join(' ')
      .toLowerCase();

    return haystack.includes(searchValue);
  });
}

async function renderJobs() {
  const jobs = await getJobs();
  const filteredJobs = applyFilters(jobs);

  renderStats(jobs);
  jobsRoot.innerHTML = '';
  emptyState.hidden = filteredJobs.length > 0;

  for (const job of filteredJobs) {
    const fragment = template.content.cloneNode(true);
    const card = fragment.querySelector('.job-card');
    const company = fragment.querySelector('.job-card__company');
    const title = fragment.querySelector('.job-card__title');
    const openLink = fragment.querySelector('a');
    const source = fragment.querySelector('.job-card__source');
    const updated = fragment.querySelector('.job-card__updated');
    const status = fragment.querySelector('.job-status');
    const reminder = fragment.querySelector('.job-reminder');
    const notes = fragment.querySelector('.job-notes');
    const saveButton = fragment.querySelector('.save-job');
    const deleteButton = fragment.querySelector('.delete-job');

    company.textContent = job.company;
    title.textContent = job.title;
    openLink.href = job.url;
    source.textContent = job.source;
    updated.textContent = `Updated ${formatDate(job.updatedAt)}`;
    status.innerHTML = renderStatusOptions(job.status);
    reminder.value = job.reminderAt ?? '';
    notes.value = job.notes ?? '';
    card.dataset.jobId = job.id;

    saveButton.addEventListener('click', async () => {
      await updateJob(job.id, {
        status: status.value,
        reminderAt: reminder.value,
        notes: notes.value
      });

      await renderJobs();
    });

    deleteButton.addEventListener('click', async () => {
      await deleteJob(job.id);
      await renderJobs();
    });

    jobsRoot.appendChild(fragment);
  }
}

function hydrateFilters() {
  statusFilter.innerHTML = [
    '<option value="all">All statuses</option>',
    ...STATUSES.map((status) => {
      return `<option value="${status.value}">${status.label}</option>`;
    })
  ].join('');
}

statusFilter.addEventListener('change', renderJobs);
searchInput.addEventListener('input', renderJobs);
refreshButton.addEventListener('click', renderJobs);

hydrateFilters();
renderJobs();

