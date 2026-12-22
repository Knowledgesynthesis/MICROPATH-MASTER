import type { ReactElement } from 'react';
import { TOOLS_FOUND } from './Found';
import { TOOLS_STAIN } from './Stain';
import { TOOLS_PLATE } from './Plate';
import { TOOLS_GPOS } from './Gpos';
import { TOOLS_GNEG } from './Gneg';
import { TOOLS_MYCO } from './Myco';
import { TOOLS_FUNGI } from './Fungi';
import { TOOLS_PARA } from './Para';
import { TOOLS_VIRO } from './Viro';
import { TOOLS_MOLEC } from './Molec';
import { TOOLS_AST } from './Ast';
import { TOOLS_CLIN } from './Clin';
import { TOOLS_IPC } from './Ipc';

/** Every interactive tool, by the key topics use. */
export const TOOLS: Record<string, () => ReactElement> = {
  ...TOOLS_FOUND, ...TOOLS_STAIN, ...TOOLS_PLATE, ...TOOLS_GPOS, ...TOOLS_GNEG, ...TOOLS_MYCO, ...TOOLS_FUNGI, ...TOOLS_PARA, ...TOOLS_VIRO, ...TOOLS_MOLEC, ...TOOLS_AST, ...TOOLS_CLIN, ...TOOLS_IPC,
};
