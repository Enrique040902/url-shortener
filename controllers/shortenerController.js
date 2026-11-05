import { DuplicateShortCodeError, InvalidURLError } from '../errors/errors.js';
import { getUrl } from '../models/shortenerModel.js';
import { generateShortUrl } from '../services/shortenerService.js';

export const getLongUrl = async (req, res) => {
  const shortCode = req.params.shortCode;

  const url = await getUrl(shortCode);

  if (!url) res.status(404).send('URL Not Found. Sorry');
  else res.redirect(307, url);
};

export const shortenUrl = async (req, res) => {

  if (!req.body.hasOwnProperty('url')) return res.status(422).send('The necessary data was not found.');

  const { body: { url } } = req;


  if (!url || typeof url !== 'string') return res.status(400).send('Invalid URL');

  try {
    const result = await generateShortUrl(url);
    return res.status(200).send(result);
  } catch (e) {
    if (e instanceof InvalidURLError) {
      return res.status(400).send('Invalid URL')
    }

    if (e instanceof DuplicateShortCodeError) return res.status(500).send('It was not possible shorten it')
      
    throw e;
  };
};