const app = require('./app');
const { env, assertRequiredEnv } = require('./config/env');
const prisma = require('./config/prisma');

async function startServer() {
  assertRequiredEnv();
  await prisma.$connect();

  const server = app.listen(env.PORT, () => {
    console.log(`TalentGrid API listening on http://localhost:${env.PORT}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

startServer().catch((err) => {
  console.error('Failed to start TalentGrid API:', err.message);
  process.exit(1);
});
