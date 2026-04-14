export const STATUSES = [
  { value: 'saved', label: 'Saved' },
  { value: 'applied', label: 'Applied' },
  { value: 'interview', label: 'Interview' },
  { value: 'offer', label: 'Offer' },
  { value: 'rejected', label: 'Rejected' }
];

const STORAGE_KEY = 'jobApplications';

function generateId() {
  return `job_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function toHostLabel(url) {
  try {
    const hostname = new URL(url).hostname.replace(/^www\./, '');
    return hostname;
  } catch (error) {
    return 'Unknown source';
  }
}

export function guessJobDetails(tab = {}) {
  const rawTitle = tab.title ?? '';
  const url = tab.url ?? '';
  const source = toHostLabel(url);
  const separators = [' | ', ' - ', ' at ', ' @ '];
  let title = rawTitle.trim();
  let company = '';

  for (const separator of separators) {
    if (rawTitle.includes(separator)) {
      const [left, right] = rawTitle.split(separator);
      title = left.trim();
      company = right.trim();
      break;
    }
  }

  return {
    title,
    company,
    url,
    source
  };
}

export async function getJobs() {
  const stored = await chrome.storage.local.get(STORAGE_KEY);
  const jobs = stored[STORAGE_KEY] ?? [];

  return [...jobs].sort((left, right) => {
    return new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime();
  });
}

export async function saveJobs(jobs) {
  await chrome.storage.local.set({ [STORAGE_KEY]: jobs });
}

export async function upsertJob(input) {
  const jobs = await getJobs();
  const now = new Date().toISOString();
  const existing = jobs.find((job) => job.url === input.url);
  const baseJob = existing ?? {
    id: generateId(),
    createdAt: now
  };
  const nextJob = {
    ...baseJob,
    ...input,
    title: input.title?.trim() || 'Untitled role',
    company: input.company?.trim() || 'Unknown company',
    source: input.source?.trim() || toHostLabel(input.url),
    notes: input.notes?.trim() || '',
    reminderAt: input.reminderAt || '',
    updatedAt: now
  };
  const nextJobs = existing
    ? jobs.map((job) => (job.id === existing.id ? nextJob : job))
    : [nextJob, ...jobs];

  await saveJobs(nextJobs);
  await syncReminder(nextJob);

  return nextJob;
}

export async function updateJob(jobId, updates) {
  const jobs = await getJobs();
  let nextJob = null;
  const nextJobs = jobs.map((job) => {
    if (job.id !== jobId) {
      return job;
    }

    nextJob = {
      ...job,
      ...updates,
      notes: updates.notes !== undefined ? updates.notes.trim() : job.notes,
      updatedAt: new Date().toISOString()
    };

    return nextJob;
  });

  if (!nextJob) {
    return null;
  }

  await saveJobs(nextJobs);
  await syncReminder(nextJob);

  return nextJob;
}

export async function deleteJob(jobId) {
  const jobs = await getJobs();
  const target = jobs.find((job) => job.id === jobId);
  const nextJobs = jobs.filter((job) => job.id !== jobId);

  await saveJobs(nextJobs);

  if (target) {
    await chrome.alarms.clear(alarmNameFor(target.id));
  }
}

export function alarmNameFor(jobId) {
  return `job-reminder:${jobId}`;
}

export async function syncReminder(job) {
  const alarmName = alarmNameFor(job.id);
  await chrome.alarms.clear(alarmName);

  if (!job.reminderAt) {
    return;
  }

  const reminderTimestamp = new Date(job.reminderAt).getTime();

  if (Number.isNaN(reminderTimestamp) || reminderTimestamp <= Date.now()) {
    return;
  }

  await chrome.alarms.create(alarmName, {
    when: reminderTimestamp
  });
}

export async function rebuildReminders() {
  const jobs = await getJobs();

  for (const job of jobs) {
    await syncReminder(job);
  }
}

export async function findJobById(jobId) {
  const jobs = await getJobs();
  return jobs.find((job) => job.id === jobId) ?? null;
}

