import express from 'express';
import bodyParser from 'body-parser';

const app = express();
const port = 3000;

// Middleware to parse JSON bodies
// app.use(bodyParser.json());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Sample route
app.get('/', (req, res) => {
  res.send('Action completed successfully!');
});

// Start the server
// app.listen(port, () => {
//   console.log(`Server is running at http://localhost:${port}`);
app.listen(3000).then(() => {
  console.log(`Server is running at http://localhost:3000`);
});

export default app;