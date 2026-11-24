import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yaml';
import { naoEncontrado, tratadorErros } from './middleware/errors.js';
import rotas from './routes/index.js';

const raiz = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arquivoOpenapi = path.join(raiz, 'docs', 'openapi.yaml');
const pastaPublica = path.join(raiz, 'public');

// Cria a aplicação Express sem iniciar o servidor (facilita testes externos).
export function criarApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(cors());
  app.use(express.json());

  // API REST
  app.use('/api', rotas);

  // Documentação Swagger (especificação em docs/openapi.yaml)
  const yamlBruto = fs.readFileSync(arquivoOpenapi, 'utf8');
  const especificacao = YAML.parse(yamlBruto);
  app.get('/docs/openapi.yaml', (req, res) => res.type('application/yaml').send(yamlBruto));
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(especificacao, { customSiteTitle: 'Vacina Pet — API' }));

  // Site (arquivos estáticos)
  app.use(express.static(pastaPublica));

  app.use(naoEncontrado);
  app.use(tratadorErros);
  return app;
}
