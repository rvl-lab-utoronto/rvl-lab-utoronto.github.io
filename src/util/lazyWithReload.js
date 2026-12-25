import { lazy } from 'react';

const RELOAD_FLAG = 'chunk-reload';

// After a deploy the old hashed chunk files are gone, so a visitor still running the previous
// main.js gets a ChunkLoadError. Reload once to pick up the new build; rethrow if that fails too.
export default function lazyWithReload(importer, exportName = 'default') {
  return lazy(async () => {
    try {
      const module = await importer();
      sessionStorage.removeItem(RELOAD_FLAG);
      return { default: module[exportName] };
    } catch (error) {
      const isChunkError = error?.name === 'ChunkLoadError' || /Loading (CSS )?chunk/i.test(error?.message ?? '');
      if (isChunkError && !sessionStorage.getItem(RELOAD_FLAG)) {
        sessionStorage.setItem(RELOAD_FLAG, '1');
        window.location.reload();
        return new Promise(() => {});
      }
      throw error;
    }
  });
}
