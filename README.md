# KimchePumAI — Backend MVP Auto‑Diagnóstico C4A

MVP de API en **Node.js + Express** para cuestionarios de auto‑diagnóstico de ciberseguridad (OWASP ASVS L1 – Web).
Incluye endpoints REST, validación con AJV, scoring, almacenamiento en memoria y exportación de reporte (HTML).
Este repo está pensado para evolucionar hacia Firestore/Mongo sin romper contratos.

---

## 🚀 Quickstart

### Opción A — Local (Node 20 recomendado)
```bash
npm ci
npm run seed      # carga el cuestionario OWASP ASVS L1 (data/questionnaire.json)
npm start         # arranca la API (PORT=3000 por defecto)
```
### Opción B — Docker (evita rate‑limit de Docker Hub)

Asegúrate que Dockerfile.dev usa el mirror de AWS ECR:

`FROM public.ecr.aws/docker/library/node:20-bookworm-slim`

Levanta:
```bash
docker compose -f docker-compose.dev.yml up --build
```
API por defecto en: http://localhost:3000


---

📦 Stack

- Node.js 18+/20+, Express 4+
- AJV (validación JSON)
- Helmet, express-rate-limit, CORS estricto
- Jest + Supertest (pruebas)
- In‑memory store (interfaces listas para migrar a DB)
- PDFKit (opcional en MVP) para exportar PDF (HTML requerido)



---

🧱 Estructura
```
.
├─ data/
│  └─ questionnaire.json           # OWASP ASVS L1 – Web (MVP)
├─ src/
│  ├─ server.js                    # bootstrap express
│  ├─ routes/                      # controladores/routers
│  ├─ middlewares/                 # ajv, cors, rate-limit, helmet
│  ├─ services/                    # scoring, reporting, captchas(mock)
│  └─ store.js                     # in‑memory + interfaz de persistencia
├─ scripts/
│  └─ seed.js                      # carga el cuestionario al store
├─ openapi.yaml
├─ Dockerfile.dev
├─ docker-compose.dev.yml
└─ .github/workflows/mvp.yml       # CI con Actions
```

---

🔐 Configuración

Variables (opcional .env):
```
PORT=3000
CORS_ORIGINS=https://app.c4a.cl,https://localhost:5173
RATE_LIMIT_WINDOW_MIN=15
RATE_LIMIT_MAX=100
```
Seguridad:

- Helmet (HSTS, X-Frame-Options, X-Content-Type-Options, CSP mínima)
- CORS con lista blanca (CORS_ORIGINS)
- Rate‑limit: 100 req / 15 min / IP (por defecto)


Logs: sin PII. Solo assessmentId, endpoint, resultado (ok/error), timestamp.


---

🧪 Scripts
```bash
npm run seed     # carga data/questionnaire.json al store
npm start        # producción/dev simple
npm run dev      # con nodemon (si está configurado)
npm test         # Jest + Supertest (si hay pruebas)
```

---

📜 Endpoints (resumen)

- `GET /api/questionnaires` → `[ { id, name, version } ]`
- `GET /api/questionnaires/:id` → `{ questionnaire, questions[] }`
- `POST /api/assessments` body: `{ questionnaireId }` → `{ assessmentId }`
- `PATCH /api/assessments/:id/answers` body: `{ answers: Answer[] }` → `{ ok: true }`
- `POST /api/assessments/:id/complete` body: `{ recaptchaToken }` → `ResultJSON`
- `GET /api/assessments/:id/score` → `ResultJSON`
- `GET /api/assessments/:id/report` → HTML (y PDF opcional)


OpenAPI: `openapi.yaml`


---

🧮 Scoring (MVP)

Normalización:
- `yes_no`: no=0, sí=1
- `likert_1_5`: 1→0.00, 2→0.25, 3→0.50, 4→0.75, 5→1.00
- `single/multi`: según cobertura/clave definida


`scorePregunta = valor_normalizado(0..1) × weight × factorCriticalidad`
`factorCriticalidad`: L=1.00, M=1.25, H=1.50

`scoreDominio   = Σ scorePregunta / Σ weight`
Madurez global = thresholds:
  - 0.00–0.39 → Inicial
  - 0.40–0.59 → Básico
  - 0.60–0.74 → Intermedio
  - 0.75–0.89 → Avanzado
  - 0.90–1.00 → Óptimo

NIST CSF Tier (MVP):
  - inferido por función (Identify/Protect/Detect/Respond/Recover)
  - usando promedio de dominios relacionados + umbrales configurables.


---

🧩 Esquemas clave

Answer:
```json
{
  "questionId": "Q-OWASP-ASVS-2.1.1",
  "value": 1,
  "evidence": {
    "url": "https://...",
    "fileId": null
  }
}
```
Evidencia:

- `url`: debe ser https:// válido
- `fileId`: string|null (MVP valida solo metadatos)



---

📘 Ejemplos curl

# Lista de cuestionarios
curl -s http://localhost:3000/api/questionnaires

# Crear assessment
curl -s -X POST http://localhost:3000/api/assessments \
  -H "Content-Type: application/json" \
  -d '{"questionnaireId":"QNR-OWASP-ASVS-L1-WEB"}'

# Guardar respuestas parciales
curl -s -X PATCH http://localhost:3000/api/assessments/<ID>/answers \
  -H "Content-Type: application/json" \
  -d '{"answers":[{"questionId":"Q-OWASP-ASVS-2.1.1","value":1}]}'

# Completar y obtener score
curl -s -X POST http://localhost:3000/api/assessments/<ID>/complete \
  -H "Content-Type: application/json" \
  -d '{"recaptchaToken":"mock-ok"}'


---

🧰 Troubleshooting

- `npm ci` lento o bloqueado → usa Docker (public.ecr.aws/...) o GitHub Codespaces.
- Rate‑limit al “pull” → inicia sesión o cambia base a `public.ecr.aws/docker/library/node:20-bookworm-slim`.
- CORS bloquea al frontend → ajusta `CORS_ORIGINS`.
- AJV rechaza payload → compara con `openapi.yaml`.



---

🧭 Roadmap corto

- [ ] Persistencia real (Firestore/Mongo)
- [ ] Adjuntos de evidencia (S3/GCS) + AV
- [ ] Reporte PDF (PDFKit) + branding
- [ ] Niveles/Questionnaires adicionales (CIS, NIST, ISO)
