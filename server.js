import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { connectDB } from './src/config/db.js';
import errorHandler from './src/middlewares/errorHandler.js';
import notFound from './src/middlewares/notFound.js';
import authRoute from './src/routes/auth.route.js';
import incidentRoute from './src/routes/incident.route.js';
import commentRoutes from './src/routes/comment.route.js';
import commentDeleteRoutes from './src/routes/comment.delete.route.js';
import escalationRoutes from './src/routes/escalation.route.js';
import escalationActionRoutes from './src/routes/escalation.action.route.js';
import auditRoutes from './src/routes/audit.route.js';
import { globalLimiter } from './src/middlewares/rateLimiter.js';
import sanitize from './src/middlewares/sanitize.js';



dotenv.config();

const app = express();

app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());
app.use(globalLimiter);
app.use(sanitize);



const PORT = process.env.PORT || 3000;


app.use('/api/v1/auth', authRoute);
app.use('/api/v1/incidents', incidentRoute);
app.use('/api/v1/incidents/:id/comments', commentRoutes);
app.use('/api/v1/comments', commentDeleteRoutes);
app.use('/api/v1/incidents/:id/escalations', escalationRoutes);
app.use('/api/v1/escalations', escalationActionRoutes);
app.use('/api/v1/audit-logs', auditRoutes);


app.use(notFound);
app.use(errorHandler);

connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});


export default app;