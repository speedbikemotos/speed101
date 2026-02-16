// Remove better-sqlite3 dependency entirely
module.exports = {
  hooks: {
    readPackage(pkg) {
      if (pkg.name === 'rest-express' || !pkg.name) {
        // Remove better-sqlite3 if it somehow sneaks in
        if (pkg.dependencies && pkg.dependencies['better-sqlite3']) {
          delete pkg.dependencies['better-sqlite3'];
        }
      }
      return pkg;
    },
  },
};
