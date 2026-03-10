function parseRepository(repoString) {
  const parts = repoString.split('/');
  if (parts.length !== 2) {
    throw new Error('Repository must be in format: owner/repo');
  }
  return {
    owner: parts[0],
    repo: parts[1]
  };
}

async function createPullRequest(octokit, owner, repo, branch, baseBranch, description, labels, notifyUser) {
  const title = `[${branch.split('/')[0].toUpperCase()}] ${branch.split('/').slice(1).join('/')}`;
  
  let body = description || `Branch: \`${branch}\`\nBase: \`${baseBranch}\``;
  
  if (notifyUser) {
    body += `\n\nCC: @${notifyUser}`;
  }

  const pr = await octokit.rest.pulls.create({
    owner,
    repo,
    title,
    head: branch,
    base: baseBranch,
    body
  });

  // Add labels if provided
  if (labels && labels.length > 0) {
    await octokit.rest.issues.addLabels({
      owner,
      repo,
      issue_number: pr.data.number,
      labels
    });
  }

  return pr.data.html_url;
}

module.exports = {
  parseRepository,
  createPullRequest
};