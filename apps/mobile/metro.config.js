// Otterly monorepo Metro config.
// Tells Metro to watch the entire monorepo so it can resolve `@otterly/*`
// workspace packages and pick up their changes during dev.
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

// 1. Watch the monorepo root so Metro sees workspace packages
config.watchFolders = [workspaceRoot];

// 2. Resolve modules from both apps/mobile/node_modules and root node_modules
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
];

// 3. Keep hierarchical lookup ON. Bun hoists direct deps into the workspace
// node_modules but leaves transitive deps nested in node_modules/.bun/<pkg>/.
// Disabling hierarchical lookup (the yarn-hoisted-monorepo recipe) makes Metro
// blind to those nested deps, e.g. @expo/metro-runtime's whatwg-fetch, and the
// iOS bundle fails to resolve. Bun dedups to a single physical react in the
// store, so a single React instance is preserved without disabling lookup.

module.exports = config;
