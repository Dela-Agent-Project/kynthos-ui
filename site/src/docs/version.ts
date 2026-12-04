// 文档版本单一来源：包版本就是文档版本，避免站点与 tarball 漂移。
import packageJson from '../../../packages/kynthos/package.json';

export const DOCS_VERSION: string = packageJson.version;
