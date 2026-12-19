/** Tells every watch button on a page which one starts open (the page's first video). */

import { createContext, useContext } from 'react';

export const FirstVideoContext = createContext<string | null>(null);
export const useFirstVideo = (): string | null => useContext(FirstVideoContext);
