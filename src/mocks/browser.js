// src/mocks/browser.js
import { setupWorker } from 'msw'
import { handlers } from './handlers'

// only start MSW in development
export const worker = setupWorker(...handlers)
