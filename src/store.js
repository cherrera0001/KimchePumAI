const { v4: uuidv4 } = require('uuid');

// This object will hold our in-memory database.
const db = {
  /** @type {{ [id: string]: any }} */
  questionnaires: {},
  /** @type {{ [id: string]: { questionnaireId: string, status: 'draft'|'completed', answers: any[], meta: any } }} */
  assessments: {},
  /** @type {{ [assessmentId: string]: any }} */
  results: {}
};

/**
 * Allows the seed script to load/update a questionnaire.
 * @param {any} doc The full questionnaire document from the JSON file.
 */
function upsertQuestionnaire(doc) {
  if (!doc || !doc.questionnaire || !doc.questionnaire.id) {
    throw new Error('Invalid questionnaire document');
  }
  db.questionnaires[doc.questionnaire.id] = doc;
}

/**
 * Lists available questionnaires.
 * @returns {{id: string, name: string, version: string}[]}
 */
function listQuestionnaires() {
  return Object.values(db.questionnaires).map(q => ({
    id: q.questionnaire.id,
    name: q.questionnaire.name,
    version: q.questionnaire.version,
  }));
}

/**
 * Gets a full questionnaire by its ID.
 * @param {string} id
 * @returns {any | null}
 */
function getQuestionnaireById(id) {
  return db.questionnaires[id] || null;
}

/**
 * Creates a new assessment.
 * @param {string} questionnaireId
 * @returns {{assessmentId: string} | null}
 */
function createAssessment(questionnaireId) {
  if (!db.questionnaires[questionnaireId]) {
    return null;
  }
  const assessmentId = uuidv4();
  db.assessments[assessmentId] = {
    questionnaireId,
    status: 'draft',
    answers: [],
    meta: { createdAt: new Date().toISOString() },
  };
  return { assessmentId };
}

/**
 * Gets an assessment by its ID.
 * @param {string} id
 * @returns {any | null}
 */
function getAssessmentById(id) {
    return db.assessments[id] || null;
}

/**
 * Updates an assessment's answers.
 * @param {string} assessmentId
 * @param {any[]} answers
 * @returns {boolean}
 */
function updateAssessmentAnswers(assessmentId, answers) {
    const assessment = getAssessmentById(assessmentId);
    if (!assessment) {
        return false;
    }
    assessment.answers = answers;
    return true;
}

/**
 * Marks an assessment as complete.
 * @param {string} assessmentId
 * @returns {boolean}
 */
function completeAssessment(assessmentId) {
    const assessment = getAssessmentById(assessmentId);
    if (!assessment) {
        return false;
    }
    assessment.status = 'completed';
    return true;
}


/**
 * Stores a result for a completed assessment.
 * @param {string} assessmentId
 * @param {any} resultData
 */
function storeResult(assessmentId, resultData) {
  db.results[assessmentId] = resultData;
}

/**
 * Gets a result by assessment ID.
 * @param {string} assessmentId
 * @returns {any | null}
 */
function getResultByAssessmentId(assessmentId) {
  return db.results[assessmentId] || null;
}


module.exports = {
  db,
  upsertQuestionnaire,
  listQuestionnaires,
  getQuestionnaireById,
  createAssessment,
  getAssessmentById,
  updateAssessmentAnswers,
  completeAssessment,
  storeResult,
  getResultByAssessmentId,
};
