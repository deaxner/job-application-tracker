import { findJobById, rebuildReminders } from './storage.js';

chrome.runtime.onInstalled.addListener(() => {
  rebuildReminders();
});

chrome.runtime.onStartup.addListener(() => {
  rebuildReminders();
});

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (!alarm.name.startsWith('job-reminder:')) {
    return;
  }

  const jobId = alarm.name.replace('job-reminder:', '');
  const job = await findJobById(jobId);

  if (!job) {
    return;
  }

  await chrome.notifications.create(`job-${job.id}`, {
    type: 'basic',
    iconUrl: chrome.runtime.getURL('assets/icon-128.png'),
    title: `Follow up: ${job.title}`,
    message: `${job.company} is due for a follow-up.`,
    priority: 2
  });
});

chrome.notifications.onClicked.addListener(() => {
  chrome.runtime.openOptionsPage();
});
