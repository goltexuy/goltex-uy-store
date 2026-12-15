# Guía de desarrollo y mantenimiento

## Requisitos y gestor de paquetes

- **Node.js**: 20.9 o superior.
- **Gestor de paquetes**: `pnpm` (`pnpm-lock.yaml` y `pnpm-workspace.yaml`). No usar `npm` ni `bun` para instalar o actualizar dependencias.

### Comandos principales

| Comando | Descripción |
| --- | --- |
| `pnpm install` | Instala dependencias según `pnpm-lock.yaml`. |
| `pnpm update` | Actualiza dependencias respetando las políticas de `pnpm-workspace.yaml`. |
| `pnpm dev` | Inicia Next.js dev con Turbopack (`-p 3000 -H 0.0.0.0`) y telemetría deshabilitada. |
| `pnpm lint` | Ejecuta verificación de tipos TypeScript (`tsc --noEmit`). |
| `pnpm build` | Genera el build de producción de Next.js. |
| `pnpm start` | Inicia el servidor de producción en el puerto `3000`. |
| `pnpm clean` | Elimina `.next`, `dist` y `server.js`. |

---

## Configuración de `pnpm` y Antigravity

- **Personalizaciones en el repositorio**:
  - [AGENTS.md](../AGENTS.md) define las reglas globales del proyecto para agentes.
  - `.agents/skills/` contiene las skills del workspace (por ejemplo, [goltex-dev-workflow](../.agents/skills/goltex-dev-workflow/SKILL.md)).
- **Sincronización de skills en `pnpm-workspace.yaml`**: `skills.dirs` está restringido únicamente a `.agents/skills` (y `.agents/skills/.gitignore` ignora `/dotenv` y `/dotenvx`) para evitar carpetas duplicadas de otros clientes.
- **Store de `pnpm` en Windows (`D:\`)**: Si el proyecto está en `D:\` y el store por defecto en `C:\`, configurá el store local en la misma unidad para habilitar hard links:
  ```powershell
  pnpm config set store-dir D:\.pnpm-store\v11
  ```

---

## Convenciones técnicas

- **Imágenes**: `next.config.ts` define `images.unoptimized: true`. Mantené los assets públicos bajo `public/` y los recursos internos bajo `src/assets/`.
- **Hidratación SSR**: Todo estado persistido en `localStorage` debe usar `useLocalStorage` (`src/hooks/useLocalStorage.ts`) para evitar discrepancias entre el HTML del servidor y el cliente.
- **TypeScript**: `pnpm lint` (`tsc --noEmit`) debe finalizar sin errores antes de cerrar cualquier cambio.
- **Variables de entorno**: Usá [`.env.example`](../.env.example) como plantilla para `.env` local (nunca subas `.env` al repositorio).
