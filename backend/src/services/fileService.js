const fs = require('fs');
const path = require('path');

const deleteFile = async (filePath) => {
  if (!filePath) throw new Error('File path is required');
  const uploadRoot = path.resolve(__dirname, '..', '..', 'uploads');
  const normalizedPath = filePath.replace(/\\/g, '/');
  if (!normalizedPath.startsWith('/uploads/')) {
    throw new Error('File delete rejected: path is outside uploads');
  }

  const relativePath = normalizedPath.slice('/uploads/'.length).split('/');
  const fullPath = path.resolve(uploadRoot, ...relativePath);
  if (!fullPath.startsWith(`${uploadRoot}${path.sep}`)) {
    throw new Error('File delete rejected: path is outside uploads');
  }

  try {
    await fs.promises.unlink(fullPath);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
};

module.exports = { deleteFile };
