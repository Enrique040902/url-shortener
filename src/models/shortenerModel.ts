import { QueryResult } from 'pg'
import db from '../db/connection.js'
import {
	DuplicateShortCodeError,
	isDuplicateShortCode,
} from '../errors/errors.js'
import { UrlInput, CreatedUrl } from '../types/shortenerModelTypes.js'

export const getUrl = async (shortCode: string): Promise<string | null> => {
	const query = `SELECT long_url FROM urls WHERE short_code = $1`
	const { rows } = await db.query<{ long_url: string }>(query, [shortCode])
	return rows[0]?.long_url ?? null
}

export const saveShortCode = async (
	input: UrlInput,
): Promise<QueryResult<CreatedUrl>> => {
	const { uuid, url, shortRandomCode } = input
	const query = `INSERT INTO urls (id, long_url, short_code) VALUES ($1, $2, $3) RETURNING short_code, long_url`

	try {
		return await db.query<CreatedUrl>(query, [uuid, url, shortRandomCode])
	} catch (e) {
		if (isDuplicateShortCode(e))
			throw new DuplicateShortCodeError('The code already exists')
		else throw e
	}
}
