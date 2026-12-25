/**
 * The dictionary manifest (`data/dictionary-manifest.json`), patched (N.204, entry 35).
 *
 * Several scripts write parts of one manifest: the shards, the poem library, the compact binaries. A script that writes it from scratch drops
 * the others' keys, and the app stops offering poems (N204-o-O2). So every script that writes new shards calls this: the shard keys change, and
 * every other key is kept.
 */

/** The manifest with new shards, dated today, and every key it does not own as it was. */
export function withShards(manifest, { hash, files, glossFiles }) {
  return { ...manifest, version: new Date().toISOString().slice(0, 10), hash, files, glossFiles };
}
