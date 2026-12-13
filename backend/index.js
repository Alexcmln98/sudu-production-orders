require('dotenv').config({ quiet: true });   // 1. load settings FIRST
const app = require('./app');               // 2. then build the app

const port = process.env.PORT || 3000;      // 3. then start it
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});