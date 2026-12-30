import app from './app.js'

const PORT: number = Number(process.env.SERVER_PORT || 8000)

app.listen(PORT, () => {
	console.log(`Server running in http://localhost:${PORT}`)
})
