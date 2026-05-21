import axios from 'axios';
import { getAccessToken } from './auth.js';
import { config } from './config.js';

const odataBaseUrl = `https://api.businesscentral.dynamics.com/v2.0/${config.bcTenantDomain}/${config.bcEnvironment}/ODataV4`;

async function authorizedRequest({ method = 'get', url, data, params }) {
  const token = await getAccessToken();
  const headers = { Authorization: `Bearer ${token}` };

  return axios({ method, url, data, params, headers });
}

function getCompanyOdataPath(companyName) {
  const name = companyName ?? config.companyName;
  if (!name) {
    throw new Error('COMPANY_NAME no está definido; proporcione companyName al invocar el cliente');
  }

  return `${odataBaseUrl}/Company('${encodeURIComponent(name)}')`;
}

export async function fetchInfLanzado({ companyName, query } = {}) {
  const url = `${getCompanyOdataPath(companyName)}/Inf_Lanzado`;
  const { data } = await authorizedRequest({ url, params: query });
  return data.value ?? data;
}

function escapeOdataValue(value) {
  return value.replace(/'/g, "''");
}

export async function findByUpc(upc, { companyName, fields = ['UPC', 'SKU', 'Grupo_Serie'] } = {}) {
  if (!upc) {
    throw new Error('Debe proporcionar un UPC para realizar la búsqueda.');
  }

  const select = fields.join(',');
  const query = {
    $filter: `UPC eq '${escapeOdataValue(upc)}'`,
    $select: select
  };

  const records = await fetchInfLanzado({ companyName, query });
  if (Array.isArray(records)) {
    return records[0] ?? null;
  }

  return records ?? null;
}
