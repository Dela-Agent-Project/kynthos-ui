// 页脚与安装页共用的站外链接。集中在一处，仓库地址变了只改这里。
import { DOCS_VERSION } from './version';

/** @kynthos/ui 的 npm 包页。 */
export const NPM_URL = 'https://www.npmjs.com/package/@kynthos/ui';

/** 源码仓库。仓库地址没有写进 package.json，这里是文档站唯一的登记处。 */
export const REPO_URL = 'https://github.com/Chang-Yo/Dela_UI';

/** 包许可证（packages/kynthos/package.json 的 license 字段）。 */
export const LICENSE_NAME = 'MIT';

export const LICENSE_URL = `${REPO_URL}/blob/main/packages/kynthos/LICENSE`;

export const PACKAGE_NAME = '@kynthos/ui';

export const PACKAGE_VERSION = DOCS_VERSION;
