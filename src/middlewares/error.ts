import { NextFunction, Request, Response } from "express";
import { DuplicateShortCodeError, InvalidURLError, MaxAttemptsError, UrlMaxLength } from "../errors/errors.js";

const errorHandler = (err: unknown, req: Request, res: Response, next: NextFunction) => {
  if (err instanceof InvalidURLError) return res.status(400).send('Invalid URL')

  if (err instanceof DuplicateShortCodeError) return res.status(500).send('It was not possible shorten it')

  if (err instanceof MaxAttemptsError) return res.status(500).send(err.message);

  if (err instanceof UrlMaxLength) return res.status(400).send(err.message);

  if (err instanceof Error && 'status' in err && typeof err.status === 'number') return res.status(err.status).send(err.message);

  return res.status(500).send('Something went wrong.');
};

export default errorHandler;