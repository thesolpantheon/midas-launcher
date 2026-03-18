import { logger } from '../utils/logger.js';
import type { DerivativeConcept } from '../types/index.js';

export interface BoundMetadata {
  name: string;
  symbol: string;
  description: string;
  image: string;
  metadataUri: string;
}

export async function bindMetadata(concept: DerivativeConcept): Promise<BoundMetadata> {
  logger.debug({ name: concept.name }, 'Metadata binder: constructing payload');

  const metadata = {
    name: concept.name,
    symbol: concept.symbol,
    description: concept.description,
    image: concept.imageUri || '',
    external_url: 'https://thepantheon.fun',
    properties: {
      category: 'meme',
      creators: [
        {
          address: 'midasG21fw91R8x3UDqGQg8xDNHHx1QPkgKupaU2tU5',
          share: 100,
        },
      ],
    },
  };

  // In production: upload metadata JSON to IPFS or Arweave
  // and return the content-addressed URI.
  //
  // The URI is then written into the token's on-chain Metaplex
  // metadata account via the Token Metadata Program (CreateMetadataAccountV3).

  const metadataUri = `https://metadata.thepantheon.fun/${concept.symbol.toLowerCase()}.json`;

  logger.debug({ metadataUri }, 'Metadata binder: payload bound');

  return {
    name: metadata.name,
    symbol: metadata.symbol,
    description: metadata.description,
    image: metadata.image,
    metadataUri,
  };
}
