interface ErrorDB {
	code: string
	constraint: string
}

export const DUPLICATE_SHORT_CODE: ErrorDB = {
	code: '23505',
	constraint: 'urls_short_code_key',
}

export const isDuplicateShortCode = (err: unknown): err is ErrorDB => {
	return (
		typeof err === 'object' &&
		err !== null &&
		'code' in err &&
		'constraint' in err &&
		err.code === DUPLICATE_SHORT_CODE.code &&
		err.constraint === DUPLICATE_SHORT_CODE.constraint
	)
}

export class DuplicateShortCodeError extends Error {
	constructor(message: string) {
		super(message)
		this.name = 'DuplicateShortCodeError'
	}
}

export class InvalidURLError extends Error {
	constructor(message: string) {
		super(message)
		this.name = 'InvalidURLError'
	}
}

export class MaxAttemptsError extends Error {
	constructor(message: string) {
		super(message)
		this.name = 'MaxAttemptsError'
	}
}

export class UrlMaxLength extends Error {
	constructor(message: string) {
		super(message)
		this.name = 'UrlMaxLength'
	}
}

export class HttpError extends Error {

  readonly status: number 

  constructor(message: string, status: number) {
    super(message)

    this.status = status
  }
}
