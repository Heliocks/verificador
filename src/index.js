import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { findByUpc } from './bcClient.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const viewsPath = path.join(__dirname, '..', 'views');

const app = express();
const PORT = process.env.PORT ?? 3000;

app.set('view engine', 'pug');
app.set('views', viewsPath);
app.use(express.urlencoded({ extended: true }));

function renderHome(
  res,
  { lastUpc = '', error = null, retrievedUpc = '', expectedSku = '', storedGroup = '', stage = 'lookup' } = {}
) {
  res.render('index', {
    lastUpc,
    error,
    retrievedUpc,
    expectedSku,
    storedGroup,
    stage
  });
}

app.get('/', (req, res) => {
  renderHome(res);
});

app.post('/lookup', async (req, res) => {
  const upc = req.body.upc?.trim();
  if (!upc) {
    return renderHome(res, {
      error: 'Ingresa un UPC válido antes de buscar.'
    });
  }

  try {
    const record = await findByUpc(upc);
    if (!record) {
      return renderHome(res, {
        lastUpc: upc,
        error: 'No se encontró información para ese UPC.'
      });
    }

    const upcFromApi = record?.UPC ?? '';
    const skuFromApi = record?.SKU ?? '';
    const groupFromApi = record?.Grupo_Serie ?? record?.['Grupo_Serie'] ?? '';

    return renderHome(res, {
      lastUpc: upc,
      retrievedUpc: upcFromApi,
      expectedSku: skuFromApi,
      storedGroup: groupFromApi,
      stage: 'compare'
    });
  } catch (error) {
    console.error('Error consultando Business Central', error.response?.data ?? error.message);
    return renderHome(res, {
      lastUpc: upc,
      error: 'Ocurrió un error consultando Business Central. Revisa los logs para más detalle.'
    });
  }
});

app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});
