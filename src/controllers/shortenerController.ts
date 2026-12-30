import { NextFunction, Request, Response } from 'express'
import { HttpError, InvalidURLError } from '../errors/errors.js'
import {
	generateShortUrl,
	getUrlByShortCode,
} from '../services/shortenerService.js'

interface ShortCodeParams {
	shortCode: string
}

interface UrlType {
	url: unknown
}

export const getLongUrl = async (
	req: Request<ShortCodeParams>,
	res: Response,
	next: NextFunction,
) => {
	const { shortCode } = req.params

	const url = await getUrlByShortCode(shortCode)

	if (!url) {
		return next(new HttpError('URL not found, sorry.', 404))
	} else res.redirect(307, url)
}

export const shortenUrl = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	const { url } = (req.body ?? {}) as UrlType

	if (!url || typeof url !== 'string') {
		return next(new InvalidURLError('The necesary data was not found.'))
	}

	const cleanURL = url.trim()
	const result = await generateShortUrl(cleanURL)
	return res.status(201).send(result)
}
