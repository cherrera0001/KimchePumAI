// scripts/seed.js
/* eslint-disable no-console */
const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, '..', 'data', 'questionnaire.json');

function assertQuestionnaireShape(doc) {
  if (!doc || typeof doc !== 'object') throw new Error('JSON inválido');
  if (!doc.questionnaire || !Array.isArray(doc.questions)) {
    throw new Error('Estructura esperada: { questionnaire, questions[] }');
  }
  const { questionnaire } = doc;
  if (!questionnaire.id || !questionnaire.name || !questionnaire.version) {
    throw new Error('questionnaire.id/name/version son requeridos');
  }
}

async function main() {
  console.log('>> Seed: leyendo', DATA_PATH);
  const raw = fs.readFileSync(DATA_PATH, 'utf8');
  const doc = JSON.parse(raw);
  assertQuestionnaireShape(doc);

  // Carga dinámica del store (no ejecuta el servidor)
  const store = require('../src/store');

  // Ruta A: API idiomática si existe
  if (typeof store.upsertQuestionnaire === 'function') {
    store.upsertQuestionnaire(doc);
    console.log(`>> OK: upsertQuestionnaire(${doc.questionnaire.id})`);
  }
  // Ruta B: acceso directo si el store expone db.questionnaires
  else if (store.db && store.db.questionnaires) {
    store.db.questionnaires[doc.questionnaire.id] = doc;
    console.log(`>> OK: db.questionnaires["${doc.questionnaire.id}"] cargado`);
  } else {
    throw new Error(
      'store no expone upsertQuestionnaire ni db.questionnaires; ajusta src/store.js'
    );
  }

  console.log('>> Seed completado.');
}

main().catch((err) => {
  console.error('Seed falló:', err.message);
  process.exit(1);
});
