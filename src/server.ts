import { buildApp } from './app.js';
import { env } from './config/index.js';

async function start(): Promise<void> {
  const app = await buildApp();

  const shutdown = async (signal: NodeJS.Signals): Promise<void> => {
    app.log.info({ signal }, 'Shutting down');
    try {
      await app.close();
      process.exit(0);
    } catch (error) {
      app.log.error(error, 'Error during shutdown');
      process.exit(1);
    }
  };

  process.on('SIGINT', () => { void shutdown('SIGINT'); });
  process.on('SIGTERM', () => { void shutdown('SIGTERM'); });

  try {
    const address = await app.listen({ port: env.PORT, host: '0.0.0.0' });

    const INNER = 76; // characters between the two border "║"
    const padRight = (text: string) => text.padEnd(INNER - 2);
    const box = (content: string) => `║ ${padRight(content)} ║`;
    const title = (text: string) => {
      const pad = INNER - 2 - text.length;
      const left = Math.floor(pad / 2);
      const right = pad - left;
      return `║ ${' '.repeat(left)}${text}${' '.repeat(right)} ║`;
    };

    console.log(`
╔${'═'.repeat(INNER)}╗
${title('PCPlus API is running')}
╠${'═'.repeat(INNER)}╣
${box(`Server        : ${address}`)}
${box(`Health        : http://localhost:${env.PORT}/health`)}
${box(`API base      : http://localhost:${env.PORT}/api`)}
${box(`Docs (UI)     : http://localhost:${env.PORT}/api/docs`)}
${box(`Docs (JSON)   : http://localhost:${env.PORT}/api/docs-json`)}
╠${'═'.repeat(INNER)}╣
${box('Modules       : users, products, cpu, gpu, motherboard, ram,')}
${box('                  storage, psu, monitor, case, accessory,')}
${box('                  cart, favorites, reviews, userproducts')}
${box('Auth          : Bearer JWT (Authorization: Bearer <token>)')}
${box('Storage       : RustFS (images at S3_PUBLIC_URL)')}
╚${'═'.repeat(INNER)}╝
`);
  } catch (error) {
    app.log.error(error, 'Failed to start server');
    process.exit(1);
  }
}

await start();
