# Verificador Business Central

Aplicación Node.js con Express + Pug que valida UPC/SKU consultando la página OData `Inf_Lanzado` en Business Central.

## Requisitos
- Node.js 18+
- Acceso a Azure AD y Business Central con permisos para registrar apps y exponer APIs

## Configuración
1. `npm install`
2. Copia `.env.example` a `.env` y completa las variables.
3. En Azure Portal registra una App y asigna permisos `Dynamics 365 Business Central` → `Automation.ReadWrite.All` (u otros necesarios) y otorga admin consent.
4. En Business Central agrega la App en **Azure Active Directory Applications** y asígnale permisos a las tablas requeridas.

## Variables de entorno
- `TENANT_ID`: ID del directorio de Azure AD.
- `BC_ENVIRONMENT`: por ejemplo `Production` o `Sandbox`.
- `BC_TENANT_DOMAIN`: dominio del tenant usado en Business Central (ej. `contoso.onmicrosoft.com`).
- `CLIENT_ID` / `CLIENT_SECRET`: credenciales de la App registrada.
- `SCOPE`: normalmente `https://api.businesscentral.dynamics.com/.default`.
- `COMPANY_ID`: GUID de la compañía (opcional, útil si quieres seguir usando otras APIs).
- `COMPANY_NAME`: nombre legible de la compañía exactamente como aparece en Business Central (ej. `ARENA CONTINENTAL`).

## Uso
```bash
npm start
```
1. Abre `http://localhost:3000` (o el puerto definido en `PORT`).
2. Ingresa el UPC a validar y presiona **Buscar**: la aplicación consulta Business Central pero no expone los datos en pantalla, únicamente guarda el UPC obtenido para la siguiente etapa.
3. Captura el SKU manualmente y usa **Comparar**; el valor escrito se contrasta con el SKU que devolvió la API. Si coincide, la pantalla se vuelve verde con “VALIDO”; si no, se torna roja con “ERROR” y después de 5 s vuelve al formulario inicial.

### Adaptar a otras entidades
- `fetchInfLanzado` y `findByUpc` en `src/bcClient.js` muestran cómo construir rutas OData y aplicar filtros `$filter`/`$select`. Duplica la lógica para apuntar a otras páginas o tablas personalizadas después de `Company('{...}')/`.
- Modifica `views/index.pug` y las rutas en `src/index.js` si necesitas pasos adicionales o mostrar más campos.

## Errores comunes
- `Faltan variables de entorno`: revisa tu `.env`.
- `401 Unauthorized`: verifica credenciales, permisos y que la App tenga acceso en Business Central.
- `429 Too Many Requests`: aplica backoff si harás muchas llamadas.
