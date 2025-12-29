import { rm } from 'fs/promises';
import { join } from 'path';

// Remove the test database file before running the tests
global.beforeAll(async () => {
  try {
    await rm(join(__dirname, '..', 'test.sqlite'));
  } catch (err) {}
});
