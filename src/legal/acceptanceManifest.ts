// SHA-256 of JSON.stringify({ en, nb }) for each complete document, with LF newlines.
export const acceptanceManifest = {
  "privacy": {
    "version": "1.0",
    "sha256": "28cab2011af6a5f39a9bf4d697e3c349792e7e86093b0331c7f5a73e66ad0ed2"
  },
  "terms": {
    "version": "1.0",
    "sha256": "f37f14e552d4784939bd382f8b87feed9a1d9cf6ba77acd4a3e4266c50027f59"
  },
  "community": {
    "version": "1.0",
    "sha256": "1705947fced3ffb9bf85327923674acc2aaef4330f98377aad025176760ccaeb"
  }
} as const;
