// Run date tests in America/Santiago unless TZ is explicitly provided so local-vs-UTC bugs surface on UTC CI runners.
module.exports = function globalSetup() {
  process.env.TZ = process.env.TZ || 'America/Santiago';
};
