const PROTECTION_CONFIG = {
  basic: {
    required_status_checks: null,
    enforce_admins: false,
    required_pull_request_reviews: null,
    restrictions: null,
    allow_force_pushes: false,
    allow_deletions: false,
    required_conversation_resolution: false,
    require_code_owner_reviews: false
  },
  
  strict: {
    required_status_checks: {
      strict: true,
      contexts: []
    },
    enforce_admins: true,
    required_pull_request_reviews: {
      required_approving_review_count: 1,
      dismiss_stale_reviews: true,
      require_code_owner_reviews: false,
      require_last_push_approval: false
    },
    restrictions: null,
    allow_force_pushes: false,
    allow_deletions: false,
    required_conversation_resolution: false
  },
  
  development: {
    required_status_checks: null,
    enforce_admins: false,
    required_pull_request_reviews: null,
    restrictions: null,
    allow_force_pushes: true,
    allow_deletions: true,
    required_conversation_resolution: false
  }
};

async function applyProtection(octokit, owner, repo, branch, level) {
  if (level === 'none') {
    return { success: true, message: 'No protection applied' };
  }

  const config = PROTECTION_CONFIG[level];
  if (!config) {
    throw new Error(`Invalid protection level: ${level}`);
  }

  try {
    await octokit.rest.repos.updateBranchProtection({
      owner,
      repo,
      branch,
      ...config
    });

    return {
      success: true,
      level,
      message: `Branch protected with '${level}' configuration`
    };
  } catch (error) {
    throw new Error(`Failed to apply ${level} protection: ${error.message}`);
  }
}

async function removeProtection(octokit, owner, repo, branch) {
  try {
    await octokit.rest.repos.deleteBranchProtection({
      owner,
      repo,
      branch
    });
    return { success: true, message: 'Protection removed' };
  } catch (error) {
    throw new Error(`Failed to remove protection: ${error.message}`);
  }
}

module.exports = {
  applyProtection,
  removeProtection,
  PROTECTION_CONFIG
};