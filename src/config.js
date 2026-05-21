import 'dotenv/config';

const requiredEnv = [
  'TENANT_ID',
  'BC_ENVIRONMENT',
  'BC_TENANT_DOMAIN',
  'CLIENT_ID',
  'CLIENT_SECRET',
  'SCOPE',
  'COMPANY_NAME'
];

const missing = requiredEnv.filter((key) => !process.env[key]);
if (missing.length) {
  throw new Error(`Faltan variables de entorno requeridas: ${missing.join(', ')}`);
}

export const config = {
  tenantId: process.env.TENANT_ID,
  bcEnvironment: process.env.BC_ENVIRONMENT,
  bcTenantDomain: process.env.BC_TENANT_DOMAIN,
  clientId: process.env.CLIENT_ID,
  clientSecret: process.env.CLIENT_SECRET,
  scope: process.env.SCOPE,
  companyId: process.env.COMPANY_ID,
  companyName: process.env.COMPANY_NAME
};
