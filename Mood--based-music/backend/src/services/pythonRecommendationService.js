const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const logger = require('../config/logger');

const SCRIPT_PATH = path.resolve(__dirname, '../../../ai_ml/recommend.py');

const getPythonCandidates = () => {
  const candidates = [];

  if (process.env.PYTHON_EXECUTABLE) {
    candidates.push(process.env.PYTHON_EXECUTABLE);
  }

  const workspaceVenvPython = path.resolve(__dirname, '../../../../.venv/Scripts/python.exe');
  if (fs.existsSync(workspaceVenvPython)) {
    candidates.push(workspaceVenvPython);
  }

  candidates.push('python');
  candidates.push('py');

  return candidates;
};

const runPythonScript = (payload) => {
  if (!fs.existsSync(SCRIPT_PATH)) {
    throw new Error(`Python recommendation script not found: ${SCRIPT_PATH}`);
  }

  const input = JSON.stringify(payload || {});
  const candidates = getPythonCandidates();
  let lastError = null;

  for (const pythonCommand of candidates) {
    const result = spawnSync(pythonCommand, [SCRIPT_PATH], {
      input,
      encoding: 'utf8',
      timeout: 30000,
      maxBuffer: 10 * 1024 * 1024,
    });

    if (result.error) {
      lastError = result.error;
      continue;
    }

    if (result.status !== 0) {
      lastError = new Error((result.stderr || '').trim() || `Python exited with code ${result.status}`);
      continue;
    }

    try {
      return JSON.parse((result.stdout || '').trim());
    } catch (parseError) {
      lastError = parseError;
    }
  }

  if (lastError) {
    logger.warn(`⚠️ Python recommendation bridge failed: ${lastError.message}`);
  }

  return null;
};

const getMlRecommendations = async (payload) => runPythonScript(payload);

module.exports = {
  getMlRecommendations,
};