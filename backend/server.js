const app = require('./app');
const dotenv = require('dotenv');
dotenv.config();
const PORT = process.env.PORT || 4000;

// set a token version on each server start so old tokens become invalid after restart
global.TOKEN_VERSION = Date.now();
console.log('Server token version:', global.TOKEN_VERSION);

app.listen(PORT, () => {
  console.log(`FocusFlick backend running on http://localhost:${PORT}`);
});