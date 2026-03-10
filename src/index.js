const core = require('@actions/core');
const github = require('@actions/github');
const validateBranch = require('./validate-branch');
const protectBranch = require('./protect-branch');
const { parseRepository, createPullRequest } = require('./utils');

async function run() {
  try {
    // ============ INPUT PARSING ============
    const inputs = {
      repository: core.getInput('repository'),
      branch_name: core.getInput('branch_name'),
      base_branch: core.getInput('base_branch') || 'main',
      protection_level: core.getInput('protection_level') || 'basic',
      validate_convention: core.getBooleanInput('validate_convention'),
      create_pr: core.getBooleanInput('create_pr'),
      description: core.getInput('description'),
      labels: core.getInput('labels')?.split(',').map(l => l.trim()) || [],
      notify_user: core.getInput('notify_user'),
      auto_unprotect_days: parseInt(core.getInput('auto_unprotect_days')) || 0
    };

    core.info('🚀 Starting branch creation workflow...');
    core.info(`📦 Repository: ${inputs.repository}`);
    core.info(`🌿 Branch: ${inputs.branch_name}`);
    core.info(`📌 Base: ${inputs.base_branch}`);

    // ============ VALIDATION ============
    core.info('✅ Validating inputs...');
    
    const validation = validateBranch.validateInputs(inputs);
    if (!validation.valid) {
      throw new Error(`❌ Validation failed: ${validation.errors.join(', ')}`);
    }

    if (inputs.validate_convention) {
      const convention = validateBranch.validateConvention(inputs.branch_name);
      if (!convention.valid) {
        throw new Error(`❌ Branch naming convention invalid: ${convention.message}`);
      }
      core.info(`✓ Branch naming convention valid: ${convention.prefix}`);
    }

    // ============ REPOSITORY ACCESS ============
    const { owner, repo } = parseRepository(inputs.repository);
    const octokit = github.getOctokit(core.getInput('github_token') || process.env.GITHUB_TOKEN);

    core.info(`🔐 Authenticating with GitHub API...`);

    // ============ BASE BRANCH CHECK ============
    core.info(`🔍 Verifying base branch exists: ${inputs.base_branch}`);
    try {
      await octokit.rest.repos.getBranch({
        owner,
        repo,
        branch: inputs.base_branch
      });
      core.info(`✓ Base branch found`);
    } catch (error) {
      throw new Error(`❌ Base branch '${inputs.base_branch}' not found in ${inputs.repository}`);
    }

    // ============ DUPLICATE CHECK ============
    core.info(`🔍 Checking if branch already exists...`);
    try {
      await octokit.rest.repos.getBranch({
        owner,
        repo,
        branch: inputs.branch_name
      });
      throw new Error(`❌ Branch '${inputs.branch_name}' already exists`);
    } catch (error) {
      if (error.status !== 404) {
        throw error;
      }
      core.info(`✓ Branch does not exist (ready to create)`);
    }

    // ============ CREATE BRANCH ============
    core.info(`🔀 Creating branch from '${inputs.base_branch}'...`);
    
    const baseRef = await octokit.rest.repos.getBranch({
      owner,
      repo,
      branch: inputs.base_branch
    });

    const branchRef = await octokit.rest.git.createRef({
      owner,
      repo,
      ref: `refs/heads/${inputs.branch_name}`,
      sha: baseRef.data.commit.sha
    });

    const branch_url = `https://github.com/${owner}/${repo}/tree/${inputs.branch_name}`;
    core.info(`✅ Branch created successfully: ${branch_url}`);

    // ============ BRANCH PROTECTION ============
    let protection_status = 'not_applied';
    
    if (inputs.protection_level !== 'none') {
      core.info(`🛡️  Applying ${inputs.protection_level} protection...`);
      try {
        await protectBranch.applyProtection(
          octokit,
          owner,
          repo,
          inputs.branch_name,
          inputs.protection_level
        );
        protection_status = 'applied';
        core.info(`✅ Protection applied: ${inputs.protection_level}`);
      } catch (error) {
        core.warning(`⚠️  Could not apply protection: ${error.message}`);
        protection_status = 'failed';
      }
    }

    // ============ CREATE PULL REQUEST ============
    let pr_url = '';
    
    if (inputs.create_pr) {
      core.info(`���� Creating pull request...`);
      try {
        pr_url = await createPullRequest(
          octokit,
          owner,
          repo,
          inputs.branch_name,
          inputs.base_branch,
          inputs.description,
          inputs.labels,
          inputs.notify_user
        );
        core.info(`✅ PR created: ${pr_url}`);
      } catch (error) {
        core.warning(`⚠️  Could not create PR: ${error.message}`);
      }
    }

    // ============ SET OUTPUTS ============
    core.setOutput('branch_url', branch_url);
    core.setOutput('pr_url', pr_url);
    core.setOutput('protection_status', protection_status);
    core.setOutput('message', `✅ Branch '${inputs.branch_name}' created successfully`);

    core.info('');
    core.info('═══════════════════════════════════════');
    core.info('✨ WORKFLOW COMPLETED SUCCESSFULLY');
    core.info('═══════════════════════════════════════');
    core.info(`Branch URL: ${branch_url}`);
    if (pr_url) core.info(`PR URL: ${pr_url}`);
    core.info(`Protection: ${protection_status}`);
    core.info('═══════════════════════════════════════');

  } catch (error) {
    core.setFailed(`❌ Error: ${error.message}`);
    process.exit(1);
  }
}

run();