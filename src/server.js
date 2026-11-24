import { criarApp } from './app.js';
import { config } from './config.js';
import { popularDb } from './seed.js';
import { hoje, isDataValida } from './services/datas.js';

if (config.hojeFixo && !isDataValida(config.hojeFixo)) {
  console.error('APP_TODAY inválida. Use o formato AAAA-MM-DD (ex.: 2026-11-18).');
  process.exit(1);
}

popularDb();

const app = criarApp();
app.listen(config.port, () => {
  const base = `http://localhost:${config.port}`;
  console.log('Vacina Pet no ar!');
  console.log(`  Site ........ ${base}/`);
  console.log(`  API ......... ${base}/api`);
  console.log(`  Swagger ..... ${base}/docs`);
  console.log(`  Health ...... ${base}/api/health`);
  console.log(`  Data de hoje: ${hoje()}${config.hojeFixo ? ' (fixada por APP_TODAY)' : ''}`);
});
