/**
 * hanziEvents.js — Zero-Dependency Event Constants for Hanzi Writing Studio Bridge
 * Kept separate from hanziWritingCatalog.js so App.jsx does NOT pull the 1.25 MB
 * Chinese dictionary chunk into the initial boot bundle.
 */
export const OPEN_HANZI_WRITING_EVENT = 'kids-open-hanzi-writing';
export const PENDING_HANZI_WRITE_KEY = 'kids_pending_hanzi_write_v16';
