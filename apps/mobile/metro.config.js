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

// 3. Force single React instance across the workspace (avoids hooks errors)
config.resolver.disableHierarchicalLookup = true;

module.exports = config;
