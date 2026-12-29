import { randomBytes } from "node:crypto";
import { URL } from 'node:url';
import { uuidv7 } from "uuidv7";
import { DuplicateShortCodeError, InvalidURLError, MaxAttemptsError, UrlMaxLength } from "../errors/errors.js";
import { getUrl, saveShortCode } from "../models/shortenerModel.js";


export const generateShortUrl = async (url, saveFn = saveShortCode) => {
  const URL_MAX_LENGTH = 2083;

    if (!URL.canParse(url)) throw new InvalidURLError('Invalid URL');

    const validUrl = new URL(url);
    const serializedUrl = validUrl.href;

    if (serializedUrl.length > URL_MAX_LENGTH) throw new UrlMaxLength('URL is too long.');

    if (!serializedUrl.startsWith('https://') && !serializedUrl.startsWith('http://')) throw new InvalidURLError('No stars with https/https.')

    if (!isValidHttpUrl(validUrl.protocol)) throw new InvalidURLError('Invalid URL');

    const NUMBER_BYTES = 6;
    const MAX_ATTEMPTS = 5;
    let i = 1;

    for (i; i <= MAX_ATTEMPTS; i++) {
      try {
        const uuid = uuidv7();
        const shortRandomCode = randomBytes(NUMBER_BYTES).toString('base64url');

        const { rows } = await saveFn({ uuid, url: serializedUrl, shortRandomCode });
        const response = {
          shortCode: rows[0].short_code,
          longUrl: rows[0].long_url
        };

        return response;
      } catch (e) {
        if (e instanceof DuplicateShortCodeError) continue;

        throw e;
      }
    };

    if (i >= MAX_ATTEMPTS) throw new MaxAttemptsError('Max Attempts.');
};

export const getUrlByShortCode = async (shortCode) => {
  return await getUrl(shortCode);
};

export const isValidHttpUrl = (protocol) => {
  try {
    return protocol === 'https:' || protocol === 'http:';
  } catch (e) {
    return false;
  }
};