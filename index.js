
import dotenv from 'dotenv';
import express from 'express';
import cookieParser from 'cookie-parser';
import connectDB from './db/db.js';
import userRouter from './route/user.js';
import pageRouter from './route/pages.js';
import taskRouter from './route/tasks.js';

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

app.set('view engine', 'ejs');
app.set('views', './views');
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static('./public'));

// Connect MongoDB
connectDB();

app.get('/', (req, res) => {
  res.redirect(req.cookies.auth_token ? '/dashboard' : '/login');
});

app.use(pageRouter);
app.use(taskRouter);
app.use(userRouter);

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
