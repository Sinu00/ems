// Load test settings (separate database) before any app code reads the environment.
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(__dirname, '..', '.env.test'), override: true });
