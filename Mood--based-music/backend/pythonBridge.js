// Minimal pythonBridge for recommend.py
const { spawn } = require('child_process');
const path = require('path');

function recommendPython(payload) {
  return new Promise((resolve, reject) => {
    const pyPath = path.resolve(__dirname, '../ai_ml/recommend.py');
    const py = spawn('python3', [pyPath, JSON.stringify(payload)], { stdio: ['ignore', 'pipe', 'pipe'] });
    let data = '';
    let err = '';
    let settled = false;
    const timeout = setTimeout(() => {
      if (!settled) {
        settled = true;
        py.kill('SIGKILL');
        reject('Python recommend.py timed out');
      }
    }, 15000); // 15s timeout

    py.stdout.on('data', chunk => { data += chunk; });
    py.stderr.on('data', chunk => { err += chunk; });

    py.on('error', (e) => {
      if (!settled) {
        settled = true;
        clearTimeout(timeout);
        reject(`Failed to start python3: ${e.message}`);
      }
    });

    py.on('close', code => {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      if (code !== 0 || err) {
        reject(err || `Python exited with code ${code}`);
      } else {
        try {
          // Only parse after process close
          resolve(JSON.parse(data));
        } catch (e) {
          reject('Invalid JSON from recommend.py');
        }
      }
    });
  });
}

module.exports = { recommendPython };
