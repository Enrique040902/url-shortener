import { randomBytes, randomUUID } from "node:crypto";
import { URL } from 'node:url';
import { uuidv7 } from "uuidv7";
import { DuplicateShortCodeError, InvalidURLError } from "../errors/errors.js";
import { saveShortCode } from "../models/shortenerModel.js";


export const generateShortUrl = async (url) => {
  try {
    if (!URL.canParse(url)) throw new InvalidURLError('Invalid URL');
     
    const validUrl = new URL(url);
    const serializedUrl = validUrl.href;

    if (!serializedUrl.startsWith('https://') && !serializedUrl.startsWith('http://')) throw new InvalidURLError('No stars with https/https.')

    if (!isValidHttpUrl(validUrl.protocol)) throw new InvalidURLError('Invalid URL');

    const uuid = uuidv7();
    const NUMER_BYTES = 6;
    const MAX_ATTEMPTS = 5;
    const shortRandomCode = randomBytes(NUMER_BYTES).toString('base64url');

    for (let i = 0; i < MAX_ATTEMPTS; i++) {
      try {
        const { rows } = await saveShortCode({ uuid, url, shortRandomCode });
        const response = {
          shortCode: rows[0].shortCode,
          longUrl: rows[0].longUrl
        };

        console.log(`intentos: ${i}`)

        return response;
      } catch (e) {
        if (e instanceof DuplicateShortCodeError && i === MAX_ATTEMPTS) {
          console.log(`reintentos ${i}`);
          continue;
        }

        throw e;
      }
    };

  } catch (e) {
    if (e instanceof DuplicateShortCodeError) throw e;

    if (e instanceof InvalidURLError) throw e;
    throw new Error(e);
  };
};

export const isValidHttpUrl = (protocol) => {
  try {
    return protocol === 'https:' || protocol === 'http:';
  } catch (e) {
    return false;
  }
};