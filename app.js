const RELEASES_API = 'https://api.github.com/repos';
const GITHUB_ORIGIN = 'https://github.com';
const releaseContent = document.getElementById('releaseContent');
const allReleasesLink = document.getElementById('allReleasesLink');
const sourceLink = document.getElementById('sourceLink');
const footerSourceLink = document.getElementById('footerSourceLink');

document.getElementById('currentYear').textContent = new Date().getFullYear();

function isConfiguredRepository(owner, name) {
  const validPart = /^[A-Za-z0-9_.-]+$/;
  return validPart.test(owner) && validPart.test(name) && owner !== 'YOUR_GITHUB_USERNAME';
}

function safeGitHubUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && (url.hostname === 'github.com' || url.hostname === 'objects.githubusercontent.com')
      ? url.href
      : null;
  } catch {
    return null;
  }
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'Latest build';
  return new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(date);
}

function formatSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function createDownloadLink(asset, recommended) {
  const href = safeGitHubUrl(asset.browser_download_url);
  if (!href) return null;

  const link = document.createElement('a');
  link.className = recommended ? 'button button-primary release-download' : 'asset-link';
  link.href = href;
  link.target = '_blank';
  link.rel = 'noreferrer';
  link.textContent = recommended ? 'Download for Windows' : asset.name;
  if (recommended) {
    const arrow = document.createElement('span');
    arrow.setAttribute('aria-hidden', 'true');
    arrow.textContent = '↓';
    link.append(' ', arrow);
  }

  return link;
}

function showMessage(title, detail, actionLabel, actionUrl) {
  releaseContent.replaceChildren();

  const heading = document.createElement('h3');
  heading.className = 'release-title';
  heading.textContent = title;
  const description = document.createElement('p');
  description.className = 'release-description';
  description.textContent = detail;
  releaseContent.append(heading, description);

  const href = safeGitHubUrl(actionUrl);
  if (actionLabel && href) {
    const action = document.createElement('a');
    action.className = 'button button-primary release-download';
    action.href = href;
    action.target = '_blank';
    action.rel = 'noreferrer';
    action.textContent = actionLabel;
    releaseContent.append(action);
  }
}

function renderRelease(release, releasesUrl) {
  const heading = document.createElement('div');
  heading.className = 'release-heading';
  const title = document.createElement('h3');
  title.className = 'release-title';
  title.textContent = release.name || release.tag_name || 'VreinnnVideo';
  const version = document.createElement('span');
  version.className = 'version-pill';
  version.textContent = release.tag_name || 'Release';
  heading.append(title, version);

  const date = document.createElement('p');
  date.className = 'release-description';
  date.textContent = `${release.prerelease ? 'Pre-release' : 'Stable release'} · Published ${formatDate(release.published_at)}`;
  releaseContent.replaceChildren(heading, date);

  const assets = Array.isArray(release.assets) ? release.assets : [];
  const windowsAsset = assets.find(asset => /\.exe$/i.test(asset.name))
    || assets.find(asset => /\.zip$/i.test(asset.name));
  const download = windowsAsset && createDownloadLink(windowsAsset, true);
  if (download) {
    releaseContent.append(download);
    const size = formatSize(windowsAsset.size);
    if (size) {
      const sizeLabel = document.createElement('span');
      sizeLabel.className = 'download-size';
      sizeLabel.textContent = `${windowsAsset.name} · ${size}`;
      releaseContent.append(sizeLabel);
    }
  }

  const otherAssets = assets.filter(asset => !windowsAsset || asset.id !== windowsAsset.id);
  if (otherAssets.length > 0) {
    const assetsList = document.createElement('details');
    assetsList.className = 'other-assets';
    const summary = document.createElement('summary');
    summary.textContent = `Other downloads (${otherAssets.length})`;
    const list = document.createElement('ul');
    for (const asset of otherAssets) {
      const link = createDownloadLink(asset, false);
      if (!link) continue;
      const item = document.createElement('li');
      const size = formatSize(asset.size);
      item.append(link);
      if (size) {
        const sizeLabel = document.createElement('span');
        sizeLabel.textContent = size;
        item.append(sizeLabel);
      }
      list.append(item);
    }
    assetsList.append(summary, list);
    releaseContent.append(assetsList);
  }

  if (!assets.length) {
    const noAssets = document.createElement('p');
    noAssets.className = 'release-description';
    noAssets.textContent = 'No downloadable files are attached to this release yet.';
    releaseContent.append(noAssets);
  }

  const releaseUrl = safeGitHubUrl(release.html_url) || releasesUrl;
  const notesLink = document.createElement('a');
  notesLink.className = 'release-notes';
  notesLink.href = releaseUrl;
  notesLink.target = '_blank';
  notesLink.rel = 'noreferrer';
  notesLink.textContent = 'View release notes on GitHub ↗';
  releaseContent.append(notesLink);
}

async function loadRelease() {
  try {
    const response = await fetch('./site-config.json', { cache: 'no-store' });
    if (!response.ok) throw new Error(`Could not load site-config.json (${response.status}).`);
    const config = await response.json();
    const product = config.product && typeof config.product === 'object' ? config.product : {};
    if (typeof product.name === 'string' && product.name.trim()) {
      document.title = `${product.name.trim()} — Create without limits`;
    }
    const description = document.querySelector('meta[name="description"]');
    if (description && typeof product.description === 'string') {
      description.content = product.description;
    }
    const platform = document.getElementById('platformDescription');
    if (platform && typeof product.platform === 'string') {
      platform.textContent = product.platform;
    }
    const owner = config.repository && config.repository.owner;
    const name = config.repository && config.repository.name;

    if (!isConfiguredRepository(owner || '', name || '')) {
      showMessage(
        'Connect your GitHub repository',
        'Set repository.owner in github/site-config.json to enable release downloads.',
        null,
        null
      );
      return;
    }

    const repoUrl = `${GITHUB_ORIGIN}/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`;
    const releasesUrl = `${repoUrl}/releases`;
    sourceLink.href = repoUrl;
    footerSourceLink.href = repoUrl;
    allReleasesLink.href = releasesUrl;

    const apiUrl = `${RELEASES_API}/${encodeURIComponent(owner)}/${encodeURIComponent(name)}/releases/latest`;
    const releaseResponse = await fetch(apiUrl, {
      headers: { Accept: 'application/vnd.github+json' }
    });

    if (releaseResponse.status === 404) {
      showMessage('No published release yet', 'Once you publish a release on GitHub, its downloads will appear here.', 'View GitHub releases', releasesUrl);
      return;
    }
    if (!releaseResponse.ok) throw new Error(`GitHub Releases returned ${releaseResponse.status}.`);

    renderRelease(await releaseResponse.json(), releasesUrl);
  } catch (error) {
    console.error('Unable to load the latest VreinnnVideo release:', error);
    showMessage('Release information is unavailable', 'You can still visit GitHub to check for downloads and release notes.', 'Open GitHub releases', allReleasesLink.href);
  }
}

loadRelease();
