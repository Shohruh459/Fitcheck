// GitHub Pages manzili /Fitcheck ostida ochiladi; Android yig'ilishiga ta'sir qilmaydi
module.exports = ({ config }) =>
  process.env.WEB_BASE ? { ...config, experiments: { ...config.experiments, baseUrl: process.env.WEB_BASE } } : config;
