import { InvalidURLError } from '../errors/errors.js';
import { generateShortUrl, getUrlByShortCode } from '../services/shortenerService.js';

export const getLongUrl = async (req, res, next) => {
  const shortCode = req.params.shortCode;

  const url = await getUrlByShortCode(shortCode);

  if (!url) {
    const error = new Error('URL not found, sorry.');
    error.status = 404;
    return next(error);
  }

  else res.redirect(307, url);
};

export const shortenUrl = async (req, res, next) => {

  if (!req.hasOwnProperty('body') || !req.body.hasOwnProperty('url')) {
    const error = new Error('The necesary data was not found.');
    error.status = 400;
    return next(error);
  };


  const { body: { url } } = req;

  if (!url || typeof url !== 'string') {
    const error = new InvalidURLError('Invalid URL');
    error.status = 400;
    return next(error);
  };

  const cleanURL = url.trim();
  const result = await generateShortUrl(cleanURL);
  return res.status(201).send(result);
};