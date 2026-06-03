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
// iOS bundle fails to resolve.

// 4. Force a SINGLE react / react-native instance from the app's node_modules.
// The @otterly/design-system package declares react in devDependencies, so Bun
// gives it its own copy. That was harmless until the package's components started
// calling hooks (useTheme) — two React copies means two hook dispatchers, which
// throws "Invalid hook call". Pin the bare specifiers to the app copy.
const singletons = ['react', 'react-native'];
const defaultResolveRequest = config.resolver.resolveRequest;
config.resolver.resolveRequest = (context, moduleName, platform) => {
  const pkg = moduleName.split('/')[0];
  if (singletons.includes(pkg)) {
    return context.resolveRequest(
      { ...context, originModulePath: path.join(projectRoot, 'node_modules', '__singleton__.js') },
      moduleName,
      platform,
    );
  }
  return (defaultResolveRequest ?? context.resolveRequest)(context, moduleName, platform);
};

module.exports = config;
