const VALID_PREFIXES = ['feature', 'bugfix', 'hotfix', 'release', 'docs', 'refactor', 'test', 'chore'];
const BRANCH_NAME_REGEX = /^[a-z0-9\-\/]+$/;

function validateInputs(inputs) {
  const errors = [];

  if (!inputs.repository || !/^[a-zA-Z0-9\-_]+\/[a-zA-Z0-9\-_]+$/.test(inputs.repository)) {
    errors.push('Repository must be in format: owner/repo');
  }

  if (!inputs.branch_name || inputs.branch_name.trim() === '') {
    errors.push('Branch name is required');
  }

  if (!inputs.base_branch || inputs.base_branch.trim() === '') {
    errors.push('Base branch is required');
  }

  const validLevels = ['basic', 'strict', 'development', 'none'];
  if (!validLevels.includes(inputs.protection_level)) {
    errors.push(`Protection level must be one of: ${validLevels.join(', ')}`);
  }

  return {
    valid: errors.length === 0,
    errors
  };
}

function validateConvention(branchName) {
  // Check for valid characters
  if (!BRANCH_NAME_REGEX.test(branchName)) {
    return {
      valid: false,
      message: 'Branch name must contain only lowercase letters, numbers, hyphens, and forward slashes'
    };
  }

  // Check for prefix
  const parts = branchName.split('/');
  if (parts.length < 2) {
    return {
      valid: false,
      message: `Branch must follow convention: prefix/description (e.g., feature/login-page). Valid prefixes: ${VALID_PREFIXES.join(', ')}`
    };
  }

  const prefix = parts[0];
  if (!VALID_PREFIXES.includes(prefix)) {
    return {
      valid: false,
      message: `Invalid prefix '${prefix}'. Valid prefixes: ${VALID_PREFIXES.join(', ')}`
    };
  }

  const description = parts.slice(1).join('/');
  if (!description || description === '') {
    return {
      valid: false,
      message: 'Branch name must have a description after the prefix'
    };
  }

  if (description.includes('--')) {
    return {
      valid: false,
      message: 'Branch name cannot contain consecutive hyphens'
    };
  }

  return {
    valid: true,
    prefix,
    message: 'Branch naming convention is valid'
  };
}

module.exports = {
  validateInputs,
  validateConvention
};