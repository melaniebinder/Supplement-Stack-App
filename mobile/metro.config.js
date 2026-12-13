// Lets the app import the shared engine and knowledge base from the parent web project
// (../src/engine, ../src/generated/kb.json) without copying them. One engine, one dataset,
// one test suite for web and iOS (D-032).
const path = require("path");
const { getDefaultConfig } = require("expo/metro-config");

const projectRoot = __dirname;
const repoRoot = path.resolve(projectRoot, "..");
const config = getDefaultConfig(projectRoot);

config.watchFolders = [path.join(repoRoot, "src", "engine"), path.join(repoRoot, "src", "generated")];
// The shared engine is dependency-free, so packages always resolve from mobile/node_modules.
config.resolver.nodeModulesPaths = [path.join(projectRoot, "node_modules")];

module.exports = config;
