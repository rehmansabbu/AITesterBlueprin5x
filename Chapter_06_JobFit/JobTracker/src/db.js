import { openDB } from 'idb'

const dbPromise = openDB('job-tracker', 1, {
  upgrade(db) {
    const jobs = db.createObjectStore('jobs', { keyPath: 'id' })
    jobs.createIndex('status', 'status')
    jobs.createIndex('dateApplied', 'dateApplied')
  },
})

export const getJobs = async () => (await dbPromise).getAll('jobs')

export const putJob = async (job) => (await dbPromise).put('jobs', job)

export const deleteJob = async (id) => (await dbPromise).delete('jobs', id)
