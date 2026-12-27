/**
 * bounty-guard: Core verification engine for bounty deliverables.
 * Validates PR artifacts, test coverage, dependency cleanliness, and offline safety.
 */

function validateDeliverableManifest(manifest) {
  const errors = [];
  if (!manifest || typeof manifest !== 'object') {
    return { valid: false, errors: ['Manifest must be a non-null object'] };
  }

  const requiredFields = ['bounty_id', 'title', 'target_repo', 'author_handle', 'deliverables'];
  for (const field of requiredFields) {
    if (!manifest[field]) {
      errors.push(`Missing required field: ${field}`);
    }
  }

  if (manifest.deliverables && !Array.isArray(manifest.deliverables)) {
    errors.push('deliverables must be an array');
  } else if (manifest.deliverables) {
    if (manifest.deliverables.length === 0) {
      errors.push('At least one deliverable must be specified');
    }
    manifest.deliverables.forEach((d, idx) => {
      if (!d.path || typeof d.path !== 'string') {
        errors.push(`Deliverable ${idx}: path is required`);
      }
      if (!d.kind || !['code', 'test', 'doc', 'dataset'].includes(d.kind)) {
        errors.push(`Deliverable ${idx}: kind must be code, test, doc, or dataset`);
      }
      if (typeof d.sha256 !== 'string' || d.sha256.length !== 64) {
        errors.push(`Deliverable ${idx}: sha256 checksum required (64 hex chars)`);
      }
    });
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

function verifyOfflineSafety(codeString) {
  const dangerousPatterns = [
    /\beval\s*\(/,
    /\bFunction\s*\([^)]*\)\s*\(/,
    /\bwindow\.fetch\s*\(/,
    /\bXMLHttpRequest\s*\(/,
    /\bnavigator\.sendBeacon\s*\(/,
    /\bWebSocket\s*\(/
  ];

  const violations = [];
  for (const pattern of dangerousPatterns) {
    if (pattern.test(codeString)) {
      violations.push(`Pattern detected: ${pattern.toString()}`);
    }
  }

  return {
    safe: violations.length === 0,
    violations
  };
}

function computeVerificationScore(results) {
  let score = 100;
  if (!results.manifestValid) score -= 40;
  if (!results.testsPassed) score -= 30;
  if (!results.offlineSafe) score -= 30;
  return Math.max(0, score);
}

module.exports = {
  validateDeliverableManifest,
  verifyOfflineSafety,
  computeVerificationScore
};
