const NodeCache = require('node-cache');

module.exports = {
  cache: new NodeCache({ stdTTL: 60 }), // 60-second TTL
  DOCTORS_KEY: 'doctors:all',
};
